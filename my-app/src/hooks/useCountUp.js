import { useEffect, useRef, useState } from 'react';

// The number travels from its old value to the new one, unless reduced motion is set.
export default function useCountUp(value, ms = 700) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (from === value || calm) {
      last.current = value;
      setShown(value);
      return;
    }
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(Math.max((now - start) / ms, 0), 1);
      last.current = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
      setShown(last.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}
