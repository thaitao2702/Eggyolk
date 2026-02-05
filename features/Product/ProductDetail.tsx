import IconButton from "@/components/IconButton";
import { formatPrice } from "@/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Button,
  TextInput,
  Platform,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  KeyboardAvoidingView,
  useWindowDimensions,
  Animated,
  StatusBar,
  ImageBackground,
} from "react-native";

import CheckBox from "expo-checkbox";

import AntDesign from "@expo/vector-icons/AntDesign";
import CustomButton from "@/components/CustomButton";
import {
  AlertType,
  AttributeOptionType,
  AttributeType,
  AttributeVariantType,
  ProductItemType,
  ProductType,
  SelectedAttributesType,
  SelectedProductItemType,
  SelectedProductType,
  SizeType,
  ToppingType,
} from "@/interface";
import { current } from "@reduxjs/toolkit";
import BackButton from "@/components/buttons/BackButton";
import { router } from "expo-router";
import { useAppSelector } from "@/hooks/useStore";
import {
  createAnimatedPropAdapter,
  interpolateColor,
  processColor,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Favorite } from "@/components/SVGIcons";
import { updateFavoriteProduct } from "./api";
import { useMutation } from "@tanstack/react-query";
import { useAlert } from "@/hooks/useAlert";
import ModalComponent from "@/components/Modal";
import NoteModal from "./components/NoteModal";
import RadioButton from "react-native-animated-radio-button";

type ProductDetailProps = {
  ctnStyle?: StyleProp<ViewStyle>;
  data: SelectedProductItemType;
  onAddProduct?: (params: {
    product: SelectedProductItemType;
    quantity: number;
  }) => void;
  onEditProduct?: (product: SelectedProductItemType, index: number) => void;
  productIndex?: number;
  onBack?: () => void;
};

