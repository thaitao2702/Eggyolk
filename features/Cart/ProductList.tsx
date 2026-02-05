import {
  SelectedProductItemType,
  SelectedProductType,
  SelectedProductsType,
} from "@/interface";
import { View, Text, Touchable, TouchableOpacity } from "react-native";

import { router } from "expo-router";
import CartProductsListItem from "./ProductListItem";
import { formatPrice } from "@/utils";
import { useNavigation } from "@react-navigation/native";

type CartProductListPropsType = {
  products: SelectedProductItemType[];
  onChangeProductQuantity: (productIndex: number, quantity: number) => void;
  onEditProduct: (product: SelectedProductItemType, index: number) => void;
  onDeleteProduct?: (product: SelectedProductItemType, index: number) => void;
};

const CartProductsList = ({
  products,
  onChangeProductQuantity,
  onEditProduct,
  onDeleteProduct,
}: CartProductListPropsType) => {
  const navigation = useNavigation() as any;
  return (
    <View className="bg-white">
      <View className="px-6 py-4 flex-row justify-between ">
        <Text className="text-[#18181B] font-semibold text-base">
          Danh sách sản phẩm
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("(tabs)", { screen: "menu" })}
        >
          <Text className="text-[#F75F34] font-semibold">Thêm</Text>
        </TouchableOpacity>
      </View>
      <View className="px-6">
        <View className="border-b border-[#F4F4F5]">
          {products.map((product, idx) => {
            return (
              <CartProductsListItem
                product={product as SelectedProductItemType}
                onChangeProductQuantity={onChangeProductQuantity}
                onEditProduct={onEditProduct}
                key={idx}
                index={idx}
                isLastIndex={idx === products.length - 1}
                onDelete={onDeleteProduct}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default CartProductsList;
