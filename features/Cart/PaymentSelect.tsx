import { PaymentOptions } from "@/constants/Payment";
import { useAppSelector } from "@/hooks/useStore";
import { PaymentMethodsType, PaymentOption, PaymentType } from "@/interface";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useState } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import RadioButton from "react-native-animated-radio-button";
import { SafeAreaProvider } from "react-native-safe-area-context";

type PaymentSelectProps = {
  onPress: (paymentOption: PaymentMethodsType) => void;
  selectedPaymentType?: PaymentMethodsType;
};

const PaymentSelect = ({
  onPress,
  selectedPaymentType: selectedPaymentTypeProp,
}: PaymentSelectProps) => {
  const [selectedPaymentType, setSelectedPaymentType] = useState<
    PaymentMethodsType | undefined
  >(selectedPaymentTypeProp);
  const paymentMethods = useAppSelector((state) => state.app.paymentMethods);
  const availablePaymentMethods = (paymentMethods || []).map(
    (paymentMethod) => ({
      ...paymentMethod,
      icon: PaymentOptions[paymentMethod.code as PaymentType]?.icon,
    })
  );

  return (
    <SafeAreaProvider>
      <View className="px-6 mt-3 pb-4">
        <Text className="py-3">
          Vui lòng chọn phương thức thanh toán cho phù hợp với đơn hàng của bạn
        </Text>
        <View>
          {availablePaymentMethods.map((paymentOption) => {
            const Icon = paymentOption.icon;
            const isSelected = selectedPaymentType?.id === paymentOption.id;
            return (
              <TouchableOpacity
                className="flex-row items-center py-4 px-6 rounded-2xl border border-[#F4F4F5] mb-2"
                onPress={() => {
                  setSelectedPaymentType(paymentOption)
                  const { icon, ...restPaymentOptionsProp } = paymentOption;
                  onPress({ ...restPaymentOptionsProp });
                }}
                style={{
                  borderColor: isSelected ? "#F75F34" : "#F4F4F5",
                }}
                activeOpacity={0.8}
                key={paymentOption.id}
              >
                <View className="rounded-full w-8 h-8 bg-[#FFFBEB] flex items-center justify-center">
                  <Icon />
                </View>
                <Text className="flex-1 pl-4 text-sm">
                  {paymentOption.name}
                </Text>

                <RadioButton
                  style={{
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: isSelected ? "#F75F34" : "#E4E4E7",
                    width: 20,
                    height: 20,
                  }}
                  innerBackgroundColor="#F75F34"
                  innerContainerStyle={{
                    height: 14,
                    width: 14,
                    borderRadius: 7,
                  }}
                  isActive={isSelected}
                  onPress={(isActive: boolean) => {
                    setSelectedPaymentType(paymentOption)
                    const { icon, ...restPaymentOptionsProp } = paymentOption;
                    onPress({ ...restPaymentOptionsProp });
                  }}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaProvider>
  );
};

export default PaymentSelect;
