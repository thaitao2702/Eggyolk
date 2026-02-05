import { Text, View } from "react-native";
import { PointHistoryItemType } from "../types";

type PromotionListItemProps = {
  data: PointHistoryItemType;
  isExpired?: boolean;
  onPress?: (data: PointHistoryItemType) => void;
};
const PointHistoryListItem = ({ data, onPress }: PromotionListItemProps) => {
  const { completedDate, id, point, title } = data;
  return (
    <View className="py-4 flex-1 flex-row justify-between items-center border-b border-[#F4F4F5]">
      <View>
        <View>
          <Text className="text-[#18181B] font-semibold">{title}</Text>
        </View>
        <View>
          <Text className="text-[#70707B]">{completedDate}</Text>
        </View>
      </View>
      <View>
        <Text className="text-[#18181B] font-semibold">
          {point > 0 ? `+${point}` : point}
        </Text>
      </View>
    </View>
  );
};

export default PointHistoryListItem;
