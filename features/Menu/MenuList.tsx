import {
  ProductItemType,
  ProductListResponseType,
  ProductListType,
  SelectedProductType,
  SelectedProductsQuantityType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import { router } from "expo-router";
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
import { createIconSetFromFontello } from "@expo/vector-icons";

const MenuListItemMemo = React.memo(MenuListItem);

type MenuListProps = {
  currentProductList: ProductListType;
  selectedItemsQuantity: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onSectionScrollToView?: (sectionIndex: number) => void;
  scrollToIndex?: { index: number };
  onPress: (item: ProductItemType) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
};

const ViewThreshold = 200;

const MenuList = ({
  currentProductList,
  selectedItemsQuantity,
  onAddItem,
  onRemoveItem,
  onSectionScrollToView,
  scrollToIndex,
  onPress,
  onRefresh,
  isRefreshing = false,
}: MenuListProps) => {
  const { width } = useWindowDimensions();
  const isIOS = Platform.OS === "ios";
  const windowHeight = useWindowDimensions().height;
  const scrollViewRef = useRef(null);
  const section1Ref = useRef(null);
  const section2Ref = useRef(null);
  const section3Ref = useRef(null);
  const section4Ref = useRef(null);
  const section5Ref = useRef(null);
  const section6Ref = useRef(null);
  const section7Ref = useRef(null);
  const section8Ref = useRef(null);
  const section9Ref = useRef(null);
  const section10Ref = useRef(null);
  const section11Ref = useRef(null);
  const refArr = [
    section1Ref,
    section2Ref,
    section3Ref,
    section4Ref,
    section5Ref,
    section6Ref,
    section7Ref,
    section8Ref,
    section9Ref,
    section10Ref,
    section11Ref,
  ];

  const currentSectionRef = useRef(0);

  const isScrolllingRef = useRef(false);

  const [scrollViewToTop, setScrollViewToTop] = useState(0);

  useEffect(() => {
    updateScrollViewToTop();
  }, []);

  useEffect(() => {
    const index = scrollToIndex?.index;
    if (scrollToIndex != undefined && refArr?.[index].current) {
      isScrolllingRef.current = true;
      let prevItemHeight = 0;
      for (let i = 0; i < index; i++) {
        refArr[i].current.measure((x, y, width, height, pageX, pageY) => {
          prevItemHeight += height;
        });
      }
      refArr[index].current.measure((x, y, width, height, pageX, pageY) => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollTo({
            y: prevItemHeight,
            animated: true,
          });

          isScrolllingRef.current = false;
        }
      });
    }
  }, [scrollToIndex]);

  const updateScrollViewToTop = () => {
    if (scrollViewRef?.current) {
      (scrollViewRef?.current as any).measure(
        (x, y, width, height, pageX, pageY) => {
          setScrollViewToTop(pageY);
        }
      );
    }
  };

  const [itemWidth] = useState(() => (width - 32 - 12) / 2);

  return (
    <ScrollView
      className="flex-1 py-2 px-4"
      showsVerticalScrollIndicator={false}
      ref={scrollViewRef}
      refreshControl={
        onRefresh && (
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        )
      }
      onScroll={(event: any) => {
        if (isScrolllingRef.current === true) return;
        let shouldBreak = false;
        for (let i = 0; i < refArr.length; i++) {
          if (refArr[i].current) {
            (refArr[i].current as any).measure(
              (x, y, width, height, pageX, pageY) => {
                if (shouldBreak) return;
                const upperBounce =
                  pageY - scrollViewToTop < 0 ? 0 : pageY - scrollViewToTop;
                const lowerBounce =
                  pageY + height - scrollViewToTop > windowHeight
                    ? windowHeight
                    : pageY + height - scrollViewToTop;
                const heightInView = lowerBounce - upperBounce;
                if (scrollViewToTop && heightInView > ViewThreshold) {
                  shouldBreak = true;
                  if (
                    currentSectionRef.current != undefined &&
                    currentSectionRef.current !== i
                  ) {
                    currentSectionRef.current = i;
                    onSectionScrollToView && onSectionScrollToView(i);
                  }
                }
              }
            );
          }
          if (shouldBreak) break;
        }
      }}
      scrollEventThrottle={50}
    >
      {currentProductList.map(({ id, productList, categoryName }, index) => {
        return (
          <View key={categoryName} ref={refArr[index]} collapsable={false}>
            <View>
              <Text className="text-lg font-bold">{categoryName}</Text>
            </View>
            <View className="flex-row flex-wrap">
              {productList.map((item, index) => {
                return (
                  <View
                    style={{
                      width: itemWidth,
                      marginRight: index % 2 === 0 ? 12 : 0,
                      marginBottom: 12,
                    }}
                    key={item.id}
                  >
                    <MenuListItemWrapper
                      key={item.id}
                      item={item}
                      selectedItemsQuantity={selectedItemsQuantity}
                      onAddItem={onAddItem}
                      onRemoveItem={onRemoveItem}
                      onPress={onPress}
                    />
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
      <View style={{ height: isIOS ? 100 : 100, width: "100%" }} />
    </ScrollView>
  );
};

export default MenuList;
