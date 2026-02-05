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
import SearchInput from "@/components/lechan/SearchInput";
import LCButton from "@/components/lechan/LCButton";
import PageTitleWithBackBtn from "@/components/lechan/PageTitleWithBackBtn";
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
  PriorityList,
  ProblemList as ProblemListConfig,
} from "@/features/LeChan/Problem/const";
import { BASE_URL } from "@/constants/Lechan";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProblemStatus } from "@/features/LeChan/Problem/type";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import DatePicker from "react-native-date-picker";
import ModalComponent from "@/components/Modal";
import { formatDate as formatDateUtil } from "@/utils";
import NotificationIcon from "@/components/lechan/NotificationIcon";

export type ProblemDataType = {
  problem_id: number;
  dispatch_id: number;
  occurrence_time: string;
  create_date: string;
  address_problem: string;
  type_problem: string;
  reason: string;
  updated_images: {
    id: number;
    name: string;
    url: string;
  }[];
  priority_problem: string;
  status: string;
};

type ProblemApiResponse = Record<ProblemStatus, ProblemDataType[]>;

const problemTypeValues = Object.values(ProblemStatus).filter(
  (value) => typeof value === "number"
) as number[];

console.log('problemTypeValues', problemTypeValues)

const problemTypeConfig: Record<ProblemStatus, { title: string }> = {
  0: { title: "Sự cố mới" },
  1: { title: "Công ty tiếp nhận" },
  2: { title: "Đã xử lý" },
  3: { title: "Hủy" },
  ["-1"]: { title: "Tất cả" },
};

export const getProblemListApi = async (data: any) => {
  const response = await axiosInstance.post("problem/phone", { params: data });
  return response.data;
};

type AcceptPlanParamsAPIType = {
  dispatch_id: string;
};

type RejectPlanParamsAPIType = {
  dispatch_id: string;
  reason: string;
};

const DefaultProblemList: ProblemApiResponse = {
  [-1]: [],
  0: [],
  1: [],
  2: [],
  3: [],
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

const ProblemList = () => {
  const store = useStore();
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();
  const [selectedProblemType, setSelectedProblemType] = useState<ProblemStatus>(
    ProblemStatus.waiting
  );
  const navigation = useNavigation();
  const [problems, setProblems] =
    useState<ProblemApiResponse>(DefaultProblemList);

  const processProblemData = (data?: ProblemApiResponse) => {
    if (!data) return DefaultProblemList;
    const processedData: ProblemApiResponse = { ...data };
    processedData[-1] = Object.keys(data).reduce((acc, key) => {
      if (key !== "-1") {
        const statusKey = key as unknown as ProblemStatus;
        acc = [...acc, ...(data[statusKey] || [])];
      }
      return acc;
    }, [] as ProblemDataType[]);
    return processedData;
  };

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getProblemListApi({
        phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });
      console.log("get problem res", JSON.stringify(response));

      if (response?.status === "SUCCESS") {
        if (response?.data) setProblems(processProblemData(response?.data));
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy danh sách vấn đề không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("get problem list error", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getProblemListApi({
        phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });
      console.log("get problem res", JSON.stringify(response));

      if (response?.status === "SUCCESS") {
        if (response?.data) setProblems(processProblemData(response?.data));
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy danh sách vấn đề không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("get problem list error", error);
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

  useEffect(() => {
    initPushNotificationEvent();
    fetchData();
  }, []);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) {
      setTimeout(() => setIsLoading(true), 100);
    }
  }, [isFocused]);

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
      <>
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
            className="mt-4 px-4 w-full"
            showsHorizontalScrollIndicator={false}
            horizontal={true}
            contentContainerStyle={{ paddingTop: 12, paddingBottom: 12 }}
          >
            {problemTypeValues.map((problemType, index) => (
              <LCButton
                key={problemType}
                text={problemTypeConfig[problemType as ProblemStatus].title}
                className="mr-3 relative"
                variant={
                  problemType === selectedProblemType ? "primary" : "secondary"
                }
                onPress={() =>
                  setSelectedProblemType(problemType as ProblemStatus)
                }
              >
                {problems[problemType as ProblemStatus]?.length > 0 && (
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
                      {problems[problemType as ProblemStatus]?.length}
                    </Text>
                  </View>
                )}
              </LCButton>
            ))}
          </ScrollView>
        </View>
        <ScrollView
          className="px-4 py-4"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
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
          {isLoading ? (
            <View
              className="w-full h-full flex justify-center"
              style={{ height: height - 260 }}
            >
              <ActivityIndicator
                size={"large"}
                color="white"
                className="z-10"
              />
            </View>
          ) : (
            <View>
              {!problems?.[selectedProblemType] ||
              problems?.[selectedProblemType]?.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có vấn đề</Text>
                </View>
              ) : (
                problems?.[selectedProblemType]?.map((problem, index) => (
                  <View
                    key={index}
                    className="px-5 py-[10px] bg-white mb-4 flex-row relative"
                    style={{ borderRadius: 20 }}
                  >
                    <ProblemItem
                      data={problem}
                      onPress={() =>
                        (navigation as any).navigate("lechan", {
                          screen: "dashboard",
                          params: {
                            screen: "Problem",
                            params: {
                              screen: "problem-detail",
                              params: {
                                problemId: problem.problem_id,
                                planId: problem.dispatch_id,
                              },
                            },
                          },
                        })
                      }
                      type={selectedProblemType}
                      onRejectSuccess={() => fetchData()}
                    />
                  </View>
                ))
              )}
            </View>
          )}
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
    </SafeAreaView>
  );
};

export default ProblemList;

type PlanItemPropsType = {
  data: ProblemDataType;
  onPress: () => void;
  type: ProblemStatus;
  onRejectSuccess?: () => void;
};

const ProblemItem = ({
  data,
  onPress,
  onRejectSuccess,
  type,
}: PlanItemPropsType) => {
  const {
    type_problem,
    priority_problem,
    create_date: time,
    address_problem: address,
    updated_images: images,
  } = data;
  const problemType =
    ProblemListConfig.find((type) => type_problem === type.value)?.label || "";
  const problemPriority = PriorityList.find(
    (priority) => priority_problem === priority.value
  );
  const { label: problemPriorityLabel, bgColor } = problemPriority || {};
  const imageUrl = images[0]?.url ? BASE_URL + images[0].url : "";
  return (
    <>
      <TouchableOpacity
        activeOpacity={0.9}
        className="flex flex-row w-full"
        onPress={() => {
          onPress && onPress();
        }}
      >
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 10,
            borderWidth: 3,
            borderColor: "white",
            overflow: "hidden",
          }}
        >
          <Image
            source={{ uri: imageUrl }}
            resizeMode="cover"
            className="w-full h-full"
          />
        </View>
        <View className="flex-1 pl-4 ">
          <View className="flex-row justify-between">
            <Text
              className="text-base font-bold text-[#133E87]"
              style={{
                textDecorationColor: "#133E87",
                textDecorationStyle: "double",
              }}
            >
              {problemType}
            </Text>
            <View
              style={{
                backgroundColor: bgColor,
                minWidth: 80,
                alignItems: "center",
              }}
              className="rounded-lg px-2 py-1"
            >
              <Text className="text-white">{problemPriorityLabel}</Text>
            </View>
          </View>
          <View className="mt-2">
            <Text className="text-xs">{address}</Text>
          </View>
          <View className="flex-row justify-between mt-2">
            <View className="flex-row items-center">
              <Calendar />
              <Text className="text-[12px] ml-1">Thời gian: {time}</Text>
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
