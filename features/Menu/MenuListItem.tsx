import {
  ProductItemType,
  ProductType,
  SelectedProductsQuantityType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import React from "react";
import { View, Image, Text, TouchableOpacity } from "react-native";

type MenuListItemProps = {
  item: ProductItemType;
  selectedItemsQuantity: number;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  ctnWidth?: number;
  onPress?: (item: ProductItemType) => void;
};

type MenuListItemWrapperProps = {
  item: ProductItemType;
  selectedItemsQuantity: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  ctnWidth?: number;
  onPress?: (item: ProductItemType) => void;
};

const MenuListItem = ({
  item,
  selectedItemsQuantity,
  onAddItem,
  onRemoveItem,
  ctnWidth,
  onPress,
}: MenuListItemProps) => {
  const imageWidth = ctnWidth ? (ctnWidth - 8) / 2 : 0;

  return (
    <TouchableOpacity
      className="w-full "
      onPress={() => onPress && onPress(item)}
      activeOpacity={0.8}
    >
      <View className="w-full border border-[#FAFAFA] rounded-3xl">
        <Image
          source={{ uri: item.image_256 }}
          className="rounded-2xl"
          style={{
            width: "100%",
            //height: imageHeight,
            aspectRatio: 1,
          }}
        />
      </View>
      <View className="flex-row justify-between">
        <View>
          <Text className="ml-2 font-medium">{item.name}</Text>
          <View className="flex-row justify-between items-center w-full">
            <Text className="ml-2 text-[#70707B] text-xs">
              {formatPrice(item.basePrice)}
            </Text>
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
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const MenuListItemMemo = React.memo(MenuListItem);

export const MenuListItemWrapper = ({
  selectedItemsQuantity,
  ...restProps
}: MenuListItemWrapperProps) => {
  return (
    <MenuListItemMemo
      {...restProps}
      selectedItemsQuantity={selectedItemsQuantity[restProps.item.id]}
    />
  );
};

export default MenuListItem;
