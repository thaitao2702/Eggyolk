import SearchInput from "@/components/SearchInput";
import { useAppDispatch, useAppSelector } from "@/hooks/useStore";
import { StoreType } from "@/interface";
import { ShopListMock } from "@/mock";
import { setSelectedStore } from "@/store/reducers/appReducer";
import { useRef } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";

//const ShopList = ShopListMock

type StorePickerProps = {
  isShowTitle?: boolean;
  onSelect?: (shop: StoreType) => void;
};

const StorePicker = ({ isShowTitle, onSelect }: StorePickerProps) => {
  const dispatch = useAppDispatch();
  const storeList = useAppSelector((state) => state.app.storeList);
  console.log("storeList", storeList);
  console.log("abc");
  return (
    <View className="flex-1 items-center px-6">
      {isShowTitle && (
        <Text className="font-bold text-xl py-4 color-[#3F3F46]">
          Chọn cửa hàng
        </Text>
      )}
      <View className="py-2">
        <SearchInput></SearchInput>
      </View>
      <View className="py-2">
        {(storeList || []).map((store) => (
          <TouchableOpacity
            key={store.id}
            className="flex flex-row items-center space-x-4  px-2 py-4 bg-white  w-full border-b border-[#F4F4F5]"
            onPress={() => {
              dispatch(setSelectedStore(store));
              onSelect && onSelect(store);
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
              <Text className="text-xs font-pregular text-[#D1D1D6]"></Text>
              <Text className="text-xs font-pregular text-[#F75F34]">
                {store.distance}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default StorePicker;
