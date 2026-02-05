import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Plan from "./problem-list";
import PlanDetail from "./problem-detail";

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
import ProblemList from "./problem-list";
import ProblemDetail from "./problem-detail"

const Stack = createNativeStackNavigator();

const PlanStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="problem-list"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="problem-list"
        component={ProblemList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="problem-detail"
        component={ProblemDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default PlanStack;
