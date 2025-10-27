import type { UserRule } from '../App.tsx';

export const translateTextToBasque = async (spanishText: string, userRules: UserRule[]): Promise<string> => {
  try {
    const response = await fetch('/.netlify/functions/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ spanishText, userRules }),
    });

    // Await the JSON parsing to get potential error messages from the function
    const responseData = await response.json();

    if (!response.ok) {
        // Use the error message from the server function if available
        const errorMessage = responseData.error || `Translation service failed with status ${response.status}.`;
        throw new Error(errorMessage);
    }

    if (responseData.error) {
        throw new Error(responseData.error);
    }

    return responseData.translation;
    
  } catch (error) {
    console.error("API call via Netlify function failed:", error);
    // Re-throw the error to be caught by the component
    if (error instanceof Error) {
        throw new Error(error.message || "A network error occurred while trying to contact the translation service.");
    }
    // Fallback for non-Error objects being thrown
    throw new Error("An unknown error occurred while communicating with the translation service.");
  }
};
