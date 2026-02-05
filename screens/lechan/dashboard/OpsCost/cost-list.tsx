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
import { set } from "date-fns";
import LoadingIndicator from "@/components/LoadingIndicator";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import { formatDate as formatDateUtil } from "@/utils";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import LoadingText from "@/components/lechan/LoadingText";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import { HeightProvider } from "@/components/HeightContextProvider";

enum PaymentStatus {
  Done = "done_payment",
  WaitingPayment = "not_payment",
}

enum RemainingStatus {
  WaitingProceed = "not_remaining",
  Done = "done_remaining",
}

type RouteLine = {
  container_id: string;
  quantity: number;
  contact_customer: string;
};

type CostDataType = {
  ID: number;
  code_lc: string;
  bill_booking_number: string;
  booking_number: string;
  bill_number: string;
  ops: string;
  partner: string;
  cargo_owner: string;
  shipping_lines: string;
  advance_payment: number;
  price_paid: number;
  residual: number;
  deposit_amount: number;
  status_payment: PaymentStatus;
  status_remaining: RemainingStatus;
  route_lines: {
    route_data: RouteLine[];
    dispatch_info: any;
  };
};

type CostCategoryType = {
  items: CostDataType[];
};

type CostListApiResponse = {
  waiting: CostCategoryType;
  in_progress: CostCategoryType;
  done: CostCategoryType;
  cancelled: CostCategoryType;
};

const DefaultCostList = {
  waiting: { items: [] },
  in_progress: { items: [] },
  done: { items: [] },
  cancelled: { items: [] },
};

type CostType = keyof CostListApiResponse;

const costTypeConfig: Record<CostType, { title: string }> = {
  waiting: { title: "Chờ xác nhận" },
  in_progress: { title: "Đang thực hiện" },
  done: { title: "Hoàn thành" },
  cancelled: { title: "Đã hủy" },
};

export const getCostListApi = async (data: any) => {
  const response = await axiosInstance.post("/ops/phone", { params: data });
  console.log('get cost list params', data)
  return response.data;
};

type AcceptPlanParamsAPIType = {
  dispatch_id: string;
};

type RejectPlanParamsAPIType = {
  dispatch_id: string;
  reason: string;
};

