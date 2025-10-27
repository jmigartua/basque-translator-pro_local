import { GoogleGenAI } from "@google/genai";

// Redefine the UserRule type here as it cannot be imported from the frontend
// in a serverless function environment without a complex monorepo setup.
interface UserRule {
  id: string;
  spanishContext: string;
  aiTranslation: string;
  userCorrection: string;
  timestamp: string;
  user: string;
}

const getBaseSystemInstruction = () => `
You are an expert linguist specializing in Spanish to Basque translation. Your task is to provide an exquisite and accurate translation of the following Spanish text into Basque.

**Crucial Translation Guidelines (Your Primary Table of Truth):**

1.  **Primary Authority:** Your translations MUST adhere strictly to the linguistic rules and recommendations found at this "table of truth": http://ehulku.ehu.eus/ehulku/moduluak/estekak/estekak.v2.aspx?id=21&locale=eu-ES. You must also consider related pages and resources linked from there. This is your most important source of truth.
2.  **Secondary Reference:** If you encounter any lexical doubts, consult the Elhuyar Hiztegia for verification.
3.  **Avoid Hispanisms:** Be extremely vigilant about avoiding calques or direct "copies" of Spanish expressions and grammatical structures that are incorrect or unnatural in Basque. The provided "table of truth" contains many examples of these pitfalls; study them and apply them.
4.  **Format:** The final output must be in Quarto markdown (.qmd) format, preserving the structure, numbering, and formatting of the original text.
`;

const formatUserRulesForSystemInstruction = (rules: UserRule[]): string => {
  if (!rules || rules.length === 0) {
    return "The user has not provided any corrections yet. Rely solely on your primary table of truth.";
  }

  const ruleStrings = rules.map((rule, index) =>
    `Correction Example ${index + 1} (from user: ${rule.user} at ${new Date(rule.timestamp).toLocaleString()}):\n` +
    `When translating the following Spanish text:\n--- SPANISH CONTEXT ---\n${rule.spanishContext}\n--- END SPANISH CONTEXT ---\n\n` +
    `The model previously provided this Basque translation:\n--- AI TRANSLATION ---\n${rule.aiTranslation}\n--- END AI TRANSLATION ---\n\n` +
    `The user corrected it to:\n--- USER CORRECTION ---\n${rule.userCorrection}\n--- END USER CORRECTION ---\n\n` +
    `Analyze this correction to understand the user's preferred style, terminology, and grammar. This is a strong directive for how to translate similar structures.`
  ).join('\n\n');

  return `**User-Provided Style and Corrections (Your Second, Overriding Table of Truth):**\n\n` +
         `In addition to the primary linguistic guidelines, you MUST learn from and apply the following corrections provided by the user on past translations. These corrections are of the HIGHEST priority as they reflect the user's specific stylistic preferences. If a user preference conflicts with the primary guidelines, FAVOR THE USER'S PREFERENCE.\n\n` +
         ruleStrings;
};


// Netlify function handler
export const handler = async function(event: { httpMethod: string, body: string | null }) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { spanishText, userRules } = JSON.parse(event.body || '{}');

    if (!spanishText) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing spanishText in request body' }) };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
Please translate the following Spanish text into Basque, following all the guidelines provided in the system instruction.

--- SPANISH TEXT START ---
${spanishText}
--- SPANISH TEXT END ---
`;
    
    const systemInstruction = `${getBaseSystemInstruction()}\n\n${formatUserRulesForSystemInstruction(userRules || [])}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.1,
      },
    });
    
    const translation = response.text;

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ translation }),
    };

  } catch (error) {
    console.error("Gemini API call failed in function:", error);
    let errorMessage = "Failed to communicate with the Gemini API.";
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            errorMessage = "The API key configured on the server is not valid.";
        }
    }
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: errorMessage }),
    };
  }
};
