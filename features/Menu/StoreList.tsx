import OrderTypeSelector from "@/components/NewOrderTypeSelector";
import AnimatedRadioButton from "@/components/RadioBtn";
import RadioButton from "react-native-animated-radio-button";
import SearchInput from "@/components/SearchInput";
import { useAppSelector } from "@/hooks/useStore";
import { StoreType } from "@/interface";
import axiosInstance from "@/lib/api";
import { setSelectedStore, setStoreList } from "@/store/reducers/appReducer";
import { debounce } from "@/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useDispatch, useStore } from "react-redux";
import { RootState } from "@/store";
import MainButton from "@/components/buttons/MainButton";
import { SafeAreaView } from "react-native-safe-area-context";

type StoreListType = {
  storeList: StoreType[];
  onSelectStore: (store: StoreType) => void;
  showOrderTypeSelector?: boolean;
  searchPlaceHolder?: string;
  title?: string;
  onExit?: (store?: StoreType) => void;
};

const fetchStoreList = async () => {
  const response = await axiosInstance.post("/api/store/list", {
    headers: { "Cache-Control": "no-store" },
  });
  return response.data;
};

const StoreList = ({
  storeList,
  onSelectStore: onSelectStoreProp,
  searchPlaceHolder,
  showOrderTypeSelector = true,
  title,
  onExit,
}: StoreListType) => {
  const dispatch = useDispatch();
  const store = useStore();

  const [selectedStore, setSelectedStore] = useState(
    () => (store.getState() as RootState).app.selectedStore
  );
  const selectedStoreRef = useRef(
    (store.getState() as RootState).app.selectedStore
  );
  const [searchValue, setSearchValue] = useState("");
  const onChangeSearchValue = useCallback(
    debounce((newValue) => {
      setSearchValue(newValue);
    }, 300),
    []
  );
  const filteredShopList = storeList.filter((store) => {
    return store.name.toLowerCase().includes(searchValue.toLowerCase());
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const getStoreList = async () => {
    try {
      setIsRefreshing(true);
      const response = await fetchStoreList();
      console.log("response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        dispatch(setStoreList(response.result?.data || []));
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const onSelectStore = (store: StoreType) => {
    setSelectedStore(store);
    selectedStoreRef.current = store;
  };

  return (
    <SafeAreaView className="flex-1">
      <View className="flex-1 items-center pb-[84px]">
        {title && (
          <View className="w-full text-center border-b border-[#F4F4F5]">
            <Text className="font-bold text-lg py-4 color-[#18181B] text-center">
              {title}
            </Text>
          </View>
        )}
        <View className="px-6 flex-1 w-full">
          {showOrderTypeSelector && (
            <View className="mt-4">
              <OrderTypeSelector />
            </View>
          )}
          <View className="mt-4">
            <Text className="text-[#18181B] text-base font-semibold">
              Chọn cửa hàng
            </Text>
          </View>
          <View className="py-2 mt-4">
            <SearchInput
              onChange={onChangeSearchValue}
              placeholder={searchPlaceHolder}
            />
          </View>
          <ScrollView
            className="py-2 flex-1"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => getStoreList()}
              />
            }
          >
            {filteredShopList && filteredShopList.length > 0 ? (
              filteredShopList.map((store, index) => {
                const isActive = selectedStore?.id === store.id;
                return (
                  <TouchableOpacity
                    key={store.id}
                    className="flex flex-row items-center space-x-4  px-2 py-4 bg-white rounded-xl w-full"
                    style={{
                      borderColor: "#D1D1D6",
                      borderBottomWidth:
                        index === filteredShopList.length - 1 ? 0 : 1,
                    }}
                    onPress={() => {
                      if (store?.isOpen) onSelectStore(store);
                    }}
                    activeOpacity={0.8}
                  >
                    <View>
                      <Image
                        source={{ uri: store.image_1024 }}
                        className="w-16 h-16 rounded-lg"
                        resizeMode="contain"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-pregular text-[#18181B]">
                        {store.name}
                      </Text>
                      <Text className="text-xs font-pregular text-[#D1D1D6]">
                        {store.address}
                      </Text>
                      <Text
                        className="text-xs font-pregular"
                        style={{ color: store?.isOpen ? "#F75F34" : "#A0A0AB" }}
                      >
                        {store?.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
                      </Text>
                    </View>

                    <RadioButton
                      style={{
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: isActive ? "#F75F34" : "#E4E4E7",
                        width: 20,
                        height: 20,
                      }}
                      innerBackgroundColor="#F75F34"
                      innerContainerStyle={{
                        height: 14,
                        width: 14,
                        borderRadius: 7,
                      }}
                      isActive={isActive}
                      onPress={(isActive: boolean) => {
                        if (store?.isOpen) onSelectStore(store);
                      }}
                    />
                  </TouchableOpacity>
                );
              })
            ) : (
              <View>
                <Text>Không tìm thấy cửa hàng nào</Text>
              </View>
            )}
          </ScrollView>
        </View>
        <View
          className="px-6 py-4 absolute w-full bottom-0 bg-white shadow-md"
          style={styles.shadow}
        >
          <MainButton
            title="Chọn"
            onPress={() => {
              onExit && onExit(selectedStore);
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StoreList;

const styles = StyleSheet.create({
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
