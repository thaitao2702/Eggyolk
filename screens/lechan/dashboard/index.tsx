import CustomBottomTab from "@/components/lechan/BottomTabs/CustomBottomTabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Profile from "./profile";
import PlanStack from "./Plan";
import ProblemStack from "./Problem";
import Fuel from "./fuel";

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
import { DeviceEventEmitter } from "react-native";
import Permission from "@/components/lechan/Permission";
import { Role } from "@/interface/lechan";
import CostStack from "./OpsCost";
import ATKTStack from "./ATKT";
import OPSPlanStack from "./OPSPlan";
import CustomerPlanStack from "./CustomerPlan";
import DebtStack from "./Debt";
import TrackingStack from "./Tracking";

const Tab = createBottomTabNavigator();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const updatePushTokenApi = async (data: any) => {
  const response = await axiosInstance.post("auth/fcm_token", data);
  return response.data;
};

const DashBoard = () => {
  const store = useStore();
  const dispatch = useDispatch();

  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();

  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const isDriver = role === Role.DRIVER;
  const isOPS = role === Role.OPS;
  const isCustomer = role === Role.CUSTOMER;
  const isCustomerDriver = role === Role.CUSTOMER_DRIVER;
  console.log('role', role)

  async function registerForPushNotificationsAsync() {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        return;
      }
      try {
        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ??
          Constants?.easConfig?.projectId;
        const pushTokenString = (
          await Notifications.getExpoPushTokenAsync({
            projectId,
          })
        ).data;

        dispatch(setPushToken(pushTokenString));
        updatePushToken(pushTokenString);
        return pushTokenString;
      } catch (e: unknown) {
        console.log(`${e}`);
      }
    } else {
      console.log("Must use physical device for push notifications");
    }
  }

  const updatePushToken = async (pushToken: string) => {
    console.log("updatePushToken", pushToken);
    try {
      const userName = (store.getState() as RootState).app.lechanProfile.login;
      const response: any = await updatePushTokenApi({
        params: { login: userName, registration_token: pushToken },
      });
      console.log("update push token", response);
    } catch (error) {
      console.log("response error", error);
    }
  };

  useEffect(() => {
    registerForPushNotificationsAsync();
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        DeviceEventEmitter.emit("PUSH_NOTIFICATION", notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    return () => {
      notificationListener.current &&
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      responseListener.current &&
        Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  return (
    <Tab.Navigator
      tabBar={(props) => (
        <CustomBottomTab
          {...props}
          numberOfTabs={isDriver ? 5 : isCustomer ? 4 : isCustomerDriver ? 3 : 3}
        />
      )}
    >
      <Tab.Group
        screenOptions={{
          headerShown: false,
        }}
      >
        {isOPS && (
          <>
            <Tab.Screen
              options={{ tabBarLabel: "Lô hàng" }}
              name="Cost"
              component={CostStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Điều vận" }}
              name="Plan"
              component={OPSPlanStack}
            />
          </>
        )}
        {isCustomer && (
          <>
            <Tab.Screen
              options={{ tabBarLabel: "Đơn hàng" }}
              name="Plan"
              component={CustomerPlanStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Theo dõi" }}
              name="Tracking"
              component={TrackingStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Công nợ" }}
              name="Debt"
              component={DebtStack}
            />
          </>
        )}
        {isDriver && (
          <>
            <Tab.Screen
              options={{ tabBarLabel: "Kế hoạch" }}
              name="Plan"
              component={PlanStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Nhiên liệu" }}
              name="Fuel"
              component={Fuel}
            />
            <Tab.Screen
              options={{ tabBarLabel: "ATKT" }}
              name="ATKT"
              component={ATKTStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Sự cố" }}
              name="Problem"
              component={ProblemStack}
            />
          </>
        )}
        {isCustomerDriver && (
          <>
            <Tab.Screen
              options={{ tabBarLabel: "Kế hoạch" }}
              name="Plan"
              component={PlanStack}
            />
            <Tab.Screen
              options={{ tabBarLabel: "Sự cố" }}
              name="Problem"
              component={ProblemStack}
            />
          </>
        )}

        <Tab.Screen
          options={{ tabBarLabel: "Tài khoản" }}
          name="Profile"
          component={Profile}
        />
      </Tab.Group>
    </Tab.Navigator>
  );
};
export default DashBoard;
