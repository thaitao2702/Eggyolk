import ModalComponent, { ModalPropsType } from "@/components/Modal";
import CartProductsListItem from "@/features/Cart/ProductListItem";
import { Dimensions, ScrollView, TouchableOpacity, View } from "react-native";
import { SameSelectedProducts } from "../type";
import MainButton from "@/components/buttons/MainButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectedProductItemType } from "@/interface";
import EditProductModal from "./EditProductModal";
import { useState } from "react";

type ProductAmountAdjustModalProps = Omit<ModalPropsType, "children"> & {
  sameSelectedItems: SameSelectedProducts;
  onChangeSameProductQuantity: any;
  onSubmit: () => void;
  onEditProduct: (product: SelectedProductItemType, index: number) => void;
};

const ProductAmountAdjustModal = ({
  sameSelectedItems,
  onChangeSameProductQuantity,
  onSubmit,
  onEditProduct,
  ...modalProps
}: ProductAmountAdjustModalProps) => {
  const { height: heightOfDeviceScreen } = Dimensions.get("window");

  const [isVisibleEditProductModal, setIsVisibleEditProductModal] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState<SameSelectedProducts[number]>();

  const modalTitle = sameSelectedItems[0]?.data?.name;

  return (
    <>
      <ModalComponent
        styles={{
          modalContent: { height: "auto",  maxHeight: "80%"},
          titleContainer: {
            justifyContent: "center",
            borderBottomWidth: 1,
            borderColor: "#F4F4F5",
          },
          title: { color: "#18181B" },
        }}
        title={modalTitle}
        {...modalProps}
      >
        <SafeAreaView className="flex-1">
          <View className="flex-1">
            <ScrollView
              className="px-6"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <TouchableOpacity onPress={() => {}} activeOpacity={1}>
                {sameSelectedItems.map(({ data, index }) => (
                  <CartProductsListItem
                    product={data}
                    onChangeProductQuantity={onChangeSameProductQuantity}
                    key={index}
                    index={index}
                    onEditProduct={() => {
                      setIsVisibleEditProductModal(true);
                      setSelectedProduct({ data, index });
                    }}
                  />
                ))}
              </TouchableOpacity>
            </ScrollView>
          </View>
          <View className="px-6 py-4">
            <MainButton title="Thêm sản phẩm khác" onPress={onSubmit} />
          </View>
        </SafeAreaView>
      </ModalComponent>
      <EditProductModal
        isVisible={isVisibleEditProductModal}
        onClose={() => setIsVisibleEditProductModal(false)}
        productIndex={selectedProduct?.index as number}
        onEditProduct={(product, index) => {
          onEditProduct(product, index);
          setIsVisibleEditProductModal(false);
        }}
        selectedProduct={selectedProduct?.data as SelectedProductItemType}
      />
    </>
  );
};

export default ProductAmountAdjustModal;
