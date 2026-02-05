import PageTitleWithBackBtn from "@/components/PageTitleWithBackBtn";
import { SafeAreaView } from "react-native-safe-area-context";

import { OrderOptions, OrderStatusOptions } from "@/constants/Order";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { OrderDataType, OrderStatusType, OrderType } from "@/interface";
import Icons from "@/constants/Icons";
import { formatPrice } from "@/utils";
import { useNavigation } from "@react-navigation/native";

type OrderListItemType = {
  totalProduct: number;
  id: number;
  orderType: OrderType;
  store?: string;
  totalPrice: number;
  orderStatus: OrderStatusType;
  timeCreated: string;
};

type OrderListItemPropsType = {
  order: OrderListItemType;
};

const OrderListItem = ({ order }: OrderListItemPropsType) => {
  const navigation: any = useNavigation();
  const {
    orderStatus,
    orderType,
    id,
    store,
    totalProduct,
    totalPrice,
    timeCreated,
  } = order;

  const OrderIcon = (OrderOptions[orderType] || {}).icon;

  return (
    <TouchableOpacity
      className="flex-row px-6 py-4"
      onPress={() =>
        navigation.navigate("(order)", {
          screen: "order-detail",
          params: { id },
        })
      }
    >
      <View className="h-10 w-10 flex items-center justify-center bg-[#FAFAFA] rounded-full">
        {OrderIcon && <OrderIcon width={24} height={24} />}
      </View>
      <View className="px-4 flex-1">
        <View className="flex-1 flex-row justify-between">
          <View className="flex-1 flex-row">
            <Text className="text-[#18181B] text-sm font-semibold">{`[ID:${id}] ${
              store ? store : ""
            }`}</Text>
          </View>
          <View>
            <Text className="text-[#70707B] text-xs">
              {/* {OrderStatusOptions[orderStatus].name} */}
            </Text>
          </View>
        </View>
        <Text className="text-[#A0A0AB] text-xs mt-1">{timeCreated}</Text>
        <View className="mt-1 flex-1 flex-row justify-between">
          <View>
            <Text className="text-xs text-[#3F3F46]">
              {totalProduct} sản phẩm
            </Text>
          </View>
          <Text className="text-xs text-[#3F3F46]">
            {formatPrice(totalPrice)}
          </Text>
        </View>
      </View>
      <View></View>
    </TouchableOpacity>
  );
};

export default OrderListItem;
