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

export const postGetSettleDetail = async (data: any) => {
  const response = await axiosInstance.post("debt/customer/detail_settle", {
    params: data,
  });
  return response.data;
};

const SettleDetail = ({ navigation, route }: ScreenProps) => {
  const { id } = route.params;
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();

  const [isLoading, setIsLoading] = useState(true);
  const [settleDetail, setSettleDetail] = useState<SettleDetailType>();
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await postGetSettleDetail({ id });

      if (response?.result?.status === "SUCCESS") {
        setSettleDetail(response?.result?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);

        showAlert({
          message:
            response?.result?.message ||
            "Lấy chi tiết công nợ không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("fetFuelApi", error);
      showAlert({
        message: "Lấy chi tiết công nợ không thành công",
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
        <View className="px-3">
          <View className="px-4 bg-white rounded-2xl py-3 mt-4 items-center">
            <HeightProvider>
              <View className="flex-row">
                <View className="px-3.5 py-2 ">
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Bảng kê theo
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Thời gian
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue>
                    <Text className="font-bold">Kế hoạch</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{settleDetail?.date}</Text>
                  </FieldValue>
                </View>
              </View>
            </HeightProvider>
          </View>
          <SettleDetailList data={settleDetail as SettleDetailType} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

export default SettleDetail;
