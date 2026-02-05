import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { PromotionItemType } from "../types";
import { Voucher } from "@/components/SVGIcons";
import { getDaysUntil } from "@/utils";

type PromotionListItemProps = {
  data: PromotionItemType;
  isExpired?: boolean;
  onPress?: (data: PromotionItemType) => void;
};
const PromotionListItem = ({
  data,
  isExpired = false,
  onPress,
}: PromotionListItemProps) => {
  return (
    <TouchableOpacity
      onPress={() => onPress && onPress(data)}
      activeOpacity={0.8}
      className="flex-row w-full rounded-lg shadow-md"
      style={styles.shadow}
    >
      <View className="w-[72px] px-4 min-h-[72px] items-center justify-center rounded-tl-lg rounded-bl-lg bg-white relative">
        <View
          className="w-10 h-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: isExpired ? "#FAFAFA" : "#FFF6F4" }}
        >
          <Voucher fill={isExpired ? "#A0A0AB" : "#F75F34"} />
        </View>
        <ScrollView
          className="absolute top-0 -right-[1px] h-full py-0.5  overflow-y-hidden"
          contentContainerStyle={{
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {new Array(20).fill(0).map((i, index) => (
            <View
              className="w-0.5 h-0.5 rounded-full bg-[#D9D9D9] mt-0.5"
              key={index}
            />
          ))}
        </ScrollView>
      </View>
      <View className="flex-row justify-between flex-1 p-4 bg-white relative rounded-tr-lg rounded-br-lg">
        <View className="pr-1 flex-shrink">
          <Text
            className="font-semibold leading-[18px] flex-wrap"
            style={{ color: isExpired ? "#70707B" : "#18181B" }}
          >
            {data?.title}
          </Text>
          {data?.expiredDate && (
            <Text
              className="leading-[20px] italic"
              style={{ color: isExpired ? "#A0A0AB" : "#FBAC00" }}
            >
              Hết hạn sau: {getDaysUntil(data?.expiredDate)} ngày
            </Text>
          )}
        </View>
        <View className="justify-end">
          {isExpired &&
            (data?.isApplied ? (
              <Text className="text-[#70707B] font-semibold leading-[20px]">
                Đã dùng
              </Text>
            ) : (
              <Text className="text-[#70707B] font-semibold leading-[20px]">
                Hết hạn
              </Text>
            ))}

          {!isExpired && (
            <Text className="text-[#F75F34] font-semibold leading-[20px]">
              Sử dụng
            </Text>
          )}
        </View>
        {data?.maxUsage && data?.maxUsage > 0 ? (
          <View className="absolute right-0 top-2 bg-[#22C55E] px-[6px] rounded-l-full items-center justify-center">
            <Text className="text-white font-semibold text-[12px]">
              x{data?.maxUsage}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

export default PromotionListItem;

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#adadad",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.01,
    shadowRadius: 10,

    elevation: 4,
  },
});
