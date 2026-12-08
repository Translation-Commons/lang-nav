import { useEffect, useRef, useState } from 'react';

// A guess for the first render, before the element has been measured.
const INITIAL_WIDTH_PX = 800;

function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(INITIAL_WIDTH_PX);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const newWidth = entries[0]?.contentRect.width;
      // A hidden map measures 0; the dots are sized from this, so keep the last real width.
      if (newWidth) setWidth(newWidth);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

export default useContainerWidth;
