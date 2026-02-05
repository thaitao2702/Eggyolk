import { Text, TouchableOpacity, View } from "react-native";
import { genderData } from "@/mock";
import { useState } from "react";
import { GenderType, PaymentMethodsType, PaymentType } from "@/interface";
import RadioButton from "react-native-animated-radio-button";
import { GenderOptions } from "@/constants/Gender";
import PaymentSelect from "./PaymentSelect";
import ModalComponent, { ModalPropsType } from "@/components/Modal";

type PaymentSelectModalPropsType = {
  selectedPaymentType: PaymentMethodsType;
  onSubmit: (selectedPaymentType: PaymentMethodsType | undefined) => void;
} & Omit<ModalPropsType, "children">;

const PaymentSelectModal = ({
  isVisible,
  onClose,
  onSubmit,
  selectedPaymentType: selectedPaymentTypeProp,
  ...restProps
}: PaymentSelectModalPropsType) => {
  const [selectedPaymentType, setSelectedPaymentType] = useState<
    PaymentMethodsType | undefined
  >(selectedPaymentTypeProp);
  return (
    <ModalComponent
      showCloseBtn={false}
      title="Giới tính"
      isVisible={isVisible}
      onClose={() => {
        onClose && onClose();
        onSubmit && onSubmit(selectedPaymentType);
      }}
      {...restProps}
    >
      <PaymentSelect
        onPress={(paymentType: PaymentMethodsType) => {
          setSelectedPaymentType(paymentType);
        }}
        selectedPaymentType={selectedPaymentType}
      />
    </ModalComponent>
  );
};

export default PaymentSelectModal;
