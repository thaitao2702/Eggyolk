import MainButton from "@/components/buttons/MainButton";
import { HeightProvider } from "@/components/HeightContextProvider";
import BackButton from "@/components/lechan/BackButton";
import FieldValue from "@/components/lechan/FieldValue";
import LCButton from "@/components/lechan/LCButton";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import SearchBar from "@/components/lechan/SearchBar/SearchBar";
import Title from "@/components/lechan/Title";
import { SearchBase } from "@/components/SVGIcons";
import {
  TrackingItemType,
  TrackingListApiResponse,
  TrackingType,
} from "@/features/LeChan/Tracking/type";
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
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const trackingTypeConfig: Record<TrackingType, { title: string }> = {
  import: { title: "Nhập khẩu" },
  export: { title: "Xuất khẩu" },
};

export const postGetTrackingList = async (data: any) => {
  const response = await axiosInstance.post("dispatch/customer", {
    params: data,
  });
  return response.data;
};

const TrackingList = ({ navigation, route }: ScreenProps) => {
  const { height } = useWindowDimensions();
  const { showAlert } = useAlert();
  const [searchValue, setSearchValue] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTrackingType, setSelectedTrackingType] =
    useState<TrackingType>("import");
  const [trackingList, setTrackingList] = useState<TrackingListApiResponse>({
    import: [],
    export: [],
  });
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await postGetTrackingList({
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.result?.status === "SUCCESS") {
        setTrackingList(response?.result?.data || []);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);

        showAlert({
          message: response?.result?.message || "Lấy dữ liệu không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("get tracking", error);
      showAlert({
        message: "Lấy dữ liệu không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSearch = () => fetchData();

  console.log("trackingList", JSON.stringify(trackingList));

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const response = await postGetTrackingList({
        ...(searchValue ? { search_str: searchValue } : {}),
      });

      if (response?.result?.status === "SUCCESS") {
        setTrackingList(response?.result?.data || []);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);

        showAlert({
          message: response?.result?.message || "Lấy dữ liệu không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("get tracking error", error);
      showAlert({
        message: "Lấy dữ liệu không thành công",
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

      <SearchBar
        onSearch={() => {
          fetchData();
        }}
        onSearchInputChange={(value) => setSearchValue(value)}
      />
      <ScrollView
        className="mt-2"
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
              <ScrollView
                className="mt-2 w-full px-4 "
                showsHorizontalScrollIndicator={false}
                horizontal={true}
                contentContainerStyle={{ paddingTop: 12, paddingBottom: 12 }}
              >
                {Object.entries(trackingList).map(([name, plan], index) => (
                  <LCButton
                    key={name}
                    text={trackingTypeConfig[name as TrackingType].title}
                    className="mr-3 relative"
                    variant={
                      name === selectedTrackingType ? "primary" : "secondary"
                    }
                    onPress={() =>
                      setSelectedTrackingType(name as TrackingType)
                    }
                  >
                    {trackingList[name as TrackingType]?.length > 0 && (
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
                          {trackingList[name as TrackingType]?.length}
                        </Text>
                      </View>
                    )}
                  </LCButton>
                ))}
              </ScrollView>
              {trackingList[selectedTrackingType]?.map(
                (trackingItem, index) => (
                  <View key={index} className="mt-2">
                    <TrackingItem
                      key={trackingItem.id}
                      data={trackingItem}
                      onPress={() => {
                        (navigation as any).navigate("lechan", {
                          screen: "dashboard",
                          params: {
                            screen: "Tracking",
                            params: {
                              screen: "tracking-detail",
                              params: {
                                id: trackingItem.id,
                              },
                            },
                          },
                        });
                      }}
                    />
                  </View>
                )
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TrackingList;

type DebtItemProps = {
  data: TrackingItemType;
  onPress: () => void;
};

const TrackingItem = ({ data, onPress }: DebtItemProps) => {
  const { name, shippingLines, codeContainer, licensePlateNumber, date, type } =
    data;
  return (
    <TouchableOpacity
      onPress={() => onPress()}
      className="p-3 px-3.5 rounded-2xl bg-white"
      activeOpacity={0.8}
    >
      <View className="flex-row justify-between">
        <Text>{name}</Text>
        <View className="bg-[#133E87] px-3 py-1 rounded-xl mr-2">
          <Text className="text-white">{type}</Text>
        </View>
      </View>
      <HeightProvider>
        <View className="flex-row">
          <View className="pr-3">
            <Title
              styles={{
                textStyle: { fontWeight: "normal" },
                ctnStyle: { justifyContent: "flex-start" },
              }}
              fieldName="shippingLines"
            >
              Hãng tàu
            </Title>
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>
              Số cont
            </Title>
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>Xe</Title>
            <Title styles={{ textStyle: { fontWeight: "normal" } }}>
              Ngày giao
            </Title>
          </View>
          <View className="flex-1">
            <FieldValue
              fieldName="shippingLines"
              style={{ flex: 1, flexWrap: "wrap" }}
            >
              <Text className="font-bold w-full">{shippingLines}</Text>
            </FieldValue>

            <FieldValue>
              <Text className="font-bold">{codeContainer}</Text>
            </FieldValue>

            <FieldValue>
              <Text className="font-bold">{licensePlateNumber}</Text>
            </FieldValue>
            <FieldValue>
              <Text className="font-bold">{date}</Text>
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
