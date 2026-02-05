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
import { DebtSettle } from "./types";
import { formatPrice } from "@/utils";

type DebtItemProps = {
  data: DebtSettle;
  onPress?: () => void;
};

const DebtItem = ({ data, onPress }: DebtItemProps) => {
  const { name, date, paymentDeadline, total, tax, totalTax, note, status } =
    data;
  const [isShowDetail, setIsShowDetail] = useState(false);

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5 w-full"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text
            className="text-base text-[#133E87] flex-1"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {name}
          </Text>
          <View className="flex-row items-center ">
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
                    Ngày tạo
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Thời hạn thanh toán
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Tổng
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Thuế
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Sau thuế
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Ghi chú
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue>
                    <Text className="font-bold">{date}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{paymentDeadline}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{formatPrice(total)}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{formatPrice(tax)}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{formatPrice(totalTax)}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{note}</Text>
                  </FieldValue>
                </View>
              </View>
            </HeightProvider>
            <View className="flex-row justify-between pb-2 px-2">
              <View
                style={{
                  backgroundColor:
                    status === "Chưa thanh toán" ? "#E89F02" : "#40813F",
                  height: 32,
                  marginRight: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 16,
                }}
              >
                <Text className="text-white">{status}</Text>
              </View>
              <TouchableOpacity
                onPress={() => onPress?.()}
                style={{
                  backgroundColor: "#133E87",
                  height: 32,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  width: 86,
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white">Chi tiết</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default DebtItem;
