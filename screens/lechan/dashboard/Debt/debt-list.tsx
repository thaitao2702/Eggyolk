import { HeightProvider } from "@/components/HeightContextProvider";
import BackButton from "@/components/lechan/BackButton";
import FieldValue from "@/components/lechan/FieldValue";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import Title from "@/components/lechan/Title";
import { useAlert } from "@/hooks/useAlert";
import { useFocus } from "@/hooks/useFocus";
import { AlertType, ScreenProps } from "@/interface";
import axiosInstance from "@/lib/api";
import { formatPrice } from "@/utils";
import { useIsFocused } from "@react-navigation/native";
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const postGetDebtList = async (data: any) => {
  const response = await axiosInstance.post("debt/customer", {
    params: data,
  });
  return response.data;
};

type DebtData = {
  id: number;
  total: number;
  paid: number;
  balance: number;
};

const DebtList = ({ navigation, route }: ScreenProps) => {
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [debtList, setDebtList] = useState<DebtData[]>([]);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await postGetDebtList({});

      if (response?.result?.status === "SUCCESS") {
        setDebtList(response?.result?.data || []);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);

        showAlert({
          message:
            response?.result?.message ||
            "Lấy danh sách công nợ không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("fetFuelApi", error);
      showAlert({
        message: "Lấy danh sách công nợ không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const response = await postGetDebtList({});

      if (response?.result?.status === "SUCCESS") {
        setDebtList(response?.result?.data || []);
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
      console.log("fetFuelApi", error);
      showAlert({
        message: "Lấy danh sách kế hoạch không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  useFocus(fetchData);

  useEffect(() => {
    fetchData();
  }, []);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) {
      setTimeout(() => setIsLoading(true), 100);
    }
  }, [isFocused]);

  return (
    <SafeAreaView className="flex-1">
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }]}
      >
        <Image
          source={require("../../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View className="w-full px-4 h-[56px] relative">
        <NotificationIcon />
      </View>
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
              {debtList.map((debt, index) => (
                <View key={index} className="mt-2">
                  <DebtItem
                    key={debt.id}
                    data={debt}
                    onPress={() => {
                      console.log('on press', debt.id);
                      (navigation as any).navigate("lechan", {
                        screen: "dashboard",
                        params: {
                          screen: "Debt",
                          params: {
                            screen: "debt-detail",
                            params: {
                              id: debt.id,
                            },
                          },
                        },
                      });
                    }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DebtList;

type DebtItemProps = {
  data: DebtData;
  onPress: () => void;
};

const DebtItem = ({ data, onPress }: DebtItemProps) => {
  const { total, paid, balance } = data;
  return (
    <TouchableOpacity
      onPress={() => onPress()}
      className="p-3 px-3.5 rounded-2xl bg-white"
    >
      <HeightProvider>
        <View className="flex-row">
          <View className="pr-3">
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>
              Tổng nợ
            </Title>
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>
              Đã trả
            </Title>
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>
              Còn nợ
            </Title>
          </View>
          <View>
            <FieldValue>
              <Text className="font-bold">{formatPrice(total)}</Text>
            </FieldValue>

            <FieldValue>
              <Text className="font-bold">{formatPrice(paid)}</Text>
            </FieldValue>

            <FieldValue>
              <Text className="font-bold">{formatPrice(balance)}</Text>
            </FieldValue>
          </View>
        </View>
      </HeightProvider>
      <View className="flex-row justify-end">
        <View
          style={{
            backgroundColor: "#40813F",
            height: 36,
            marginRight: 8,
            marginTop: 16,
            borderRadius: 10,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 16,
          }}
        >
          <Text className="text-white">Chi tiết</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
