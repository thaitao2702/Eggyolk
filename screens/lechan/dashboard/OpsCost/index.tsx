import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Plan, { getCostListApi } from "./cost-list";
import PlanDetail from "./cost-detail";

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
import CostList from "./cost-list";
import CostDetail from "./cost-detail";

const Stack = createNativeStackNavigator();

const CostStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="cost-list"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="cost-list"
        component={CostList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="cost-detail"
        component={CostDetail}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
export default CostStack;
