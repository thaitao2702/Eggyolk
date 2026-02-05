import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  View,
  Text,
} from "react-native";
import { PromotionItemType } from "../types";
import PointListItem from "./PointListItem";

type PromotionListProps = {
  data?: PromotionItemType[];
  onPressItem?: (data: PromotionItemType) => void;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  handleLoadMore?: () => void;
};

const PointList = ({
  data,
  onPressItem,
  isLoading = false,
  isLoadingMore = false,
  handleLoadMore,
}: PromotionListProps) => {
  if (isLoading)
    return (
      <View className="flex-1 justify-center">
        <ActivityIndicator color = "#f18412" size="large" />
      </View>
    );
  if (!data || data.length === 0)
    return (
      <View className="items-center py-6">
        <Text className="text-[#70707B]">Không có chương trình khả dụng </Text>
      </View>
    );
  return (
    <>
      <FlatList
        data={data}
        renderItem={({ item, index }) => (
          <PointListItem data={item} onPress={onPressItem} key={item.id} />
        )}
        numColumns={2}
        columnWrapperStyle={{ flex: 1,  gap: 8, marginBottom: 8 }}
        className="flex-1"
        keyExtractor={(item) => item.id.toString()} // Adjust according to your data structure
        onMomentumScrollEnd={() => {
          handleLoadMore && handleLoadMore();
        }}
        onEndReachedThreshold={0.5} // Adjust as needed
        ListFooterComponent={
          isLoadingMore ? <ActivityIndicator size="large" color="#f18412"/> : null
        }
      />
    </>
  );
};

export default PointList;
