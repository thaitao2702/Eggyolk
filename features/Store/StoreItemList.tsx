import { StoreType } from "@/interface";
import { TouchableOpacity, View, Image, Text } from "react-native";

type StoreItemListProps = {
  data: StoreType;
  onSelect: (shop: StoreType) => void;
  onPressOrder?: (shop: StoreType) => void;
};

const StoreItemList = ({
  data,
  onSelect,
  onPressOrder,
}: StoreItemListProps) => {
  return (
    <TouchableOpacity
      key={data.id}
      className="flex flex-row items-center space-x-4 px-2 py-4 rounded-xl w-full"
      onPress={() => {
        onSelect(data);
      }}
      activeOpacity={0.8}
    >
      <View>
        <Image
          source={{ uri: data.image_1024 }}
          className="w-16 h-16 rounded-lg"
          resizeMode="contain"
        />
      </View>
      <View className="flex-1">
        <Text className="text-base font-pregular text-[#18181B]">
          {data.name}
        </Text>
        <View className="flex-row justify-between ">
          <Text className="text-xs font-pregular text-[#A0A0AB]">
            {data.address}
          </Text>
        </View>
        <Text
          className="text-xs font-pregular text-[#F75F34]"
          style={{ color: data.isOpen ? "#F75F34" : "#A0A0AB" }}
        >
          {data.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
        </Text>
      </View>
      {data.isOpen && (
        <TouchableOpacity onPress={() => onPressOrder && onPressOrder(data)}>
          <Text className="text-[#F75F34] text-xs font-semibold">Đặt hàng</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

export default StoreItemList;
