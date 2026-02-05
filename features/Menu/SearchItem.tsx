import {
  ProductItemType,
  ProductType,
  SelectedProductsQuantityType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import React from "react";
import { View, Image, Text, TouchableOpacity } from "react-native";

type SearchListItemProps = {
  item: ProductItemType;
  selectedItemsQuantity: number;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  ctnWidth?: number;
  onPress: (item: ProductItemType) => void;
};

type SearchListItemWrapperProps = {
  item: ProductItemType;
  selectedItemsQuantity: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  ctnWidth?: number;
  onPress?: (item: ProductItemType) => void;
};

const SearchListItem = ({
  item,
  selectedItemsQuantity,
  onAddItem,
  onRemoveItem,
  ctnWidth,
  onPress,
}: SearchListItemProps) => {
  const imageWidth = ctnWidth ? (ctnWidth - 8) / 2 : 0;

  return (
    <TouchableOpacity
      className="w-full flex-row justify-between items-center"
      onPress={() => onPress && onPress(item)}
      activeOpacity={0.8}
    >
      <View className="flex-row flex-1" >
        <View className="border border-[#FAFAFA] rounded-3xl">
          <Image
            source={{ uri: item.image_256 }}
            className="rounded-2xl"
            style={{
              width: 96,
              height: 96,
              //height: imageHeight,
              aspectRatio: 1,
            }}
          />
        </View>

        <View className="flex-row justify-between items-center " style={{flexShrink:1}}>
          <View>
            <Text className="ml-4 font-medium" >{item.name}</Text>
            <View className="flex-row justify-between items-center w-full">
              <Text className="ml-4 text-[#70707B] text-xs">
                {formatPrice(item.basePrice)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className="flex-row justify-between items-center h-5">
        {selectedItemsQuantity ? (
          <TouchableOpacity
            className="w-8 h-8 justify-center items-center -right-1"
            onPress={() => onRemoveItem(item)}
            activeOpacity={0.8}
          >
            <View className="w-5 h-5 flex items-center justify-center border border-[#F75F34] rounded-full">
              <Text className="text-[#F75F34] text-xs">
                {selectedItemsQuantity}
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => onPress && onPress(item)}
            className="w-8 h-8 -right-1 justify-center items-center"
          >
            <AntDesign name="pluscircleo" size={20} color="#F75F34" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const SearchListItemMemo = React.memo(SearchListItem);

export const SearchListItemWrapper = ({
  selectedItemsQuantity,
  ...restProps
}: SearchListItemWrapperProps) => {
  return (
    <SearchListItemMemo
      {...restProps}
      selectedItemsQuantity={selectedItemsQuantity[restProps.item.id]}
    />
  );
};

export default SearchListItem;
