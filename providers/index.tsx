import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/useColorScheme";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider, useDispatch } from "react-redux";
import { persistor, store } from "@/store";
import { View, Text } from "react-native";
import NotificationsProvider from "@/components/NotificationsProvider";
import { PersistGate } from "redux-persist/integration/react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoadingProvider from "@/components/LoadingProvider";
import { useKeyboardState } from "@/hooks/useKeyboardState";
import { setIsKeyboardVisible } from "@/store/reducers/appReducer";
import StoreProvider from "./StoreProvider";
import ReactQueryProvider from "./ReactQueryProvider";
import KeyboardStateProvider from "./KeyboardStateProvider";
import ProductListBgFetchProvider from "./ProductListProvider";
import { NavigationRefProvider } from "./NavigationRefProdiver";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { NotificationProvider } from "./NotificationContext";
import { SelectionProvider } from "./SelectionContext";
import AutoFetchMileage from "./AutoFetchMileage";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

type ProvidersPropsType = {
  children?: React.ReactNode;
};

export default function Providers({ children }: ProvidersPropsType) {
  const colorScheme = useColorScheme();
  return (
    <StoreProvider>
      <NotificationProvider>
        <SelectionProvider>
          <ReactQueryProvider>
            <ThemeProvider
              value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
            >
              <KeyboardProvider>
                <NavigationRefProvider>
                  <GestureHandlerRootView style={{ flex: 1 }}>
                    <NotificationsProvider />
                    <LoadingProvider />
                    <KeyboardStateProvider />
                    <AutoFetchMileage />
                    <SafeAreaProvider>{children}</SafeAreaProvider>
                  </GestureHandlerRootView>
                </NavigationRefProvider>
              </KeyboardProvider>
            </ThemeProvider>
          </ReactQueryProvider>
        </SelectionProvider>
      </NotificationProvider>
    </StoreProvider>
  );
}