const ProductDetail = ({
  ctnStyle,
  data,
  onAddProduct: onAddProductProp,
  onEditProduct: onEditProductProp,
  productIndex,
  onBack,
}: ProductDetailProps) => {
  const isEdit = !!onEditProductProp;
  const hasAttributes = data.attributes && data.attributes.length > 0;
  const isIOS = Platform.OS === "ios";
  const { showAlert } = useAlert();
  const { height, width: deviceWidth } = useWindowDimensions();
  const isLogined = useAppSelector((state) => state.app.isLogined);
  const isKeyboardVisible = useAppSelector(
    (state) => state.app.isKeyboardVisible
  );
  
  const [notedValue, setNotedValue] = useState<string>(data.note || "");

  const getInitSelectedAttributes = (product: SelectedProductItemType) => {
    return {};
    return (product.attributes || []).reduce(
      (prev, { id, data, variantType }) => {
        if (data[0]) prev[id] = { [data[0].id]: { ...data[0], variantType } };
        return prev;
      },
      {} as SelectedAttributesType
    );
  };

  const [selectedAttributes, setSelectedAttributes] =
    useState<SelectedAttributesType>(() => getInitSelectedAttributes(data));

  const initCurrentProduct = (product: SelectedProductItemType) => {
    // const _selectedAttributes = (product.attributes || {}).reduce(
    //   (prev, { id, data }) => {
    //     if (data[0]) prev[id] = { [data[0].id]: data[0] };
    //     return prev;
    //   },
    //   {} as SelectedAttributesType
    // );
    // setSelectedAttributes(_selectedAttributes);

    const _currentProduct: SelectedProductItemType = {
      ...product,
      selectedAttributes: getInitSelectedAttributes(product),
    };

    _currentProduct.totalPrice = getPriceFromProduct(_currentProduct);
    _currentProduct.listId = getProductListId(_currentProduct);
    return _currentProduct;
  };

  const getProductListId = (product: SelectedProductItemType) => {
    const productListId =
      Object.keys(product.selectedAttributes || {})
        .sort()
        .reduce(
          (prev, currentAttributeId) => {
            return [
              ...prev,
              Object.keys(
                product.selectedAttributes?.[+currentAttributeId] || {}
              )
                .sort()
                .reduce((prevKey, currAttributeOptionId) => {
                  return [...prevKey, currAttributeOptionId];
                }, [] as string[])
                .join("_"),
            ];
          },
          ["" + product.id] as string[]
        )
        .join("__") + (notedValue ? `__${notedValue}` : "");
    return productListId;
  };

  const getPriceFromProduct = (product: SelectedProductItemType) => {
    const _price = Object.values(product.selectedAttributes || {}).reduce(
      (prevPrice, currAttributeType) => {
        return (
          prevPrice +
          Object.values(currAttributeType || {}).reduce(
            (prevAttributePrice, currAttributeOption) => {
              return prevAttributePrice + currAttributeOption.extraPrice;
            },
            0
          )
        );
      },
      product.basePrice
    );
    return _price;
  };

  const [selectedCount, setSelectedCount] = useState<number>(
    data.quantity || 1
  );

  const [currentProduct, setCurrentProduct] = useState<SelectedProductItemType>(
    () => initCurrentProduct(data)
  );

  useEffect(() => {
    if (isEdit) {
      setCurrentProduct(data);
      setSelectedAttributes(data.selectedAttributes || {});
      setSelectedCount(data.quantity || 1);
      setTotalPrice(getPriceFromProduct(data));
    }
  }, [data]);

  const onPressPlus = () => {
    setSelectedCount((prev) => prev + 1);
  };

  const onPressMinus = () => {
    setSelectedCount((prev) => prev - 1);
  };

  const onAddProduct = () => {
    onAddProductProp &&
      onAddProductProp({
        product: {
          ...currentProduct,
          listId: getProductListId(currentProduct),
          note: notedValue,
        },
        quantity: selectedCount,
      });
  };

  const onEditProduct = () => {
    onEditProductProp &&
      onEditProductProp(
        {
          ...currentProduct,
          quantity: selectedCount,
          listId: getProductListId(currentProduct),
          note: notedValue,
        },
        productIndex != undefined ? productIndex : -1
      );
  };

  const [totalPrice, setTotalPrice] = useState(() =>
    getPriceFromProduct(currentProduct)
  );

  const onSelectAttribute = ({
    attribute,
    attributeOption,
    isSelected,
    variantType,
  }: {
    attribute: AttributeType;
    attributeOption: AttributeOptionType;
    isSelected: boolean;
    variantType: AttributeVariantType;
  }) => {
    setSelectedAttributes((prev) => {
      if (attribute.type === "radio")
        return {
          ...prev,
          [attribute.id]: {
            [attributeOption.id]: { ...attributeOption, variantType },
          },
        };

      if (isSelected) {
        return {
          ...prev,
          [attribute.id]: {
            ...prev[attribute.id],
            [attributeOption.id]: { ...attributeOption, variantType },
          },
        };
      } else {
        const { [attributeOption.id]: _, ...remainingOptions } =
          prev[attribute.id];
        return {
          ...prev,
          [attribute.id]: { ...remainingOptions },
        };
      }
    });
  };

  useEffect(() => {
    setCurrentProduct({
      ...currentProduct,
      selectedAttributes,
      totalPrice: getPriceFromProduct({
        ...currentProduct,
        selectedAttributes,
      }),
      listId: getProductListId({
        ...currentProduct,
        selectedAttributes,
      }),
    });
  }, [selectedAttributes]);

  useLayoutEffect(() => {
    const totalPrice = (currentProduct.totalPrice || 0) * selectedCount;
    setTotalPrice(totalPrice);
  }, [currentProduct, selectedCount]);

  const scrollY = useRef(new Animated.Value(0)).current;

  const opacityAnimated = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const bgColorAnimated = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: ["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 1)"],
    extrapolate: "clamp",
  });

  const iconColorAnimated = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: ["white", "black"],
    extrapolate: "clamp",
  });

  const scrollViewRef = useRef(null);
  useEffect(() => {
    if (isKeyboardVisible && scrollViewRef.current) {
      setTimeout(() => {
        (scrollViewRef.current as any).scrollTo({
          y: 10000,
          animated: true,
        });
      }, 200);
    }
  }, [isKeyboardVisible]);

  //const [imgHeight, setImgHeight] = useState(deviceWidth);

  // useLayoutEffect(() => {
  //   Image.getSize(data.image_1024, (width, height) => {
  //     setImgHeight((deviceWidth / width) * height);
  //   });
  // }, []);

  const [isPassedThreshold, setIsPassedThreshold] = useState(false);

  const imgHeight = (deviceWidth / 2048) * 2560;

  const { mutate: addToFavorite } = useMutation({
    mutationFn: updateFavoriteProduct,
    onSuccess: (response) => {
      console.log("response", response);
      if (response?.result?.status === "SUCCESS") {
      } else if (response?.result?.status === "ERROR") {
        showAlert({
          message: "Thêm sản phẩm yêu thích thất bại",
          type: AlertType.danger,
        });
        setIsFavorite((prev) => !prev);
      }
    },
    onError: (error) => {
      showAlert({
        message: "Thêm sản phẩm yêu thích thất bại",
        type: AlertType.danger,
      });
      setIsFavorite((prev) => !prev);
      console.log("error", error);
    },
  });

  const onPressFavorite = () => {
    setIsFavorite((prev) => !prev);
    addToFavorite({
      product_id: "" + data.id,
      is_favorite: isFavorite ? "1" : "0",
    });
  };

  const [isLoadingImageDone, setIsLoadingImageDone] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);

  const fillValue = useSharedValue(isFavorite ? 1 : 0);

  const animatedProps = useAnimatedProps(
    () => {
      const stroke = interpolateColor(
        fillValue.value,
        [0, 1],
        ["#333333", "#dc2626"]
      );
      const fill = interpolateColor(
        fillValue.value,
        [0, 1],
        ["transparent", "#dc2626"]
      );
      return {
        stroke,
        fill,
      };
    },
    [],
    createAnimatedPropAdapter(
      (props) => {
        if (Object.keys(props).includes("stroke")) {
          props.stroke = { type: 0, payload: processColor(props.stroke) };
        }
        if (Object.keys(props).includes("fill")) {
          props.fill = { type: 0, payload: processColor(props.fill) };
        }
      },
      ["stroke", "fill"]
    )
  );

  useLayoutEffect(() => {
    if (isFavorite === true) {
      fillValue.value = withTiming(1, { duration: 300 });
    } else fillValue.value = withTiming(0, { duration: 300 });
  }, [isFavorite]);

  const [isVisibleNoteModal, setIsvisibleNoteModal] = useState(false);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className={`flex-1 bg-white justify-between`}
      style={ctnStyle ? ctnStyle : {}}
    >
      <StatusBar
        backgroundColor="white"
        barStyle={isPassedThreshold ? "dark-content" : "light-content"}
      />
      <View className="bg-[#fafafa] flex-1 justify-between">
        {onBack && (
          <Animated.View
            className="absolute top-0 left-0 w-full z-10 "
            style={{ backgroundColor: bgColorAnimated }}
          >
            <View className="px-4 h-[64px] flex-row items-center">
              <BackButton
                onPress={() => {
                  onBack && onBack();
                }}
                iconStyle={{ tintColor: iconColorAnimated }}
              />
              <Animated.Text
                className="ml-4 text-[#3F3F46] text-base font-semibold"
                style={{ opacity: opacityAnimated }}
              >
                {currentProduct.name}
              </Animated.Text>
            </View>
          </Animated.View>
        )}
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          ref={scrollViewRef}
          scrollEventThrottle={32}
          onScroll={(e) => {
            const offsetY = e.nativeEvent.contentOffset.y;
            if (offsetY > 100) setIsPassedThreshold(true);
            else setIsPassedThreshold(false);
            scrollY.setValue(offsetY);
          }}
          contentContainerStyle={{
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity activeOpacity={1}>
            <ImageBackground
              source={{ uri: data.image_256 }}
              blurRadius={3}
              resizeMode="cover"
              style={{
                width: deviceWidth,
                height: imgHeight,
                position: "absolute",
                opacity: isLoadingImageDone ? 0 : 1,
              }}
              className="transition-all"
            />
            <Image
              source={{ uri: data.image_1024 }}
              style={{
                width: deviceWidth,
                height: imgHeight,
                opacity: isLoadingImageDone ? 1 : 0,
              }}
              className="transition-all"
              onLoadEnd={() => {
                setIsLoadingImageDone(true);
              }}
            />
            <View
              className="shadow-md rounded-t-3xl bg-white p-7 font-bold relative -top-4"
              //style={styles.shadow}
            >
              <View>
                <View className="flex-row justify-between items-center">
                  <View>
                    <Text className=" text-2xl text-[#18181B]">
                      {currentProduct.name}
                    </Text>
                    <View className="flex-row items-center">
                      <Text className="text-[#F75F34] text-sm">
                        {formatPrice(currentProduct.basePrice)}
                      </Text>
                      {/* <Text className="text-[#A0A0AB] ml-2 text-xs line-through">
                  {formatPrice(currentProduct.basePrice)}
                </Text> */}
                    </View>
                  </View>
                  {isLogined && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={onPressFavorite}
                      className="h-10 w-10 flex items-center justify-center -mr-4"
                    >
                      <Favorite animatedProps={animatedProps} />
                    </TouchableOpacity>
                  )}
                </View>
                {currentProduct.description ? (
                  <Text className="mt-2 text-[#A0A0AB] text-xs">
                    {currentProduct.description}
                  </Text>
                ) : undefined}
              </View>
            </View>

            {hasAttributes ? (
              <View className="-mt-4">
                {(data?.attributes || []).map((attribute) => {
                  return (
                    <View
                      className="mt-2 bg-white px-6 py-4"
                      key={attribute.id}
                    >
                      <Text className="text-sm text-[#18181B] font-semibold">
                        Chọn {attribute.name}
                      </Text>
                      <View>
                        {(attribute?.data || []).map(
                          (attributeOption, index) => {
                            const isSelected =
                              !!selectedAttributes[attribute.id]?.[attributeOption.id];
                            return (
                              <TouchableOpacity
                                onPress={() =>
                                  onSelectAttribute({
                                    variantType: attribute.variantType,
                                    attribute,
                                    attributeOption,
                                    isSelected:
                                      !isSelected,
                                  })
                                }
                                activeOpacity={1}
                                className="flex-row justify-between items-center border-b border-[#F4F4F5] h-[44px]"
                                style={{
                                  borderBottomWidth:
                                    index === attribute.data.length - 1 ? 0 : 1,
                                }}
                                key={attributeOption.id}
                              >
                                {attribute.type === "multi" && (
                                  <CheckBox
                                    value={isSelected
                                    }
                                    onValueChange={(e) => {
                                      onSelectAttribute({
                                        variantType: attribute.variantType,
                                        attribute,
                                        attributeOption,
                                        isSelected: e,
                                      });
                                    }}
                                    color="#F75F34"
                                  />
                                )}
                                {attribute.type === "radio" && (
                                  <RadioButton
                                    style={{
                                      borderRadius: 999,
                                      borderWidth: 1,
                                      borderColor: isSelected
                                        ? "#F75F34"
                                        : "#E4E4E7",
                                      width: 20,
                                      height: 20,
                                    }}
                                    innerBackgroundColor="#F75F34"
                                    innerContainerStyle={{
                                      height: 14,
                                      width: 14,
                                      borderRadius: 7,
                                    }}
                                    isActive={
                                      isSelected
                                    }
                                    onPress={(isActive: boolean) => {
                                      onSelectAttribute({
                                        variantType: attribute.variantType,
                                        attribute,
                                        attributeOption,
                                        isSelected: true,
                                      });
                                    }}
                                  />
                                )}
                                <View className="flex-1 flex-row justify-between pl-2">
                                  <Text className="#3F3F46">
                                    {attributeOption.name}
                                  </Text>
                                  {attributeOption.extraPrice ? (
                                    <Text className="#3F3F46">
                                      {formatPrice(attributeOption.extraPrice)}
                                    </Text>
                                  ) : undefined}
                                </View>
                              </TouchableOpacity>
                            );
                          }
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : undefined}

            <View
              className="mt-3 bg-white px-5 py-4"
              style={{ marginTop: hasAttributes ? 12 : 0 }}
            >
              <Text className="text-sm text-[#3F3F46] font-semibold ml-2">
                Ghi chú
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setIsvisibleNoteModal(true)}
              >
                <View className="text-xs mt-2 flex-1 font-pregular bg-[#FAFAFA] rounded-xl px-4 py-2.5 border border-[#f1f1f1] ">
                  <Text
                    className="text-xs"
                    style={{
                      color: notedValue ? "#3F3F46" : "#A0A0AB",
                    }}
                  >
                    {notedValue ? notedValue : "Ghi chú"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </ScrollView>
        <View className="w-full bg-white py-4 pb-6 px-6 border-t border-[#FAFAFA]">
          <View className="flex-row justify-between w-full items-center">
            <View className="flex-row items-center">
              <IconButton
                icon={
                  <AntDesign
                    name="minus"
                    size={24}
                    color={selectedCount === 1 ? "#E4E4E7" : "#F75F34"}
                  />
                }
                onPress={() => onPressMinus()}
                isDisabled={selectedCount === 1}
              />
              <Text className="w-10 text-center font-bold">
                {selectedCount}
              </Text>
              <IconButton
                icon={<AntDesign name="plus" size={24} color="#F75F34" />}
                onPress={() => onPressPlus()}
              />
            </View>
            {onAddProductProp ? (
              <CustomButton onPress={() => onAddProduct()}>
                <Text className="text-white">
                  Thêm {formatPrice(totalPrice)}
                </Text>
              </CustomButton>
            ) : undefined}
            {onEditProductProp ? (
              <CustomButton onPress={() => onEditProduct()}>
                <Text className="text-white">
                  Sửa -{formatPrice(totalPrice)}
                </Text>
              </CustomButton>
            ) : undefined}
          </View>
        </View>
      </View>
      {isVisibleNoteModal && (
        <NoteModal
          isVisible={isVisibleNoteModal}
          onClose={() => {
            setIsvisibleNoteModal(false);
          }}
          value={notedValue}
          onSubmit={(value) => {
            setNotedValue(value);
            setIsvisibleNoteModal(false);
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default ProductDetail;

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.01,
    shadowRadius: 10,
    elevation: 10,
  },
});
