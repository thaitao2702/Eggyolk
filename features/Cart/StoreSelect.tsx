import ModalComponent from "@/components/Modal";
import { OrderOptions } from "@/constants/Order";
import { useAppSelector } from "@/hooks/useStore";
import { OrderType, StoreType } from "@/interface";
import { AntDesign } from "@expo/vector-icons";
import { View, TouchableOpacity, Text } from "react-native";
import StoreList from "../Menu/StoreList";
import { useCallback, useState } from "react";
import { handleApiCall } from "@/utils";
import { fetchProduct } from "@/api";
import { useDispatch } from "react-redux";
import { setProductList, setSelectedStore } from "@/store/reducers/appReducer";
import { useShowLoading } from "@/hooks/useShowLoading";

export type StoreSelectProps = {
  onPress: () => void;
  error?: string;
  selectedOrderType: OrderType;
};

const StoreSelect = ({
  onPress,
  error,
  selectedOrderType,
}: StoreSelectProps) => {
  const selectedStore = useAppSelector((state) => state.app.selectedStore);

  const Icon = OrderOptions[selectedOrderType].icon;

  return (
    <>
      <View className="px-6 py-4 ">
        <TouchableOpacity
          className="flex-1 flex-row items-center rounded-2xl flex-shrink-0"
          onPress={onPress}
          style={{
            borderWidth: 1,
            borderColor: error ? "#FFB5A1" : "transparent",
          }}
        >
          <View className="h-14 w-14 flex items-center justify-center bg-[#FAFAFA] rounded-full">
            <Icon width={32} height={32} />
          </View>
          <View className="flex-1 pl-4">
            <Text className="text-base font-semibold text-[#3F3F46]">
              {selectedStore?.name}
            </Text>
            <Text className="text-xs text-[#A0A0AB]">
              {selectedStore?.address}
            </Text>
          </View>
          <AntDesign name="right" size={14} color="black" />
        </TouchableOpacity>
        {error && (
          <Text className="px-6 mt-2 pl-4 text-[#F04438] text-xs">{error}</Text>
        )}
      </View>
    </>
  );
};

export default StoreSelect;
