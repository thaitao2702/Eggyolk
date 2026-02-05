import React, { createContext, useContext, useRef } from 'react';
import { NavigationContainerRef } from '@react-navigation/native';

const NavigationContext = createContext<React.RefObject<NavigationContainerRef<any>> | null>(null);

interface NavigationRefProviderProps {
    children: React.ReactNode;
}

export const NavigationRefProvider: React.FC<NavigationRefProviderProps> = ({ children }) => {
    const navigationRef = useRef<NavigationContainerRef<any>>(null);

    return (
        <NavigationContext.Provider value={navigationRef}>
            {children}
        </NavigationContext.Provider>
    );
};

export const useNavigationRef = () => {
    return useContext(NavigationContext);
};