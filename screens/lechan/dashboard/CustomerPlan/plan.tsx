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
import Feather from "react-native-vector-icons/Feather";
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
import { CustomerPlanType } from "@/features/LeChan/Customer/type";

type PlanApiResponse = {
  new: CustomerPlanType[];
  done: CustomerPlanType[];
  cancel: CustomerPlanType[];
};

type PlanType = keyof PlanApiResponse;

const planTypeConfig: Record<PlanType, { title: string }> = {
  new: { title: "Mới" },
  done: { title: "Hoàn thành" },
  cancel: { title: "Hủy" },
};

export const getPlanApi = async (data: any) => {
  const response = await axiosInstance.post("consignment/customer", {
    params: data,
  });
  return response.data;
};

type AcceptPlanParamsAPIType = {
  dispatch_id: string;
};

type RejectPlanParamsAPIType = {
  dispatch_id: string;
  reason: string;
};

export const postAcceptPlanApi = async (data: AcceptPlanParamsAPIType) => {
  console.log("accept plan prama", data);
  const response = await axiosInstance.post("dispatch/accept", {
    params: data,
  });
  return response.data;
};

export const postRejectPlanApi = async (data: RejectPlanParamsAPIType) => {
  const response = await axiosInstance.post("dispatch/reject", {
    params: data,
  });
  return response.data;
};

const PlanList = () => {
  const store = useStore();
  const { showAlert } = useAlert();
  const [selectedPlanType, setSelectedPlanType] = useState<PlanType>("new");
  const navigation = useNavigation();
  const { height } = useWindowDimensions();
  const [plans, setPlans] = useState<PlanApiResponse>({
    new: [],
    done: [],
    cancel: [],
  });

  console.log("plans", plans);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await getPlanApi({
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_string: searchValue } : {}),
      });

      console.log("get plan api res", JSON.stringify(response));

      if (response?.result?.status === "SUCCESS") {
        let plans = { ...response?.result?.data };
        // if (plans.done) {
        //   const donePlans = [...plans.done];
        //   delete plans.done;
        //   plans = { done: donePlans, ...plans };
        // }
        // if (plans.assignment) delete plans.assignment;
        setPlans(plans);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        if (response?.result?.code === "PLAN_NOT_EXIST") return;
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
      const response = await getPlanApi({
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.result?.status === "SUCCESS") {
        let plans = { ...response?.result?.data };
        setPlans(plans);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        if (response?.result?.code === "PLAN_NOT_EXIST") return;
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
  const [fromDate, setFromDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [toDate, setToDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0);
  });

  const [searchValue, setSearchValue] = useState("");

  const [showMenu, setShowMenu] = useState(false);
  // Navigation handlers for options
  const navigateToCreatePage = (type: string, importType: string) => {
    setShowMenu(false);
    (navigation as any).navigate("lechan", {
      screen: "dashboard",
      params: {
        screen: "Plan",
        params: {
          screen: "plan-detail",
          params: {
            type,
            importType,
          },
        },
      },
    });
  };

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
        <SearchBar
          onOpenDatePicker={() => setIsVisibleDatePicker(true)}
          onSearch={() => {
            fetchData();
          }}
          onSearchInputChange={(value) => setSearchValue(value)}
          fromDate={fromDate}
          toDate={toDate}
        />
        <ScrollView
          className="mt-4 w-full px-4"
          showsHorizontalScrollIndicator={false}
          horizontal={true}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 12 }}
        >
          {Object.entries(plans).map(([name, plan], index) => (
            <LCButton
              key={name}
              text={planTypeConfig[name as PlanType].title}
              className="mr-3 relative"
              variant={name === selectedPlanType ? "primary" : "secondary"}
              onPress={() => setSelectedPlanType(name as PlanType)}
            >
              {plans[name as PlanType]?.length > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -10,
                    right: -12,
                    backgroundColor: "red",
                    borderRadius: 100,
                    height: 26,
                    width: 26,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Text className="text-white text-xs">
                    {plans[name as PlanType]?.length}
                  </Text>
                </View>
              )}
            </LCButton>
          ))}
        </ScrollView>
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
            className="flex-1 px-4 pt-2"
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
              {plans[selectedPlanType].length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có kế hoạch</Text>
                </View>
              ) : (
                plans[selectedPlanType].map((plan, index) => (
                  <View key={index} className="mb-4">
                    <PlanItem
                      data={plan}
                      onPress={() =>
                        (navigation as any).navigate("lechan", {
                          screen: "dashboard",
                          params: {
                            screen: "Plan",
                            params: {
                              screen: "plan-detail",
                              params: {
                                id: plan.id,
                                type: "edit",
                                importType:
                                  plan.type === "Nhập" ? "import" : "export",
                              },
                            },
                          },
                        })
                      }
                      planType={selectedPlanType}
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
              <Text className="font-bold text-base">Ngày bắt đầu </Text>
              <DatePicker
                date={fromDate}
                onDateChange={(date) => {
                  setFromDate(date);
                }}
                minimumDate={
                  new Date(new Date().setDate(new Date().getDate() - 30))
                }
                mode="date"
                theme="light"
                locale="vi-VN"
              />
              <Text className="font-bold text-base mt-4">Ngày kết thúc</Text>
              <DatePicker
                date={toDate}
                onDateChange={(date) => {
                  setToDate(date);
                }}
                maximumDate={
                  new Date(new Date().setDate(new Date().getDate() + 1))
                }
                mode="date"
                theme="light"
                locale="vi-VN"
              />
            </View>
          </ModalComponent>
          {/* Floating Add Button and Menu with overlay */}
          {showMenu && (
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => setShowMenu(false)}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.01)", // almost transparent
                zIndex: 99,
              }}
            />
          )}
          <View
            style={{
              position: "absolute",
              bottom: 120,
              right: 24,
              zIndex: 100,
            }}
            pointerEvents="box-none"
          >
            <TouchableOpacity
              style={{
                backgroundColor: "white",
                width: 56,
                height: 56,
                borderRadius: 28,
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 6,
              }}
              activeOpacity={0.8}
              onPress={() => setShowMenu((v) => !v)}
            >
              <Feather name={"plus"} size={30} color="#133E87" />
            </TouchableOpacity>
            {showMenu && (
              <View
                style={{
                  position: "absolute",
                  bottom: 70,
                  right: 0,
                  backgroundColor: "white",
                  borderRadius: 12,
                  paddingVertical: 8,
                  alignSelf: "flex-start",
                  width: 200,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 8,
                }}
              >
                <TouchableOpacity
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    alignSelf: "flex-start",
                  }}
                  onPress={() => navigateToCreatePage("create", "import")}
                >
                  <Text style={{ fontSize: 16, color: "#133E87" }}>
                    Tạo đơn hàng nhập
                  </Text>
                </TouchableOpacity>
                <View
                  style={{
                    height: 1,
                    backgroundColor: "#eee",
                    marginHorizontal: 8,
                  }}
                />
                <TouchableOpacity
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    alignSelf: "flex-start",
                  }}
                  onPress={() => navigateToCreatePage("create", "export")}
                >
                  <Text style={{ fontSize: 16, color: "#133E87" }}>
                    Tạo đơn hàng xuất
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default PlanList;
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

