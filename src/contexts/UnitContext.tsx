import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface UnitContextType {
  language: string;
  unit: number;
  setLanguage: (language: string) => void;
  setUnit: (unit: number) => void;
  isUnitSelected: boolean;
}

const UnitContext = createContext<UnitContextType | undefined>(undefined);

export function UnitProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    return localStorage.getItem('selectedLanguage') || '';
  });
  const [unit, setUnitState] = useState<number>(() => {
    const saved = localStorage.getItem('selectedUnit');
    return saved ? parseInt(saved) : 0;
  });

  const setLanguage = (newLanguage: string) => {
    setLanguageState(newLanguage);
    localStorage.setItem('selectedLanguage', newLanguage);
  };

  const setUnit = (newUnit: number) => {
    setUnitState(newUnit);
    localStorage.setItem('selectedUnit', newUnit.toString());
  };

  const isUnitSelected = language !== '' && unit > 0;

  useEffect(() => {
    if (language) {
      localStorage.setItem('selectedLanguage', language);
    }
    if (unit > 0) {
      localStorage.setItem('selectedUnit', unit.toString());
    }
  }, [language, unit]);

  return (
    <UnitContext.Provider value={{ language, unit, setLanguage, setUnit, isUnitSelected }}>
      {children}
    </UnitContext.Provider>
  );
}

export function useUnit() {
  const context = useContext(UnitContext);
  if (context === undefined) {
    throw new Error('useUnit must be used within a UnitProvider');
  }
  return context;
}