export const getResidual = async () => {
  const response = await axiosInstance.get("ops/residual-total");
  return response.data;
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

const CostList = () => {
  const store = useStore();
  const { showAlert } = useAlert();
  const { height } = useWindowDimensions();
  const [selectedCostType, setSelectedCostType] = useState<CostType>("done");
  const navigation = useNavigation();
  const [costList, setCostList] =
    useState<CostListApiResponse>(DefaultCostList);

  const [isLoading, setIsLoading] = useState(true);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getCostListApi({
        phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.result?.status === "SUCCESS") {
        console.log(
          "get cost list res",
          JSON.stringify(response?.result?.data)
        );
        setCostList(response?.result?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        if (response?.result?.code === "CONSIGNMENT_NOT_EXIST") return;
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

  const [residual, setResidual] = useState<number>(0);
  const [isLoadingResidual, setIsLoadingResidual] = useState(true);
  const fetchResidual = async () => {
    try {
      setIsLoadingResidual(true);
      const response = await getResidual();

      console.log("get residual res", response);
      if (response?.status === 200) {
        setResidual(response?.data?.total_residual);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (error) {
      console.log("get residual", error);
    } finally {
      setIsLoadingResidual(false);
    }
  };

  useFocus(fetchData);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) {
      setTimeout(() => setIsLoading(true), 100);
    }
  }, [isFocused]);

  useEffect(() => {
    fetchData();
    fetchResidual();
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
          {Object.entries(costTypeConfig).map(([name, plan], index) => (
            <LCButton
              key={name}
              text={costTypeConfig[name as CostType].title}
              className="mr-3 relative"
              variant={name === selectedCostType ? "primary" : "secondary"}
              onPress={() => setSelectedCostType(name as CostType)}
            >
              {costList?.[name as CostType]?.items?.length > 0 && (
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
                    {costList?.[name as CostType]?.items?.length}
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
          style={{ height: height - 260 }}
        >
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-4 pt-2"
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <View>
              {!costList?.[selectedCostType]?.items ||
              costList?.[selectedCostType]?.items.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có kế hoạch</Text>
                </View>
              ) : (
                (costList?.[selectedCostType]?.items || []).map(
                  (plan, index) => (
                    <View
                      key={index}
                      className="px-5 py-[10px] bg-white mb-4 flex-row relative"
                      style={{ borderRadius: 20 }}
                    >
                      <CostItem
                        data={plan}
                        onPress={() =>
                          (navigation as any).navigate("lechan", {
                            screen: "dashboard",
                            params: {
                              screen: "Cost",
                              params: {
                                screen: "cost-detail",
                                params: {
                                  id: plan.code_lc,
                                  isEditable: selectedCostType !== "waiting",
                                },
                              },
                            },
                          })
                        }
                        planType={selectedCostType}
                        onRejectSuccess={() => fetchData()}
                      />
                    </View>
                  )
                )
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

export default CostList;
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

type PlanItemPropsType = {
  data: CostDataType;
  onPress: () => void;
  planType: CostType;
  onRejectSuccess?: () => void;
};

const CostItem = ({ data, onPress, planType }: PlanItemPropsType) => {
  const navigation = useNavigation();
  const planId = data.bill_booking_number;
  const { showAlert } = useAlert();
  const {
    advance_payment,
    route_lines,
    price_paid,
    residual,
    status_payment,
    status_remaining,
    partner,
    cargo_owner,
  } = data;
  const contText = route_lines?.route_data
    .map(({ container_id, quantity }) => [quantity, container_id].join("x"))
    .join(", ");

  const isPaymentDone = status_payment === PaymentStatus.Done;
  const isRemainingDone = status_remaining === RemainingStatus.Done;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.9}
        className="flex flex-row w-full"
        onPress={() => {
          onPress && onPress();
        }}
      >
        <View className="flex-1 pl-4 flex-row">
          <View className="flex-1">
            <View className="flex-row justify-between">
              <Text
                className="text-base font-bold text-[#133E87]"
                style={{
                  textDecorationColor: "#133E87",
                  textDecorationStyle: "double",
                }}
              >
                {planId}
              </Text>
              <View
                className="bg-red-200 rounded-full px-2 h-[28px] justify-center"
                style={{
                  backgroundColor: !isPaymentDone
                    ? "#E89F02"
                    : isRemainingDone
                    ? "#E89F02"
                    : "#40813F",
                }}
              >
                <Text className="text-white">
                  {!isPaymentDone
                    ? "Chưa nộp tiền"
                    : isRemainingDone
                    ? "Chưa hoàn"
                    : "Đã hoàn"}
                </Text>
              </View>
            </View>
            <View className="flex-row jusity">
              <HeightProvider>
                <View className="flex-row flex-1">
                  <View className="mt-2 ">
                    <Title
                      fieldName="partner"
                      styles={{
                        ctnStyle: { justifyContent: "flex-start" },
                        textStyle: { fontWeight: "normal" },
                      }}
                    >
                      Khách hàng
                    </Title>
                    {cargo_owner && (
                      <Title
                        fieldName="partner"
                        styles={{
                          ctnStyle: { justifyContent: "flex-start" },
                          textStyle: { fontWeight: "normal" },
                        }}
                      >
                        Chủ hàng
                      </Title>
                    )}
                    <Text className="text-xs leading-6">Số lượng cont:</Text>
                    <Text className="text-xs leading-5">Tổng ứng: </Text>
                    <Text className="text-xs leading-5">Đã chi:</Text>
                    <Text className="text-xs leading-5">Tồn ứng:</Text>
                  </View>
                  <View className="mt-2 ml-2 flex-1">
                    <FieldValue
                      style={{ height: "auto" }}
                      fieldName={"partner"}
                    >
                        <Text className="w-full">{partner}</Text>
                    </FieldValue>
                    {cargo_owner && (
                      <FieldValue
                        style={{ height: "auto" }}
                        fieldName={"partner"}
                      >
                        <View className="flex-wrap">
                          <Text className="w-full">{cargo_owner}</Text>
                        </View>
                      </FieldValue>
                    )}
                    <Text className="font-bold leading-6">{contText}</Text>
                    <Text className="font-bold leading-5">
                      {advance_payment?.toLocaleString("vi-VN")}đ
                    </Text>
                    <Text className="font-bold leading-5">
                      {price_paid?.toLocaleString("vi-VN")}đ
                    </Text>
                    <Text className="font-bold leading-5 text-[#FF0000]">
                      {residual?.toLocaleString("vi-VN")}đ
                    </Text>
                  </View>
                </View>
              </HeightProvider>
              <View className="justify-end">
                <View>
                  <ArrowRight fill="#133E87" />
                </View>
              </View>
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
