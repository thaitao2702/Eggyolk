import {
  ProductItemType,
  ProductListResponseType,
  ProductListType,
  SelectedProductType,
  SelectedProductsQuantityType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  TouchableOpacity,
  View,
  Image,
  Text,
  useWindowDimensions,
  Platform,
  RefreshControl,
} from "react-native";
import MenuListItem, { MenuListItemWrapper } from "./MenuListItem";
import React from "react";
import { Fire, Heart } from "@/components/SVGIcons";
import { Link } from "@react-navigation/native";

const MenuListItemMemo = React.memo(MenuListItem);

type MenuListProps = {
  currentProductList: ProductListType;
  selectedItemsQuantity: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onPress: (item: ProductItemType) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
};

const ViewThreshold = 200;

const SideMenuIcons: { [key: string]: React.FunctionComponent } = {
  ["Bán chạy"]: Heart,
  ["Đề xuất"]: Fire,
};

const HomeMenuList = ({
  currentProductList,
  selectedItemsQuantity,
  onAddItem,
  onRemoveItem,
  onPress,
  onRefresh,
  isRefreshing = false,
}: MenuListProps) => {
  const isIOS = Platform.OS === "ios";

  const [ctnWidth, setCtnWidth] = useState(0);

  //(ctnWidth - 2*gap)/2
  const productWidth = (ctnWidth - 24) / 2;

  return (
    <>
      {currentProductList.map(({ id, productList, categoryName }, index) => {
        const Icon = SideMenuIcons[categoryName];
        return (
          <View key={categoryName} collapsable={false}>
            <View className="flex flex-row items-center justify-between">
              <View className="flex flex-row items-center">
                {!!Icon && <Icon />}
                <Text className="text-lg font-bold pl-2">{categoryName}</Text>
              </View>
              <Link
                to={{
                  screen: "home-product-category",
                  params: { categoryId: id },
                }}
              >
                <Text className="text-[#F75F34] font-semibold">Xem thêm</Text>
              </Link>
            </View>
            <View
              className="flex-row flex-wrap"
              onLayout={(event) => {
                let { width } = event.nativeEvent.layout;
                setCtnWidth(width);
              }}
            >
              {ctnWidth ? (
                <ScrollView
                  className="flex-1 py-2"
                  showsHorizontalScrollIndicator={false}
                  horizontal
                  contentContainerStyle= {{paddingTop: 8, paddingBottom: 8}}
                >
                  {productList.map((item, index) => {
                    return (
                      <View style={{ width: productWidth, marginRight: 12 }} key={item.id}>
                        <MenuListItemWrapper
                          item={item}
                          selectedItemsQuantity={selectedItemsQuantity}
                          onAddItem={onAddItem}
                          onRemoveItem={onRemoveItem}
                          onPress={onPress}
                        />
                      </View>
                    );
                  })}
                </ScrollView>
              ) : null}
            </View>
          </View>
        );
      })}
      <View style={{ height: isIOS ? 125 : 140, width: "100%" }} />
    </>
  );
};

export default HomeMenuList;
