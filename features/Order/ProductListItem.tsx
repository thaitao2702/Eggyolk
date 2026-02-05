import IconButton from "@/components/IconButton";
import ModalComponent from "@/components/Modal";
import Icons from "@/constants/Icons";
import {
  OrderDetailProductType,
  OrderDetailType,
  SelectedProductType,
  SelectedProductsType,
} from "@/interface";
import { formatPrice } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import { View, Text, Touchable, TouchableOpacity, Image } from "react-native";
import ProductDetail from "../Product/ProductDetail";
import { useState } from "react";

type ProductListItemPropsType = {
  product: OrderDetailProductType;
};

const ProductsListItem = ({ product }: ProductListItemPropsType) => {
  return (
    <View className="pt-3 flex-row bg-white">
      <View className="">
        <View className="w-14 h-14 rounded-lg border border-[#fafafa]">
          <Image
            source={{ uri: product.image }}
            className="w-14 h-14 "
            resizeMode="contain"
          />
        </View>
      </View>
      <View className="justify-start flex-1 pl-4 pb-3">
        <View className="flex-row pr-2 flex-wrap">
          <Text className="text-[#18181B] font-semibold">
            {product.name} x {product.quantity}
          </Text>
        </View>
        {!product?.isReward &&
          product.attribute &&
          product.attribute.length > 0 &&
          product.attribute.map(({ values, name }) => (
            <View key={name + values.join(",")}>
              <Text className="text-[#70707B] text-sm">
                {values.join(", ")}
              </Text>
            </View>
          ))}
        {product.note ? (
          <Text className="text-[#70707B] text-sm">{product.note}</Text>
        ) : undefined}
        {product?.isReward && (
          <View
            className="border border-[#F75F34] px-[6px] rounded-[4px] mt-1"
            style={{ alignSelf: "flex-start" }}
          >
            <Text className="text-[#F75F34] text-xs">Quà tặng</Text>
          </View>
        )}
      </View>
      <View className="flex-row justify-between py-1">
        <Text className="text-[#18181B] text-sm">
          {product?.isReward ? "Miễn phí" : formatPrice(product.price || 0)}
        </Text>
      </View>
    </View>
  );
};

export default ProductsListItem;
