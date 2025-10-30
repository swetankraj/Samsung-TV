// Home Data Context - Keeps home data alive across navigation

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { HomeLayoutResponse } from '../types/content';

interface HomeDataContextType {
  homeData: HomeLayoutResponse | null;
  setHomeData: (data: HomeLayoutResponse | null) => void;
}

const HomeDataContext = createContext<HomeDataContextType | undefined>(undefined);

export const HomeDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [homeData, setHomeData] = useState<HomeLayoutResponse | null>(null);

  return (
    <HomeDataContext.Provider value={{ homeData, setHomeData }}>
      {children}
    </HomeDataContext.Provider>
  );
};

export const useHomeData = () => {
  const context = useContext(HomeDataContext);
  if (!context) {
    throw new Error('useHomeData must be used within HomeDataProvider');
  }
  return context;
};

