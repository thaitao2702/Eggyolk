import React, { useEffect } from "react";

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "./home";
import Login from "./login";
import DashBoard from "./dashboard";
import ForgetPassword from "./forget-password";
import { useDispatch } from "react-redux";
import { resetAlert } from "@/store/reducers/appReducer";
import NotificationPage from "./notification";

const Stack = createNativeStackNavigator();

export default function LeChanStack() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(resetAlert());
  }, []);
  return (
    <Stack.Navigator
      initialRouteName="home"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="home"
        component={Home}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="login"
        component={Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="forget-password"
        component={ForgetPassword}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="dashboard"
        component={DashBoard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="notification"
        component={NotificationPage}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