type PlanItemPropsType = {
  data: CustomerPlanType;
  onPress: () => void;
  planType: PlanType;
};

const PlanItem = ({ data, onPress, planType }: PlanItemPropsType) => {
  const navigation = useNavigation();
  const { shippingLines, number, type, linesContainer, date } = data;
  const time = date ;
  const { showAlert } = useAlert();

  const [isLoading, setIsLoading] = useState(false);

  return (
    <>
      <LinearGradient
        colors={["white", "#D0E9FF"]}
        className="absolute bottom-0 left-0 right-0 top-0"
        style={{ borderRadius: 20 }}
      />
      <TouchableOpacity
        activeOpacity={0.9}
        className="flex flex-row w-full px-2 py-[10px] relative"
        style={{ borderRadius: 20 }}
        onPress={() => {
          onPress && onPress();
        }}
      >
        <View className="flex-1 pl-2">
          <View className="flex-row justify-between">
            <Text
              className="text-base font-bold text-[#133E87]"
              style={{
                textDecorationColor: "#133E87",
                textDecorationStyle: "double",
              }}
            >
              {number}
            </Text>
            <View className="bg-[#133E87] px-3 py-1 rounded-xl mr-2">
              <Text className="text-white">{type}</Text>
            </View>
          </View>
          <View className="mt-2">
            <Text className="text-xs">Hãng tàu: {shippingLines}</Text>
          </View>
          <View className="mt-2">
            <Text className="text-xs">Loại container: {linesContainer}</Text>
          </View>
          <View className="mt-2">
            <Text className="text-xs">Ngày trả hàng: {time}</Text>
          </View>
          <View className="w-full justify-between mt-2 flex-row items-center">
            <TouchableOpacity className="bg-white px-3 py-1 rounded-xl mr-2">
              <Text className="text-black">Mở tờ khai miễn kiểm</Text>
            </TouchableOpacity>
            <View className="bg-[#40813F] px-3 py-1 rounded-xl mr-2">
              <Text className="text-white">Chi tiết</Text>
            </View>
          </View>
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
