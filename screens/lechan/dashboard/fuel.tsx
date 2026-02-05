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
  TextInput,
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
  ChevronRight,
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
import LoadingIndicator from "@/components/LoadingIndicator";
import { SafeAreaView } from "react-native-safe-area-context";
import DatePicker from "react-native-date-picker";
import ModalComponent from "@/components/Modal";
import { formatDate as formatDateUtil } from "@/utils";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import NotificationIcon from "@/components/lechan/NotificationIcon";

type FuelDataType = {
  id: number;
  partner_id: number;
  partner_name: string;
  daily_fuel_allocation_id: number;
  dispatch_id: number;
  dispatch_name: string;
  shipping_date: string;
  vehicle_plate_number: string;
  quantity: string;
  address: string;
  yard: string;
  note: boolean;
  fuel_allocation: number;
  fuel_actual: number;
  driver_phone: string;
  bill_booking_number: string;
  cargo_owner: string;
};

type FuelApiResponse = Record<FuelType, FuelDataType[]>;

enum FuelType {
  done = 2,
  waiting = 0,
  confirmed = 1,
}

const fuelTypeValues = Object.values(FuelType).filter(
  (value) => typeof value === "number"
) as number[];

const fuelTypeConfig: Record<FuelType, { title: string }> = {
  2: { title: "Hoàn thành" },
  0: { title: "Chờ khoán" },
  1: { title: "Đã khoán" },
};

const DefaultFuelList: FuelApiResponse = {
  0: [],
  1: [],
  2: [],
};

export const getFuelApi = async (data: any) => {
  const response = await axiosInstance.post("fuel-allocation/list", {
    params: data,
  });
  return response.data;
};

export const updateFuelApi = async (data: any) => {
  const { id, ...params } = data;
  const response = await axiosInstance.put(
    `fuel-allocation/${id}/fuel-actual`,
    {
      params: params,
    }
  );
  return response.data;
};

