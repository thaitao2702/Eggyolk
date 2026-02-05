import { ChevronRight } from "@/components/SVGIcons";
import { PaymentOptions } from "@/constants/Payment";
import { PaymentMethodsType, PaymentType } from "@/interface";
import AntDesign from "@expo/vector-icons/AntDesign";
import { View, Text, Image, TouchableOpacity } from "react-native";

type PaymentSelectType = {
  selectedPaymentType?: PaymentMethodsType;
  onClick: () => void;
};

const Payment = ({ selectedPaymentType, onClick }: PaymentSelectType) => {
  const Icon = PaymentOptions[selectedPaymentType?.code as PaymentType]?.icon;
  return (
    <TouchableOpacity
      className="flex-row items-center"
      onPress={onClick}
      activeOpacity={0.8}
    >
      <View className="rounded-full w-8 h-8 bg-[#FFFBEB] flex items-center justify-center">
        <Icon />
      </View>
      <Text className="flex-1 pl-4 text-sm">
        {PaymentOptions[selectedPaymentType?.code as PaymentType]?.name}
      </Text>

      <ChevronRight />
    </TouchableOpacity>
  );
};

export default Payment;
