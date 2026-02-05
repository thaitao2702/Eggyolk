import { ScrollView, View, Text, useWindowDimensions } from "react-native";
import MenuListItem, { MenuListItemWrapper } from "./MenuListItem";
import SearchListItem, { SearchListItemWrapper } from "./SearchItem";

import React from "react";
import {
  ProductItemType,
  ProductType,
  SelectedProductsQuantityType,
} from "@/interface";

type SearchProductListProps = {
  productList: ProductItemType[];
  selectedItems: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onPressItem?: (item: ProductItemType) => void;
};

const SearchProductList = ({
  productList,
  selectedItems,
  onAddItem,
  onRemoveItem,
  onPressItem,
}: SearchProductListProps) => {
  const windowWidth = useWindowDimensions().width;
  const [itemWidth, setItemWidth] = React.useState(0);

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View
        className="flex-row flex-wrap"
        onLayout={({ nativeEvent }) => {
          const { x, y, width, height } = nativeEvent.layout;
          setItemWidth((width - 12) / 2);
        }}
      >
        {productList.map((product, index) => {
          return (
            <View
              key={product.id}
              style={{
                width: "100%",
                marginBottom: 12,
              }}
            >
              <SearchListItemWrapper
                item={product}
                selectedItemsQuantity={selectedItems}
                onAddItem={onAddItem}
                onRemoveItem={onRemoveItem}
                ctnWidth={windowWidth - 32}
                onPress={onPressItem}
              />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

export default SearchProductList;
