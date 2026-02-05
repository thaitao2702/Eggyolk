import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import { DebtDetailType } from "./types";
import { formatPrice } from "@/utils";
import PaymentItem from "./PaymentItem";

type SettleListProps = {
  data: DebtDetailType;
};

const SettleList = ({ data }: SettleListProps) => {
  const [isShow, setIsShow] = useState(false);
  const { total, paid, balance, settle, payment } = data || {};

  return (
    <>
      <View className="py-2 ">
        <View
          className="rounded-[10px]"
          style={{ backgroundColor: "#ffffffdb" }}
        >
          <TouchableOpacity
            className="h-[52px] flex-row justify-between items-center px-2.5"
            activeOpacity={0.8}
            onPress={() => setIsShow((prev) => !prev)}
          >
            <Text className="font-bold text-lg text-[#133E87] ">
              Thanh toán
            </Text>
            <View className="flex-row items-center">
              <View className="bg-[#E2E2E2] rounded-lg flex-row px-2 py-1 border border-[#CFCFCF]">
                <Text className="text-[#00000066]">Tổng: </Text>
                <Text>{formatPrice(paid)}</Text>
              </View>
              <View
                style={{
                  transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                  marginLeft: 6,
                }}
              >
                <ChevronRight width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>

          {isShow && (
            <View className="px-3">
              {(payment || []).map((item: any, index: number) => (
                <PaymentItem key={item.id} data={item} />
              ))}
            </View>
          )}
        </View>
      </View>
    </>
  );
};
export default SettleList;
