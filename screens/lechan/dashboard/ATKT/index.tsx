import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { useAlert } from "@/hooks/useAlert";
import { useDispatch, useStore } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { setPushToken } from "@/store/reducers/appReducer";
import { AlertType } from "@/interface";
import { RootState } from "@/store";
import axiosInstance from "@/lib/api";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ATKTList from "./atkt-list";
import ATKTDetail from "./atkt-detail";

const Stack = createNativeStackNavigator();

const ATKTStack = () => (
  <Stack.Navigator
    initialRouteName="atkt-list"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen
      name="atkt-list"
      component={ATKTList}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="atkt-detail"
      component={ATKTDetail}
      options={{ headerShown: false }}
    />
  </Stack.Navigator>
);

export default ATKTStack;
