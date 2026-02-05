import { ChevronRight } from "@/components/SVGIcons";
import { useState } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { HeightProvider } from "@/components/HeightContextProvider";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import { AsyncDropdownSelectionField } from "@/components/lechan/AsyncDropdownSelection";
import {
  getContainerTypeApi,
  getRouteApi,
  getShippingLineApi,
} from "@/providers/SelectionContext";
import FormTextInput from "@/components/form/Input";
import TimeSelector from "@/components/lechan/TimeSelector";
import { DebtPayment } from "./types";
import { formatPrice } from "@/utils";

type PaymentItemProps = {
  data: DebtPayment;
  onPress?: () => void;
};

const PaymentItem = ({ data }: PaymentItemProps) => {
  const { paid, account, note, createDate, writeDate } = data;
  const [isShowDetail, setIsShowDetail] = useState(false);

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text className="text-base text-[#133E87] ">{formatPrice(paid)}</Text>
          <View className="flex-row items-center">
            <View
              style={{
                transform: [{ rotate: isShowDetail ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight width={20} height={20} />
            </View>
          </View>
        </TouchableOpacity>
        {isShowDetail && (
          <View>
            <HeightProvider>
              <View className="flex-row">
                <View className="px-3.5 py-2 ">
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Stk thanh toán
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Ghi chú
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Ngày tạo
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Ngày chỉnh sửa
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue>
                    <Text className="font-bold">{account}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{note}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{createDate}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{writeDate}</Text>
                  </FieldValue>
                </View>
              </View>
            </HeightProvider>
          </View>
        )}
      </View>
    </View>
  );
};

export default PaymentItem;
