import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  View,
  Text,
} from "react-native";
import { PointHistoryItemType, PromotionItemType } from "../types";
import PointHistoryListItem from "./PointHistoryListItem";

type PromotionListProps = {
  data?: PointHistoryItemType[];
  onPressItem?: (data: PointHistoryItemType) => void;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  handleLoadMore?: () => void;
};

const PointHistoryList = ({
  data,
  onPressItem,
  isLoading = false,
  isLoadingMore = false,
  handleLoadMore,
}: PromotionListProps) => {
  if (isLoading)
    return (
      <View className="flex-1 justify-center">
        <ActivityIndicator color="#f18412" size="large" />
      </View>
    );
  if (!data || data.length === 0)
    return (
      <View className="items-center py-6">
        <Text className="text-[#70707B]">Không có chương trình khả dụng </Text>
      </View>
    );
  return (
    <ScrollView
      onMomentumScrollEnd={() => {
        handleLoadMore && handleLoadMore();
      }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      {data.map((item, index) => (
        <PointHistoryListItem key={item.id.toString()} data={item} onPress={onPressItem} />
      ))}
      {isLoadingMore && (
        <View className="py-6">
          <ActivityIndicator color="#f18412" size="large" />
        </View>
      )}
    </ScrollView>
  );
};

export default PointHistoryList;
