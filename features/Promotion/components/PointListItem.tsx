import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from "react-native";
import { PromotionItemType } from "../types";
import { Voucher } from "@/components/SVGIcons";
import { getDaysUntil } from "@/utils";

const FALLBACK_IMAGE = require("../../../assets/images/slides/1.png");

type PromotionListItemProps = {
  data: PromotionItemType;
  isExpired?: boolean;
  onPress?: (data: PromotionItemType) => void;
};
const PointListItem = ({ data, onPress }: PromotionListItemProps) => {
  const {width, height} = useWindowDimensions();
  const itemWidth = (width - 48 - 8)/2
  const { pointRedeem, title } = data;
  return (
    <TouchableOpacity
      onPress={() => onPress && onPress(data)}
      activeOpacity={0.8}
      className="rounded-2xl shadow-md border border-[#F4F4F5] " style={{width: itemWidth }}
    >
      <Image
        source={data.image ? { uri: data.image } : FALLBACK_IMAGE}
        style={{ width: "100%", aspectRatio: 155 / 86 }}
        resizeMode="cover"
      />
      <View className="p-2 justify-between flex-1">
        <Text className="text-[#18181B] text-sm font-semibold">{title}</Text>
        <Text className="text-xs">
          <Text className="text-[#FBAC00]">{pointRedeem}</Text>{" "}
          <Text className="text-[#70707B]">điểm</Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default PointListItem