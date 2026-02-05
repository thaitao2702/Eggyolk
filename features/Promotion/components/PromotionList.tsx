import { ActivityIndicator, FlatList, ScrollView, View, Text } from "react-native";
import { PromotionItemType } from "../types";
import PromotionListItem from "./PromotionListItem";

type PromotionListProps = {
  data?: PromotionItemType[];
  dataType?: "new" | "expired";
  onPressItem?: (data: PromotionItemType) => void;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  handleLoadMore?: () => void;
};

const PromotionList = ({
  data,
  dataType = "new",
  onPressItem,
  isLoading,
  isLoadingMore,
  handleLoadMore,
}: PromotionListProps) => {
  
  if (isLoading )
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
    <>
      <FlatList
        data={data}
        renderItem={({ item, index }) => (
          <PromotionListItemWrapper
            item={item}
            index={index}
            dataType={dataType}
            onPressItem={onPressItem}
          />
        )}
        className="flex-1"
        keyExtractor={(item) => item.id.toString()} // Adjust according to your data structure
        onMomentumScrollEnd={() => {
          handleLoadMore && handleLoadMore();
        }}
        onEndReachedThreshold={0.5} // Adjust as needed
        ListFooterComponent={
          isLoadingMore ? <View className="p-6"><ActivityIndicator color="#f18412" size="large" /></View> : null
        }
        contentContainerStyle={{ paddingLeft: 24, paddingRight: 24, paddingBottom: 16, paddingTop: 16 }}
      />
    </>
  );
};

export default PromotionList;

const PromotionListItemWrapper = ({
  item,
  dataType,
  onPressItem,
  index,
}: {
  item: PromotionItemType;
  dataType: "new" | "expired";
  onPressItem?: (data: PromotionItemType) => void;
  index: number;
}) => (
  <View
    className="w-full mt-2 overflow-visible"
    style={{ marginTop: index !== 0 ? 8 : 0 }}
  >
    <PromotionListItem
      data={item}
      isExpired={dataType === "expired"}
      onPress={onPressItem && ((data) => onPressItem(data))}
    />
  </View>
);
