import ModalComponent, { ModalPropsType } from "@/components/Modal";
import { View } from "react-native";
import ProductDetail from "../ProductDetail";
import { SelectedProductItemType } from "@/interface";
import { SameSelectedProducts } from "../type";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect } from "react";

type ProductAmountAdjustModalProps = Omit<ModalPropsType, "children"> & {
  productIndex: number;
  onEditProduct: (product: SelectedProductItemType, index: number) => void;
  selectedProduct: SelectedProductItemType;
};

const EditProductModal = ({
  productIndex,
  onEditProduct,
  selectedProduct,
  ...modalProps
}: ProductAmountAdjustModalProps) => {
  return (
    <ModalComponent {...modalProps} showCloseBtn={false}>
      <SafeAreaView className="flex-1">
        <View className="flex items-center bg-red justify-center h-full">
          <ProductDetail
            ctnStyle={{
              borderTopRightRadius: 18,
              borderTopLeftRadius: 18,
            }}
            productIndex={productIndex}
            onEditProduct={onEditProduct}
            data={selectedProduct as SelectedProductItemType}
            onBack={() => {
              modalProps.onClose && modalProps.onClose();
            }}
          />
        </View>
      </SafeAreaView>
    </ModalComponent>
  );
};

export default EditProductModal;
