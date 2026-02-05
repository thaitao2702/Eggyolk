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
import { PersistGate } from "redux-persist/integration/react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoadingProvider from "@/components/LoadingProvider";
import { useKeyboardState } from "@/hooks/useKeyboardState";
import { setIsKeyboardVisible } from "@/store/reducers/appReducer";

type KeyboardStateProviderPropsType = {
  children?: React.ReactNode;
};

export default function KeyboardStateProvider({
  children,
}: KeyboardStateProviderPropsType) {
  const dispatch = useDispatch();

  const { isKeyboardVisible } = useKeyboardState();

  useEffect(() => {
    dispatch(setIsKeyboardVisible(isKeyboardVisible));
  }, [isKeyboardVisible]);
  return <>{children}</>;
}
