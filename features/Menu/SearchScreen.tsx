import SearchInput from "@/components/SearchInput";
import BackButton from "@/components/buttons/BackButton";
import MainButton from "@/components/buttons/MainButton";
import Icons from "@/constants/Icons";
import {
  ProductItemType,
  ProductListResponseType,
  ProductListType,
  ProductType,
  SelectedProductsQuantityType,
} from "@/interface";
import { debounce } from "@/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  View,
  Image,
  Text,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
} from "react-native";
import MenuList from "./MenuList";
import SearchProductList from "./SearchProductList";
import { Platform } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

type SearchScreenProps = {
  onClose: () => void;
  productList: ProductListType;

  selectedItems: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onPressItem?: (item: ProductItemType) => void;
};

const SearchScreen = ({
  onClose,
  productList,
  selectedItems,
  onAddItem,
  onRemoveItem,
  onPressItem,
}: SearchScreenProps) => {
  const windowHeight = useWindowDimensions().height;
  const isIOS = Platform.OS === "ios";

  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [searchValue, setSearchValue] = useState("");

  const onChangeSearchValue = useCallback(
    debounce((newValue) => {
      setSearchValue(newValue);
    }, 300),
    []
  );

  const getFilteredProductList = (query: string) => {
    return productList.reduce((acc, productCategory) => {
      return [
        ...acc,
        ...productCategory.productList.filter((product) =>
          product.name.toLowerCase().includes(query.toLowerCase())
        ),
      ];
    }, [] as ProductItemType[]);
  };

  const filteredProductList = searchValue
    ? getFilteredProductList(searchValue)
    : [];

  const fadeIn = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const fadeOut = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    fadeIn();
    setTimeout(() => {
      inputRef.current?.focus && inputRef.current?.focus();
    }, 500);
  }, []);

  return (
    <Animated.View
      className="absolute w-full left-0 z-10 bg-white"
      style={[{ opacity: fadeAnim, height: windowHeight }]}
    >
      <View className="flex-row items-center w-full px-6 py-2.5 pt-[48px]">
        <BackButton
          onPress={() => {
            setSearchValue("");
            setTimeout(() => onClose(), 500);
            fadeOut();
          }}
        />
        <SearchInput
          styles={{ container: { height: 44, flex: 1, marginLeft: 16 } }}
          onClear={() => {}}
          inputRef={inputRef}
          onChange={onChangeSearchValue}
          showClearIcon={true}
        />
      </View>
      <ScrollView
        className="px-6 flex-1 pb-4 bg-red-400"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flex: 1 }}
      >
        {filteredProductList.length > 0 ? (
          <>
            <Text className="text-[#18181B] py-2">
              Kết quả tìm kiếm {`(${filteredProductList.length})`}
            </Text>
            <SearchProductList
              productList={filteredProductList}
              selectedItems={selectedItems}
              onAddItem={onAddItem}
              onRemoveItem={onRemoveItem}
              onPressItem={onPressItem}
            />
          </>
        ) : (
          searchValue && (
            <View className="flex-1 items-center justify-center">
              <View className="w-[112px] h-[112px] justify-center items-center bg-[#FAFAFA] rounded-full">
                <Image
                  className="w-20 h-20"
                  resizeMode="contain"
                  source={require("@/assets/images/no-data.png")}
                />
              </View>
              <Text className="text-[#18181B] font-semibold text-lg mt-6">
                Không có sản phẩm phù hợp
              </Text>
              <Text className="text-[#A0A0AB] text-center mt-2">
                Chúng tôi không tìm thấy bất kỳ mục nào phù hợp với tìm kiếm của
                bạn
              </Text>
            </View>
          )
        )}
        <View style={{ height: isIOS ? 100 : 70, width: "100%" }} />
      </ScrollView>
    </Animated.View>
  );
};

export default SearchScreen;
