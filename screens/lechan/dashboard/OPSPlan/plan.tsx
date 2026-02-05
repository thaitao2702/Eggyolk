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

type PlanApiResponse = {
  todo: PlanDataType[];
  processing: PlanDataType[];
  done: PlanDataType[];
};

type PlanType = keyof PlanApiResponse;

const planTypeConfig: Record<PlanType, { title: string }> = {
  todo: { title: "Chưa thực hiện" },
  processing: { title: "Đang thực hiện" },
  done: { title: "Hoàn thành" },
};

export const getPlanApi = async (data: any) => {
  const response = await axiosInstance.post("dispatch/phone", { params: data });
  console.log("get plan params", { params: data });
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
  const [selectedPlanType, setSelectedPlanType] =
    useState<PlanType>("processing");
  const navigation = useNavigation();
  const { height } = useWindowDimensions();
  const [plans, setPlans] = useState<PlanApiResponse>({
    todo: [],
    processing: [],
    done: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getPlanApi({
        phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });
      console.log("get plan response", JSON.stringify(response));

      if (response?.result?.status === "SUCCESS") {
        let plans = { ...response?.result?.data };
        if (plans.done) {
          const donePlans = [...plans.done];
          delete plans.done;
          plans = { done: donePlans, ...plans };
        }
        //if (plans.assignment) delete plans.assignment;
        setPlans(plans);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        if (response?.result?.code === "PLAN_NOT_EXIST") return;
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

  const initPushNotificationEvent = () => {
    const subscription = DeviceEventEmitter.addListener(
      "PUSH_NOTIFICATION", // Event name
      (event) => {
        if (event?.data?.type === "NEW_PLAN") fetchData();
      }
    );
  };
  console.log("OPS PLAN");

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
          {Object.keys(planTypeConfig).map((name, index) => (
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
          >
            <View>
              {plans[selectedPlanType]?.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có kế hoạch</Text>
                </View>
              ) : (
                plans[selectedPlanType]?.map((plan, index) => (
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
                                id: plan.ID,
                                isEditable: true,
                                planType: plan.plan_type,
                              },
                            },
                          },
                        })
                      }
                      planType={selectedPlanType}
                      onRejectSuccess={() => fetchData()}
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

export default PlanList;
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

type PlanItemPropsType = {
  data: PlanDataType;
  onPress: () => void;
  planType: PlanType;
  onRejectSuccess?: () => void;
};

const PlanItem = ({
  data,
  onPress,
  onRejectSuccess,
  planType,
}: PlanItemPropsType) => {
  console.log("planItem");
  const navigation = useNavigation();
  const planId = data.code_lc;
  const planName = data.bill_booking_number;
  const contNumber = data.code_container;
  const time = formatDate(data.shipping_time);
  const { showAlert } = useAlert();
  const { partner, cargo_owner } = data;

  const canAccept = planType === "waiting";
  const canReport = ["waiting", "done"].indexOf(planType) === -1;

  const planImportType = data?.plan_type;
  const planStatus =
    data?.status_dispatch_import ||
    data?.status_dispatch_export ||
    "received_order";

  const planStatusText =
    PlanStatusConfig[planStatus as PlanStatusType]?.[planImportType]?.shortText;
  const planStatusBgColor =
    PlanStatusConfig[planStatus as PlanStatusType]?.backgroundColor;

  const [isLoading, setIsLoading] = useState(false);
  const acceptPlan = async (props: AcceptPlanParamsAPIType) => {
    try {
      setIsLoading(true);
      const response = await postAcceptPlanApi(props);

      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Xác nhận kế hoạch thành công",
          type: AlertType.success,
        });
        (navigation as any).navigate("lechan", {
          screen: "dashboard",
          params: {
            screen: "Plan",
            params: {
              screen: "plan-detail",
              params: {
                id: data.ID,
                isEditable: true,
              },
            },
          },
        });
      } else if (response?.result?.status === "ERROR" || response?.error) {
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

  const [isRejecting, setIsRejecting] = useState(false);
  const rejectPlan = async (props: RejectPlanParamsAPIType) => {
    try {
      setIsRejecting(true);
      const response = await postRejectPlanApi(props);

      console.log("reject plan res", response);

      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Từ chối kế hoạch thành công",
          type: AlertType.success,
        });
        onRejectSuccess && onRejectSuccess();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message || "Từ chối kế hoạch không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsRejecting(false);
    }
  };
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
              {planName}
            </Text>
            <View className="bg-[#133E87] px-3 py-1 rounded-xl mr-2">
              <Text className="text-white">
                {data.plan_type === "import" ? "Nhập" : "Xuất"}
              </Text>
            </View>
          </View>
          <View className="mt-2">
            <Text className="text-xs">Số cont: {contNumber}</Text>
          </View>
          <View className="mt-2">
            <Text className="text-xs">Khách hàng: {partner}</Text>
          </View>
          {cargo_owner && (
            <View className="mt-2">
              <Text className="text-xs">Chủ hàng: {cargo_owner}</Text>
            </View>
          )}
          <View className="flex-row items-center mt-2">
            <Calendar />
            <Text className="text-[10px] ml-1">Thời gian: {time}</Text>
          </View>
          <View className="w-full justify-between mt-2 flex-row items-center">
            <View className="flex-row items-center">
              {canAccept ? (
                <>
                  <Permission requirement={[Role.DRIVER]}>
                    <LCButton
                      style={{ backgroundColor: "#40813F" }}
                      onPress={() =>
                        acceptPlan({
                          dispatch_id: data.ID.toString(),
                        })
                      }
                      isLoading={isLoading}
                    >
                      <View className="flex-row items-center">
                        <Text className="text-white text-[10px]">Xác nhận</Text>
                      </View>
                    </LCButton>

                    {/* <LCButton
                    style={{ backgroundColor: "#BA1A1A" }}
                    onPress={() =>
                      rejectPlan({
                        dispatch_id: data.ID.toString(),
                        reason: "",
                      })
                    }
                    isLoading={isRejecting}
                  >
                    <View className="flex-row items-center">
                      <Text className="text-white text-[10px]">Từ chối</Text>
                    </View>
                  </LCButton> */}
                  </Permission>
                </>
              ) : (
                <View
                  className="rounded-full bg-[#F2F2F2] px-2 py-1"
                  style={{ backgroundColor: planStatusBgColor }}
                >
                  <Text className="text-white">{planStatusText}</Text>
                </View>
              )}
            </View>

            <ArrowRight fill="#133E87" />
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
