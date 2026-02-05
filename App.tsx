import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  ThemeProvider,
  useNavigationContainerRef,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import React, {
  useEffect,
  useState,
  createContext,
  useContext,
  useRef,
} from "react";
import { NavigationContainerRef } from "@react-navigation/native";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/useColorScheme";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider, useDispatch } from "react-redux";
import { RootState, persistor, store } from "@/store";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import {
  setIsFirstUse,
  setIsKeyboardVisible,
  toggleDevMode,
} from "@/store/reducers/appReducer";
import Providers from "@/providers";
import FontAwesome from "@expo/vector-icons/FontAwesome";

import Draggable from "react-native-draggable";
import { useAppSelector } from "@/hooks/useStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  logout as logoutAction,
  setRedirectLink,
} from "@/store/reducers/appReducer";
import { createSharedElementStackNavigator } from "react-navigation-shared-element";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import App from "./screens";
import CartPage from "./screens/cart";
import TermPage from "./screens/term";
import PrivacyPage from "./screens/privacy";
import ProfileEdit from "./screens/profile-edit";
import TabNavigator from "./screens/(tabs)";
import Home from "./screens/(tabs)/home";
import Store from "./screens/(tabs)/store";

import { NativeWindStyleSheet } from "nativewind";
import ProductSearchScreen from "./screens/search";
import { useNavigationRef } from "./providers/NavigationRefProdiver";
import AuthStack from "./screens/(auth)/auth-stack";
import AddressStack from "./screens/(address)/address-stack";
import OrderStack from "./screens/(order)/order-stack";
import { createStackNavigator } from "@react-navigation/stack";
import StoreDetail from "./screens/store/[query]";
import HomeProductCategory from "./screens/home-product-category";
import PromotionStack from "./screens/(promotion)/promotion-stack";
import LeChanStack from "./screens/lechan";

NativeWindStyleSheet.setOutput({
  default: "native",
});

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const Stack = createSharedElementStackNavigator();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("./assets/fonts/SpaceMono-Regular.ttf"),
  });

  //const navigationRef = useNavigationRef();
  const navigationRef = useNavigationRef();

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <Providers>
      <View style={{ flex: 1, position: "relative" }}>
        <DevMode1 />
        <View style={{ flex: 1 }}>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="lechan"
              screenOptions={{ headerShown: false }}
            >
              <Stack.Screen
                name="lechan"
                component={LeChanStack}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      </View>
    </Providers>
  );
}

const LogView = ({ isShow }: { isShow: boolean }) => {
  const log = useAppSelector((state) => state.app.log);
  if (isShow)
    return (
      <View style={{ maxHeight: 300, backgroundColor: 'white' }}>
        <Text style={{ fontWeight: "bold", marginBottom: 8 }}>Logs</Text>
        <View
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 8,
          }}
        >
          <FlatList
            data={log || []}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item, index }) => (
              <LogItem data={item} index={index + 1} />
            )}
            ListEmptyComponent={<Text>No logs available.</Text>}
            contentContainerStyle={{ paddingBottom: 16 }}
          />
        </View>
      </View>
    );
  return <></>;
};

const LogItem = ({ data, index }: { data: string; index: number }) => {
  const [isShow, setIsShow] = useState(false);
  return (
    <View>
      <TouchableOpacity
        onPress={() => setIsShow((prev) => !prev)}
        activeOpacity={1}
      >
        <FontAwesome
          name={isShow ? "toggle-up" : "toggle-down"}
          size={24}
          color="black"
        />
      </TouchableOpacity>
      {isShow && (
        <Text>
          Log {index}: {data}
        </Text>
      )}
    </View>
  );
};

const LogOutComponent = () => {
  const dispatch = useDispatch();
  const logOut = async () => {
    await AsyncStorage.removeItem("eggyolk_cookies");
    dispatch(logoutAction());
  };
  return (
    <Draggable x={300} y={50}>
      <View className="bg-blue-100 p-2">
        <TouchableOpacity onPress={logOut} activeOpacity={1}>
          <Text>Log out</Text>
        </TouchableOpacity>
      </View>
    </Draggable>
  );
};

export const DevMode1 = () => {
  const devMode = useAppSelector((state) => state.app.devMode);
  const [showLog, setShowLog] = useState(false);
  console.log("devMode", devMode);
  if (devMode)
    return (
      <View>
        <TouchableOpacity
          onPress={() => {
            console.log('toggle show')
            setShowLog((prev) => !prev);
          }}
          activeOpacity={1}
          style={{
            height: 80,
            backgroundColor: "lightgray",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <FontAwesome
            name={showLog ? "toggle-up" : "toggle-down"}
            size={40}
            color="green"
          />
        </TouchableOpacity>
        <LogView isShow={showLog} />
      </View>
    );
  return null;
};

export const DevMode = () => {
  const devMode = useAppSelector((state) => state.app.devMode);
  const [showLog, setShowLog] = useState(false);
  const dispatch = useDispatch();
  console.log("devMode", devMode);
  if (devMode)
    return (
      <View className="absolute z-50 w-10 h-10 top-0 left-0 bg-red-700">
        <Draggable x={200} y={200}>
          <View className="bg-blue-100 p-2">
            <TouchableOpacity
              onPress={() => setShowLog((prev) => !prev)}
              activeOpacity={1}
            >
              <FontAwesome
                name={showLog ? "toggle-up" : "toggle-down"}
                size={24}
                color="black"
              />
            </TouchableOpacity>
            <LogView isShow={showLog} />
          </View>
        </Draggable>
        <Draggable x={50} y={50}>
          <View className="bg-blue-100 p-2">
            <TouchableOpacity
              onPress={() => dispatch(setIsFirstUse(true))}
              activeOpacity={1}
            >
              <Text>Set first use</Text>
            </TouchableOpacity>
          </View>
        </Draggable>
        <LogOutComponent />
      </View>
    );
  return null;
};
