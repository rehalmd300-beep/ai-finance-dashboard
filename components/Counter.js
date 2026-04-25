'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function Counter({ value, duration = 1500, prefix = "", suffix = "" }) {
  const { language } = useLanguage();
  const [displayValue, setDisplayValue] = useState(0);

  const localeMap = {
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN"
  };

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    if (start === end) return;

    let startTime = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Power 4 Out easing function for a premium feel
      const ease = 1 - Math.pow(1 - progress, 4);
      
      const current = ease * (end - start) + start;
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString(localeMap[language] || 'en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
      {suffix}
    </span>
  );
}
