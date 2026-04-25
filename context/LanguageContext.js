'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import hi from '../locales/hi.json';
import te from '../locales/te.json';

const translations = {
  en,
  hi,
  te,
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    // Load language from localStorage if available
    const savedLanguage = localStorage.getItem('appLanguage');
    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = (lang) => {
    if (translations[lang]) {
      setLanguage(lang);
      localStorage.setItem('appLanguage', lang);
    }
  };

  const t = (key, params = null) => {
    if (!key) return '';
    const keys = key.split('.');
    
    const getVal = (obj, path) => {
      let current = obj;
      for (const k of path) {
        if (current === undefined || current === null) return undefined;
        current = current[k];
      }
      return current;
    };

    let value = getVal(translations[language], keys);
    
    // Fallback to English if translation is missing in current language
    if (value === undefined || value === null) {
      value = getVal(translations['en'], keys);
    }
    
    if (value !== undefined && value !== null) {
      if (typeof value === 'string' && params) {
        let interpolated = value;
        Object.keys(params).forEach(p => {
          interpolated = interpolated.split(`{${p}}`).join(params[p]);
        });
        return interpolated;
      }
      return value;
    }
    
    return "";
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      <div key={language} className="contents">
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
