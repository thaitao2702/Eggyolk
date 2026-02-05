import Icons from "@/constants/Icons";
import { OrderOptions } from "@/constants/Order";
import { OrderType } from "@/interface";
import AntDesign from "@expo/vector-icons/AntDesign";
import { View, Image, Text, TouchableOpacity } from "react-native";

type AddressSelectProps = {
  selectedOrderType: OrderType;
  selectedAddress: string;
  onClick: () => void;
  error?: string;
};

const AddressSelect = ({
  selectedOrderType,
  onClick,
  selectedAddress,
  error,
}: AddressSelectProps) => {
  const Icon = OrderOptions[selectedOrderType].icon;
  return (
    <>
      <View className="px-6 py-4">
        <TouchableOpacity
          className="flex-1 flex-row items-center rounded-2xl flex-shrink-0"
          onPress={onClick}
          style={{
            borderWidth: 1,
            borderColor: error ? "#FFB5A1" : "transparent",
          }}
        >
          <View className="h-14 w-14 flex items-center justify-center bg-[#FAFAFA] rounded-full">
            <Icon width = {32} height = {32} />
          </View>
          <View className="flex-1 pl-4">
            <Text className="text-base font-semibold text-[#3F3F46]">
              {selectedOrderType === OrderType.Delivery && "Địa chỉ nhận hàng"}
              {selectedOrderType === OrderType.TakeAway && "Cửa hàng mang đi"}
              {/* {selectedOrderType === OrderType.InShop && "Dùng tại cửa hàng"} */}
            </Text>
            <Text className="text-xs text-[#A0A0AB]">{selectedAddress}</Text>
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

export default AddressSelect;
