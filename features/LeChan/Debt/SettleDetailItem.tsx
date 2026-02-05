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
import { DebtSettle, SettlePlanItemType } from "./types";
import { formatPrice } from "@/utils";

type DebtItemProps = {
  data: SettlePlanItemType;
  onPress?: () => void;
};

const SettleDetailItem = ({ data, onPress }: DebtItemProps) => {
  const {
    name,
    date,
    total,
    status,
    type,
    number,
    cost,
    containerCode,
    containerType,
  } = data;
  const [isShowDetail, setIsShowDetail] = useState(false);

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text className="text-base text-[#133E87] ">{name}</Text>
          <View className="flex-row items-center">
            <View
              style={{
                backgroundColor:
                  status === "Chưa xuất hóa đơn" ? "#E89F02" : "#40813F",
                height: 32,
                marginRight: 4,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 8,
              }}
            >
              <Text className="text-white">{status}</Text>
            </View>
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
                    Loại
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Ngày hóa đơn
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Số hóa đơn
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Loại chi phí
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Loại cont
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Số cont
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Thu khách hàng
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue>
                    <Text className="font-bold">{type}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{date}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{number}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{cost}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{containerType}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{containerCode}</Text>
                  </FieldValue>
                  <FieldValue>
                    <Text className="font-bold">{formatPrice(total)}</Text>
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

export default SettleDetailItem;
