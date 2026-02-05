import IconButton from "@/components/IconButton";
import ModalComponent from "@/components/Modal";
import Icons from "@/constants/Icons";
import {
  SelectedProductType,
  SelectedProductsType,
  ProductItemType,
  SelectedProductItemType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import { View, Text, Touchable, TouchableOpacity, Image } from "react-native";
import ProductDetail from "../Product/ProductDetail";
import { useState } from "react";
import Swipeable from "react-native-gesture-handler/Swipeable";

type CartProductListPropsType = {
  product: SelectedProductItemType;
  onChangeProductQuantity: (
    productIndex: number,
    quantity: number,
    product: SelectedProductItemType
  ) => void;
  onEditProduct?: (product: SelectedProductItemType, index: number) => void;
  index: number;
  isLastIndex?: boolean;
  onDelete?: (product: SelectedProductItemType, index: number) => void;
};

const CartProductsListItem = ({
  product,
  onChangeProductQuantity,
  onEditProduct,
  index,
  isLastIndex = false,
  onDelete,
}: CartProductListPropsType) => {
  const isEditable = product.attributes && product.attributes.length > 0;
  const isReward = product.isReward;
  const hasSelectedAttributes =
    product.selectedAttributes &&
    Object.values(product.selectedAttributes).length;
  const getAttributeName = (id: string) => {
    return product.attributes?.find((attr) => attr.id == +id)?.name;
  };
  return (
    <View className="-mx-6">
      <Swipeable
        renderRightActions={() =>
          onDelete && !isReward ? (
            <DeleteButton onPress={() => onDelete(product, index)} />
          ) : (
            <></>
          )
        }
        overshootRight={false}
        overshootLeft={false}
      >
        <View className="pt-3 flex-row justify-between bg-white px-6">
          <View className="">
            <View className="w-14 h-14 rounded-lg border border-[#fafafa]">
              <Image
                source={{ uri: product.image_256 }}
                className="w-14 h-14 "
                resizeMode="contain"
              />
            </View>
          </View>
          <View
            className="justify-start flex-1 pl-4 border-[#F4F4F5] pb-3"
            style={{ borderBottomWidth: isLastIndex ? 0 : 1 }}
          >
            <View className="flex-row justify-between">
              <Text
                className="text-[#3F3F46] font-semibold pr-2"
                style={{ flexShrink: 1 }}
              >
                {product.name}
              </Text>
              <Text className="text-[#3F3F46]">
                {isReward ? "Miễn phí" : formatPrice(product.totalPrice || 0)}
              </Text>
            </View>
            {hasSelectedAttributes
              ? Object.entries(product.selectedAttributes || {}).map(
                  ([attributeTypeId, attribute]) => (
                    <View key={attributeTypeId}>
                      <Text className="text-[#A0A0AB]">
                        {getAttributeName(attributeTypeId)}:{" "}
                        {attribute &&
                          Object.values(attribute).length > 0 &&
                          Object.values(attribute)
                            .map((attributeOption) => attributeOption.name)
                            .join(",")}
                      </Text>
                    </View>
                  )
                )
              : undefined}
            {product.note ? (
              <Text className="text-[#A0A0AB]">{product.note}</Text>
            ) : undefined}
            <View className="flex-row justify-between py-1 ">
              {onEditProduct && !isReward && (
                <TouchableOpacity onPress={() => onEditProduct(product, index)}>
                  <Text className="text-[#F75F34] font-semibold">
                    Chỉnh sửa
                  </Text>
                </TouchableOpacity>
              )}

              {isReward ? (
                <View className="flex-1 flex-row justify-between">
                  <View
                    className="h-[22px] border border-[#F75F34] rounded-[4px] px-[3px] justify-center"
                    style={{ alignSelf: "flex-start" }}
                  >
                    <Text className="text-[#F75F34] text-xs">Quà tặng</Text>
                  </View>
                  <Text className="px-2 text-center font-bold ">
                    {product.quantity}
                  </Text>
                </View>
              ) : null}
              <View className="flex-row items-center justify-end ">
                {!isReward && (
                  <>
                    <IconButton
                      size={26}
                      icon={
                        <AntDesign name="minus" size={12} color={"#F75F34"} />
                      }
                      onPress={() =>
                        onChangeProductQuantity(
                          index,
                          (product.quantity || 1) - 1,
                          product
                        )
                      }
                      style={{ borderRadius: 10, borderWidth: 1 }}
                    />
                    <Text className="px-2 text-center font-bold w-9">
                      {product.quantity}
                    </Text>
                    <IconButton
                      size={26}
                      icon={<AntDesign name="plus" size={12} color="#F75F34" />}
                      onPress={() =>
                        onChangeProductQuantity(
                          index,
                          (product.quantity || 0) + 1,
                          product
                        )
                      }
                      style={{ borderRadius: 10, borderWidth: 1 }}
                    />
                  </>
                )}
              </View>
            </View>
          </View>
        </View>
      </Swipeable>
    </View>
  );
};

export default CartProductsListItem;

type DeleteButtonProps = {
  onPress: () => void;
};

const DeleteButton = ({ onPress }: DeleteButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-[#F75F34] h-full w-[70px] items-center justify-center"
    >
      <Text className="text-white">Xóa </Text>
    </TouchableOpacity>
  );
};
