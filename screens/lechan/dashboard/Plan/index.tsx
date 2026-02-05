import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Plan from "./plan";
import PlanDetail from "./plan-detail";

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
import PlanReport from "./plan-report";

const Stack = createNativeStackNavigator();

const PlanStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="plan"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="plan"
        component={Plan}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="plan-detail"
        component={PlanDetail}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="plan-report"
        component={PlanReport}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default PlanStack;