const FuelScreen = () => {
  const store = useStore();
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();
  const [selectedFuelType, setSelectedFuelType] = useState<FuelType>(
    FuelType.confirmed
  );
  const [fuels, setFuels] = useState<FuelApiResponse>(DefaultFuelList);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getFuelApi({
        driver_phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.status === "SUCCESS") {
        setFuels(response?.data || []);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);

        if (response?.code === "DAILY_FUEL_ALLOCATION_NOT_EXIST") {
          setFuels(DefaultFuelList);
          return;
        }
        showAlert({
          message:
            response?.message || "Lấy danh sách kế hoạch không thành công",
          type: AlertType.danger,
        });
        if (response?.code === "DAILY_FUEL_ALLOCATION_NOT_EXIST")
          setFuels(DefaultFuelList);
      }
    } catch (error) {
      console.log("fetFuelApi", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getFuelApi({
        driver_phone: phoneNumber.trim().replace("+84", "0"),
        start_date: formatDateUtil(fromDate),
        end_date: formatDateUtil(toDate),
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.status === "SUCCESS") {
        setFuels(response?.data || []);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);

        if (response?.code === "DAILY_FUEL_ALLOCATION_NOT_EXIST") {
          setFuels(DefaultFuelList);
          return;
        }
        showAlert({
          message:
            response?.message || "Lấy danh sách kế hoạch không thành công",
          type: AlertType.danger,
        });
        if (response?.code === "DAILY_FUEL_ALLOCATION_NOT_EXIST")
          setFuels(DefaultFuelList);
      }
    } catch (error) {
      console.log("fetFuelApi", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const initPushNotificationEvent = () => {
    const subscription = DeviceEventEmitter.addListener(
      "PUSH_NOTIFICATION", // Event name
      (event) => {
        if (
          event?.data?.type === "FUEL_ALLOCATION" &&
          Object.values(fuels).some((fuelList) =>
            fuelList.some((fuel) => fuel.id === event?.data?.planId)
          )
        ) {
          fetchData();
        }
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

  console.log("fuels", fuels);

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
          source={require("../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View className="w-full px-4 h-[56px] relative">
        <NotificationIcon />
      </View>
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
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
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
        <ScrollView
          className="mt-4 px-4 w-full "
          showsHorizontalScrollIndicator={false}
          horizontal={true}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 12 }}
        >
          {fuelTypeValues.map((fuelType, index) => (
            <LCButton
              key={fuelType}
              text={fuelTypeConfig[fuelType as FuelType].title}
              className="mr-3 relative"
              variant={fuelType === selectedFuelType ? "primary" : "secondary"}
              onPress={() => setSelectedFuelType(fuelType as FuelType)}
            >
              {fuels?.[fuelType as FuelType]?.length > 0 && (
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
                    {fuels?.[fuelType as FuelType]?.length}
                  </Text>
                </View>
              )}
            </LCButton>
          ))}
        </ScrollView>

        <View className="px-4">
          {isLoading ? (
            <View
              className="w-full flex justify-center"
              style={{ height: height - 260 }}
            >
              <ActivityIndicator
                size={"large"}
                color="white"
                className="z-10"
              />
            </View>
          ) : (
            <View className="mt-2">
              {!fuels?.[selectedFuelType] ||
              fuels?.[selectedFuelType]?.length === 0 ? (
                <View className="w-full py-6 items-center">
                  <Text className="text-white">Không có kế hoạch</Text>
                </View>
              ) : (
                fuels?.[selectedFuelType]?.map((fuel, index) => (
                  <View key={index} className="mt-2">
                    <FuelItem
                      key={fuel.id}
                      data={fuel}
                      fuelType={selectedFuelType}
                      onPress={() => {}}
                      onUpdateFuelSuccess={(data) => {
                        fetchData();
                      }}
                    />
                  </View>
                ))
              )}
            </View>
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
    </SafeAreaView>
  );
};

export default FuelScreen;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

type FuelItemPropsType = {
  data: FuelDataType;
  onPress: () => void;
  fuelType: FuelType;
  onUpdateFuelSuccess: (data: FuelDataType) => void;
};

const FuelItem = ({
  data,
  onPress,
  fuelType,
  onUpdateFuelSuccess,
}: FuelItemPropsType) => {
  const { showAlert } = useAlert();
  const [isShow, setIsShow] = useState(false);
  const name = data?.bill_booking_number;
  const [inputValue, setInputValue] = useState(
    !data?.fuel_actual ? undefined : data?.fuel_actual.toString()
  );

  const isEditable = fuelType === FuelType.confirmed;
  const [isUpdating, setIsUpdating] = useState(false);
  const updateFuel = async () => {
    const allocationFuel = data?.fuel_allocation || 0;
    if (Number((inputValue || "0").replace(/\./g, "")) > allocationFuel) {
      showAlert({
        message: "Dầu thực tế không được lớn hơn dầu khoán",
        type: AlertType.warning,
      });
      return;
    }
    try {
      setIsUpdating(true);
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await updateFuelApi({
        driver_phone: phoneNumber.trim().replace("+84", "0"),
        id: data.id,
        fuel_actual: Number((inputValue || "0").replace(/\./g, "")),
      });
      console.log("res", response);

      if (response?.status === "SUCCESS") {
        showAlert({
          message: response?.message || "Cập nhật dầu thành công",
          type: AlertType.success,
        });
        onUpdateFuelSuccess && onUpdateFuelSuccess(data);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.message || "Cập nhật dầu không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("fetFuelApi", error);
    } finally {
      setIsUpdating(false);
    }
  };
  return (
    <>
      <View
        className="relative justify-between items-center px-4 border-[#E4E4E4] py-2 rounded-[10px]"
        style={{
          borderRadius: 10,
          backgroundColor: "transparent",
        }}
      >
        <LinearGradient
          colors={["#FFFFFF", "#E4E4E4"]}
          className="absolute bottom-0 left-0 right-0 top-0 "
          style={{ borderRadius: 10 }}
        />
        <TouchableOpacity
          className="h-[36px] flex-row justify-between items-center w-full"
          activeOpacity={0.8}
          onPress={() => setIsShow((prev) => !prev)}
        >
          <Text className="text-sm font-bold  " style={{ color: "#133E87" }}>
            {name}
          </Text>
          <View className="flex-row items-center justify-end ">
            {isEditable && (
              <TouchableOpacity
                onPress={() => {
                  updateFuel();
                }}
                style={{
                  backgroundColor: "#133E87",
                  height: 32,
                  marginRight: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  width: 86,
                }}
                activeOpacity={0.8}
              >
                {isUpdating ? (
                  <LoadingIndicator />
                ) : (
                  <Text className="text-white">Cập nhật</Text>
                )}
              </TouchableOpacity>
            )}
            <View
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight stroke={"#133E87"} width={20} height={20} />
            </View>
          </View>
        </TouchableOpacity>
        {isShow && (
          <View
            className="rounded-[10px] w-full border-gray-500 border mt-2"
            style={{ marginBottom: 8 }}
          >
            <View className="flex-row">
              <View className="px-3.5 py-2 flex-1">
                <View style={{ height: 60 }}>
                  <TextInput
                    className=" px-2.5 text-sm  font-pregular  h-[26px] bg-[#E2E2E2] text-black rounded-[10px] border border-[#c9c9c9]"
                    value={inputValue}
                    editable={isEditable}
                    placeholder="Dầu đổ"
                    placeholderTextColor="#A0A0AB"
                    keyboardType="numeric"
                    onChangeText={(e) => {
                      const formattedValue = e?.replace(/[^0-9]/g, "");
                      console.log("formattedValue", formattedValue);
                      setInputValue(
                        formattedValue?.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                      );
                    }}
                  />
                </View>
                <View className="mt-2">
                  <Text className="text-sm font-semibold">Số xe</Text>
                  <Text className="text-sm">{data?.vehicle_plate_number}</Text>
                </View>
                <View className="mt-2">
                  <Text className="text-sm font-semibold">Lạch huyện</Text>
                  <Text className="text-sm">{data?.yard}</Text>
                </View>
              </View>
              <View className="px-3.5 py-2 flex-1">
                <View style={{ height: 60 }}>
                  <Text className="text-sm font-semibold">Dầu khoán</Text>
                  <Text className="text-sm">{data?.fuel_allocation}</Text>
                </View>
                <View className="mt-2">
                  <Text className="text-sm font-semibold">Loại cont</Text>
                  <Text className="text-sm">{data?.quantity}</Text>
                </View>
                <View className="mt-2">
                  <Text className="text-sm font-semibold">Khách hàng</Text>
                  <Text className="text-sm">{data?.partner_name}</Text>
                </View>
              </View>
              <View className="px-3.5 py-2 flex-1">
                <View className="">
                  <Text className="text-sm font-semibold">
                    Thời gian trả hàng
                  </Text>
                  <Text className="text-sm">
                    {formatDate(data?.shipping_date)}
                  </Text>
                </View>
                <View className="">
                  <Text className="text-sm font-semibold">
                    Chủ hàng
                  </Text>
                  <Text className="text-sm">
                    {data?.cargo_owner}
                  </Text>
                </View>
              </View>
            </View>
            <View className="px-3.5 pb-2">
              <Text className="text-sm font-semibold">Địa điểm</Text>
              <Text className="text-sm">{data?.address}</Text>
            </View>
          </View>
        )}
      </View>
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
