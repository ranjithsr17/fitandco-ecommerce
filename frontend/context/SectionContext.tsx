'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Section = 'men' | 'women';

type SectionContextType = {
  activeSection: Section;
  loading: boolean;
  setSection: (section: Section) => void;
};

const SectionContext = createContext<SectionContextType | null>(null);

const STORAGE_KEY = 'fit-co-preference';

export function SectionProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<Section>('men');
  const [loading, setLoading] = useState(true);

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved === 'men' || saved === 'women') {
        setActiveSection(saved);
      }
    } catch (err) {
      console.error('Failed to load section preference:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---------------- SET SECTION ---------------- */
  const setSection = (section: Section) => {
    setActiveSection(section);

    try {
      localStorage.setItem(STORAGE_KEY, section);
    } catch (err) {
      console.error('Failed to save section preference:', err);
    }
  };

  return (
    <SectionContext.Provider value={{ activeSection, loading, setSection }}>
      {children}
    </SectionContext.Provider>
  );
}

export function useSection() {
  const context = useContext(SectionContext);

  if (!context) {
    throw new Error('useSection must be used inside SectionProvider');
  }

  return context;
}
