import React, { useEffect } from "react";

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "./home";
import Login from "./login";
import DashBoard from "./dashboard";
import ForgetPassword from "./forget-password";
import { useDispatch, useStore } from "react-redux";
import { resetAlert } from "@/store/reducers/appReducer";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  StatusBar,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Text,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import axiosInstance from "@/lib/api";
import { RootState } from "@/store";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import { ScrollView } from "react-native-gesture-handler";
import BackButton from "@/components/lechan/BackButton";
import { Check } from "@/components/SVGIcons";
import { Delete, Eye } from "@/components/lechan/SVGIcons";
import { isLoading } from "expo-font";
import {
  deleteAllApi,
  getNotificationsApi,
  markAsReadAllApi,
  markAsReadSingleApi,
} from "@/features/LeChan/Notifications/api";
import { useNotification } from "@/providers/NotificationContext";

type NotificationDataType = {
  id: number;
  res_id: string;
  res_model: string;
  subject: string;
  description: string;
  is_read: boolean;
  send_time: string;
  driver_id: string;
  driver_phone: string;
};

export default function NotificationPage({ navigation }: any) {
  const store = useStore();
  const { height, width } = useWindowDimensions();
  const { fetchUnreadCount } = useNotification();
  const { showAlert } = useAlert();
  const [notifications, setNotifications] = React.useState<
    NotificationDataType[]
  >([]);

  const [isLoading, setIsLoading] = React.useState(false);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getNotificationsApi({
        phone: phoneNumber.trim().replace("+84", "0"),
      });
      console.log("notifications response", response);

      if (response?.result?.status === "SUCCESS") {
        setNotifications(response?.result?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message || "Lấy danh sách thông báo thất bại",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsLoading(false);
    }
  };

  const [isProcessing, setIsProcessing] = React.useState(false);
  const markAsRead = async (noti: NotificationDataType) => {
    try {
      setIsProcessing(true);
      const response = await markAsReadSingleApi(noti.id);
      console.log("mark as Read response", response);

      if (response?.status === "SUCCESS") {
        showAlert({
          message: response?.message || "Đánh dấu thông báo đã đọc thành công",
          type: AlertType.success,
        });
        fetchUnreadCount();
        return true;
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.message || "Đánh dấu thông báo đã đọc không thành công",
          type: AlertType.danger,
        });
        return false;
      }
      return false;
    } catch (error) {
      console.log("mark as read single Error", error);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const markAsReadAll = async () => {
    console.log("mark as read all");
    try {
      setIsProcessing(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await markAsReadAllApi({
        phone: phoneNumber.trim().replace("+84", "0"),
      });
      console.log("mark as read all response", response);

      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Đánh dấu tất cả thông báo đã đọc thành công",
          type: AlertType.success,
        });
        fetchUnreadCount();
        return true;
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Đánh dấu tất cả thông báo đã đọc không thành công",
          type: AlertType.danger,
        });
        return false;
      }
      return false;
    } catch (error) {
      console.log("mark as read single Error", error);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteAll = async () => {
    console.log("delete all");
    try {
      setIsProcessing(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await deleteAllApi({
        phone: phoneNumber.trim().replace("+84", "0"),
      });
      console.log("delete all response", response);

      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Xóa tất cả thông báo thành công",
          type: AlertType.success,
        });
        fetchUnreadCount();
        return true;
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Xóa tất cả thông báo không thành công",
          type: AlertType.danger,
        });
        return false;
      }
      return false;
    } catch (error) {
      console.log("read all notification Error", error);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const [showMenu, setShowMenu] = React.useState(false);

  useEffect(() => {
    fetchData();
  }, []);
  return (
    <SafeAreaView className="flex-1">
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
          styles.shadow,
        ]}
        className="shadow-md"
      >
        <Image
          source={require("../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View className="w-full px-4 h-[56px] relative z-50 items-center justify-center">
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4 z-50 ">
          <BackButton
            onPress={() => {
              navigation.goBack();
            }}
            color="white"
          />
        </View>
        <Text className="text-white text-lg ">Thông báo</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          className="rounded-lg flex-row justify-center items-center absolute top-0 right-4 h-[56px] w-[40px]"
          onPress={() => setShowMenu(!showMenu)}
        >
          <View className="w-1 h-1 rounded-full bg-white"></View>
          <View className="w-1 h-1 rounded-full bg-white ml-1"></View>
          <View className="w-1 h-1 rounded-full bg-white ml-1"></View>
        </TouchableOpacity>
        {showMenu && (
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowMenu(false)}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: width,
              height: height,
              zIndex: 999,
            }}
          >
            <View
              className="absolute top-[36px] right-4 bg-white rounded-lg shadow-lg"
              style={{ zIndex: 1000 }}
            >
              <TouchableOpacity
                onPress={() => {
                  //setNotifications([]);
                  setShowMenu(false);
                  markAsReadAll();
                }}
                className="flex-row px-4 py-2 items-center"
              >
                <Check fill="#133E87" />
                <Text className="text-black text-base ml-2">Đọc tất cả</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  //setNotifications([]);
                  setShowMenu(false);
                  deleteAll();
                }}
                className="flex-row px-4 py-2 items-center"
              >
                <Delete fill="#133E87" />
                <Text className="text-black text-base ml-2">Xóa tất cả</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      </View>
      {isLoading ? (
        <View
          className="w-full flex justify-center"
          style={{ height: height - 56 }}
        >
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-4 pt-2"
            contentContainerStyle={{ paddingBottom: 100 }}
            showsHorizontalScrollIndicator={false}
          >
            <View>
              {notifications.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có thông báo</Text>
                </View>
              ) : (
                notifications.map((noti, index) => (
                  <View key={noti.id} className="mb-2">
                    <NotificationItem
                      data={noti}
                      markAsRead={markAsRead}
                      isLoading={isProcessing}
                    ></NotificationItem>
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

type NotificationItemProps = {
  data: NotificationDataType;
  markAsRead?: (noti: NotificationDataType) => Promise<boolean>;
  isLoading?: boolean;
};

const NotificationItem = ({
  data,
  markAsRead: markAsReadProp,
  isLoading,
}: NotificationItemProps) => {
  const { is_read, subject, description, res_id } = data;
  const [read, setRead] = React.useState(is_read);

  const markAsRead = async (noti: NotificationDataType) => {
    if (!markAsReadProp) return;
    const isSuccess = await markAsReadProp(noti);
    if (isSuccess) setRead(true);
  };

  return (
    <View className="bg-[#EEEFFC] rounded-lg p-2 px-3 shadow-md flex-row items-center">
      <View className="flex-shrink flex-1">
        <Text className="text-black font-bold text-base">{res_id}</Text>
        <Text className="text-[#11111180] text-sm mt-2">{description}</Text>
      </View>
      {!read && (
        <TouchableOpacity
          onPress={() => markAsRead && markAsRead(data)}
          className="w-9 h-9 justify-center items-center rounded-xl border-[#D2D2D2] border"
          disabled={isLoading}
        >
          <Eye fill="#133E87" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.9,
    shadowRadius: 5.46,

    elevation: 9,
  },
});
