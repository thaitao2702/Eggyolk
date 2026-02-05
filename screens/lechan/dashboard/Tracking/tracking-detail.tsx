import { HeightProvider } from "@/components/HeightContextProvider";
import BackButton from "@/components/lechan/BackButton";
import FieldValue from "@/components/lechan/FieldValue";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import Title from "@/components/lechan/Title";
import DebtList from "@/features/LeChan/Debt/DebtList";
import SettleDetailList from "@/features/LeChan/Debt/SettleDetailList";
import SettleList from "@/features/LeChan/Debt/SettleList";
import { DebtDetailType, SettleDetailType } from "@/features/LeChan/Debt/types";
import { TrackingDetailType } from "@/features/LeChan/Tracking/type";
import { useAlert } from "@/hooks/useAlert";
import { useFocus } from "@/hooks/useFocus";
import { AlertType, ScreenProps } from "@/interface";
import axiosInstance from "@/lib/api";
import { formatPrice } from "@/utils";
import { useIsFocused } from "@react-navigation/native";
import Constants from "expo-constants";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Text,
  Image,
  Keyboard,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import PlanDetail from "../Plan/plan-detail";
import MapScreen from "@/features/LeChan/Tracking/Map";
import Chat from "@/features/LeChan/Customer/Chat";
import PlanImages from "@/features/LeChan/Tracking/PlanImages";

export const postGetTrackingDetail = async (data: any) => {
  const response = await axiosInstance.post("dispatch/customer/detail", {
    params: data,
  });
  return response.data;
};

const TrackingDetail = ({ navigation, route }: ScreenProps) => {
  const { id } = route.params;
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();

  const [isLoading, setIsLoading] = useState(true);
  const [trackingDetail, setTrackingDetail] = useState<TrackingDetailType>();
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await postGetTrackingDetail({ id });

      if (response?.result?.status === "SUCCESS") {
        setTrackingDetail(response?.result?.data);
        console.log("tracking detail", JSON.stringify(response?.result?.data));
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy chi tiết đơn hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("fetFuelApi", error);
      showAlert({
        message: "Lấy chi tiết đơn hàng không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <KeyboardAvoidingView
      className="flex-1 w-full relative"
      behavior="padding"
      style={{ paddingTop: Constants.statusBarHeight }}
    >
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View className="w-full px-4 h-[56px] relative z-50">
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4 z-50 ">
          <BackButton
            onPress={() => {
              navigation.goBack();
            }}
            color="white"
          />
        </View>
        <NotificationIcon />
      </View>

      {isLoading ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <View className="px-3 flex-1">
          <View className="flex-row justify-between items-center py-2">
            <View className="bg-white px-2.5 rounded-[8px] h-[34px] justify-center mr-2">
              <Text
                className="text-[#133E87] text-lg font-bold"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {trackingDetail?.name}
              </Text>
            </View>
            <View className="bg-[#40813F] h-[34px] justify-center px-3 rounded-3xl">
              <Text className="text-white">{trackingDetail?.status}</Text>
            </View>
          </View>
          <ScrollView
            className="flex-1 py-2.5 "
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 100 + Constants.statusBarHeight - 10,
            }}
          >
            <View className="mt-2">
              <MapScreen
                latitude={trackingDetail?.fleetLocation?.latitude as number}
                longitude={trackingDetail?.fleetLocation?.longitude as number}
              />
            </View>
            <View className="px-4 bg-white rounded-2xl py-3 mt-4 items-center">
              <HeightProvider>
                <View className="flex-row">
                  <View className="px-3.5 py-2 ">
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Loại
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Chủ hàng
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Cảng quốc tế
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Cảng trong nước
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Số xe
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Loại cont
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Số cont
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Hãng tàu
                    </Title>
                    <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                      Tải trọng
                    </Title>
                    <Title
                      styles={{ textStyle: { fontWeight: "normal" } }}
                      fieldName="route"
                    >
                      Tuyến đường
                    </Title>
                  </View>

                  <View className="pr-3.5 py-2 flex-1">
                    <FieldValue>
                      <Text className="font-bold">{trackingDetail?.type}</Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.cargoOwner}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.portLoading}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.portDischarge}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.licensePlateNumber}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.container}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.codeContainer}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.shippingLines}
                      </Text>
                    </FieldValue>
                    <FieldValue>
                      <Text className="font-bold">
                        {trackingDetail?.payload}
                      </Text>
                    </FieldValue>
                    <FieldValue fieldName="route" style={{ width: "100%" }}>
                      <Text className="font-bold w-full">
                        {trackingDetail?.route}
                      </Text>
                    </FieldValue>
                  </View>
                </View>
              </HeightProvider>
            </View>
            <PlanImages data={trackingDetail?.images || {}} />
            <Chat
              data={trackingDetail?.chatter || []}
              users={trackingDetail?.mentionUser || []}
              id={trackingDetail?.id as number}
            />
          </ScrollView>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default TrackingDetail;
