import {
  StyleSheet,
  Text,
  View,
  Image,
  StatusBar,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  DeviceEventEmitter,
  useWindowDimensions,
  RefreshControl,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import SearchInput from "@/components/lechan/SearchInput";
import LCButton from "@/components/lechan/LCButton";
import { ScrollView } from "react-native-gesture-handler";
import {
  ArrowRight,
  Bell,
  Calendar,
  Equalizer,
  Pin,
} from "@/components/lechan/SVGIcons";
import { LinearGradient } from "expo-linear-gradient";
import BackButton from "@/components/lechan/BackButton";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import axiosInstance from "@/lib/api";
import { useStore } from "react-redux";
import { RootState, store } from "@/store";
import { useAlert } from "@/hooks/useAlert";
import { AlertType } from "@/interface";
import { ScreenTransitionConfig } from "react-native-reanimated";
import { useFocus } from "@/hooks/useFocus";
import {
  getNextStatus,
  PlanDataType,
  PlanStatusType,
} from "@/features/LeChan/Plan/type";
import { PlanStatusConfig } from "@/features/LeChan/Plan/const";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import { formatDate as formatDateUtil } from "@/utils";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import Permission from "@/components/lechan/Permission";
import { Role } from "@/interface/lechan";
import ATKTListSearchBar from "@/components/lechan/SearchBar/ATKTListSearchBar";
import { formatMonthSelectorDate } from "@/components/lechan/SearchBar/MonthSelector";

type ATKTDataType = {
  date: string;
  status: boolean;
};

export const getATKTApi = async (data: any) => {
  const response = await axiosInstance.post("inspection/list", {
    params: data,
  });
  console.log("get ATKT params", { params: data });
  return response.data;
};

const ATKTList = () => {
  const store = useStore();
  const { showAlert } = useAlert();
  const navigation = useNavigation();
  const { height } = useWindowDimensions();
  const [ATTKList, setATTKLIST] = useState<ATKTDataType[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await getATKTApi({
        inspection_month: formatMonthSelectorDate(month),
      });
      console.log("get atkt response", response);
      if (response?.status === "SUCCESS") {
        setATTKLIST(response?.data);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy danh sách kế hoạch không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const response = await getATKTApi({
        inspection_month: formatMonthSelectorDate(month),
      });
      console.log("get atkt response", response);
      if (response?.status === "SUCCESS") {
        setATTKLIST(response?.data);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy danh sách kế hoạch không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const initPushNotificationEvent = () => {
    const subscription = DeviceEventEmitter.addListener(
      "PUSH_NOTIFICATION", // Event name
      (event) => {
        if (event?.data?.type === "NEW_PLAN") fetchData();
      }
    );
  };

  useFocus(fetchData);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) {
      setTimeout(() => setIsLoading(true), 200);
    }
  }, [isFocused]);

  useEffect(() => {
    initPushNotificationEvent();
    fetchData();
  }, []);

  const [isVisibleDatePicker, setIsVisibleDatePicker] = useState(false);
  const [month, setMonth] = useState(() => new Date());

  const [searchValue, setSearchValue] = useState("");

  return (
    <SafeAreaView className="flex-1">
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
          styles.shadow,
        ]}
      >
        <Image
          source={require("../../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View className="w-full px-4 h-[56px] relative ">
        <NotificationIcon />
      </View>
      <View className="">
        <ATKTListSearchBar
          date={month}
          onOpenDatePicker={() => setIsVisibleDatePicker(true)}
          onSearch={() => {
            fetchData();
          }}
        />
      </View>
      {isLoading ? (
        <View
          className="w-full flex justify-center"
          style={{ height: height - 250 }}
        >
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-4 pt-2 mt-4"
            contentContainerStyle={{ paddingBottom: 100 }}
            showsHorizontalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor="#ffffff"
                colors={["#ffffff"]}
                progressBackgroundColor="#133E87"
              />
            }
          >
            <View>
              {ATTKList?.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có kế hoạch</Text>
                </View>
              ) : (
                ATTKList.map((data, index) => (
                  <View key={index} className="mb-4">
                    <ATKTItem
                      data={data}
                      onPress={() =>
                        (navigation as any).navigate("lechan", {
                          screen: "dashboard",
                          params: {
                            screen: "ATKT",
                            params: {
                              screen: "atkt-detail",
                              params: {
                                date: data.date,
                              },
                            },
                          },
                        })
                      }
                    />
                  </View>
                ))
              )}
            </View>
          </ScrollView>

          <ModalComponent
            isVisible={isVisibleDatePicker}
            onClose={() => {
              setIsVisibleDatePicker(false);
            }}
            styles={{
              modalContent: {
                height: 550,
                maxWidth: "80%",
                position: "relative",
                borderBottomRightRadius: 18,
                borderBottomLeftRadius: 18,
              },
              titleContainer: {
                justifyContent: "center",
                borderBottomWidth: 1,
                borderBottomColor: "#F4F4F5",
              },
              modalContainer: {
                justifyContent: "center",
                alignItems: "center",
              },
            }}
            title="Chọn thời gian"
          >
            <View className="flex-1 justify-center items-center">
              <Text className="font-bold text-base">Chọn tháng</Text>
              <DatePicker
                date={month}
                onDateChange={(date) => {
                  setMonth(date);
                }}
                maximumDate={new Date()}
                mode="date"
                theme="light"
                locale="vi-VN"
              />
            </View>
          </ModalComponent>
        </>
      )}
    </SafeAreaView>
  );
};

export default ATKTList;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

type ATKTItemPropsType = {
  data: ATKTDataType;
  onPress: () => void;
};

const ATKTItem = ({ data, onPress }: ATKTItemPropsType) => {
  const navigation = useNavigation();
  const { date, status } = data;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.9}
        className="flex flex-row w-full px-6 py-[10px] relative bg-white items-center justify-between"
        style={[{ borderRadius: 20 }, styles.shadow]}
        onPress={() => {
          onPress && onPress();
        }}
      >
        <View>
          <Text className="text-[#133E87] text-xl font-bold">{date}</Text>
        </View>
        <View
          className="px-3 h-[38px] items-center justify-center rounded-[16px]"
          style={{
            backgroundColor: status ? "#007824" : "#E89F02",
          }}
        >
          <Text className="text-white font-bold">
            {status ? "Đã báo cáo" : "Báo cáo"}
          </Text>
        </View>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 5.46,

    elevation: 9,
  },
});
