import React, { useState, useRef, useCallback, ReactNode, Children } from 'react';

interface ResizablePanelsProps {
  direction?: 'horizontal' | 'vertical';
  children: ReactNode;
}

export const ResizablePanels: React.FC<ResizablePanelsProps> = ({ direction = 'horizontal', children }) => {
  const childArray = Children.toArray(children);
  const [sizes, setSizes] = useState<number[]>(() => Array(childArray.length).fill(100 / childArray.length));
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragIndexRef = useRef<number | null>(null);
  const startPosRef = useRef(0);
  const startSizesRef = useRef<number[]>([]);

  const onMouseDown = useCallback((index: number, e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    dragIndexRef.current = index;
    startSizesRef.current = [...sizes];
    startPosRef.current = direction === 'horizontal' ? e.clientX : e.clientY;
    
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [direction, sizes]);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current || dragIndexRef.current === null || !containerRef.current) return;
    
    const containerSize = direction === 'horizontal' ? containerRef.current.offsetWidth : containerRef.current.offsetHeight;
    if (containerSize === 0) return;

    const currentPos = direction === 'horizontal' ? e.clientX : e.clientY;
    const delta = currentPos - startPosRef.current;
    const deltaPercent = (delta / containerSize) * 100;

    const newSizes = [...startSizesRef.current];
    const dragIndex = dragIndexRef.current;

    // Minimum size for a panel is 5%
    const minSize = 5;

    let sizeA = newSizes[dragIndex] + deltaPercent;
    let sizeB = newSizes[dragIndex + 1] - deltaPercent;
    
    if (sizeA < minSize) {
        sizeB += sizeA - minSize;
        sizeA = minSize;
    }
    if (sizeB < minSize) {
        sizeA += sizeB - minSize;
        sizeB = minSize;
    }

    newSizes[dragIndex] = sizeA;
    newSizes[dragIndex + 1] = sizeB;

    setSizes(newSizes);
  }, [direction]);

  const onMouseUp = useCallback(() => {
    isDraggingRef.current = false;
    dragIndexRef.current = null;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove]);

  const flexDirClass = direction === 'horizontal' ? 'flex-row' : 'flex-col';
  const splitterClass = direction === 'horizontal' ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize';

  return (
    <div ref={containerRef} className={`flex ${flexDirClass} h-full w-full gap-2`}>
      {Children.map(childArray, (child, index) => (
        <>
          <div style={{ flexBasis: `${sizes[index]}%` }} className="overflow-auto min-h-0 min-w-0 flex-grow">
            {child}
          </div>
          {index < childArray.length - 1 && (
            <div
              onMouseDown={(e) => onMouseDown(index, e)}
              className={`${splitterClass} bg-slate-200 hover:bg-slate-400 transition-colors rounded-full flex-shrink-0`}
              aria-label="Resize panel"
              role="separator"
            />
          )}
        </>
      ))}
    </div>
  );
};