import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface HeightContextType {
  heights: Record<string, number>;
  setHeight: (key: string, height: number) => void;
  getHeight: (key: string) => number;
}

const HeightContext = createContext<HeightContextType | undefined>(undefined);

interface HeightProviderProps {
  children: ReactNode;
}

export const HeightProvider: React.FC<HeightProviderProps> = ({ children }) => {
  const [heights, setHeights] = useState<Record<string, number>>({});

  const setHeight = useCallback((key: string, height: number) => {
    setHeights(prev => ({
      ...prev,
      [key]: height
    }));
  }, []);

  const getHeight = useCallback((key: string): number => {
    return heights[key] || 0;
  }, [heights]);

  const value: HeightContextType = {
    heights,
    setHeight,
    getHeight
  };

  return (
    <HeightContext.Provider value={value}>
      {children}
    </HeightContext.Provider>
  );
};

export const useHeight = (): HeightContextType => {
  const context = useContext(HeightContext);
  if (context === undefined) {
    throw new Error('useHeight must be used within a HeightProvider');
  }
  return context;
};
