import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import { SettleDetailType, SettlePlanItemType } from "./types";
import { formatPrice } from "@/utils";
import DebtItem from "./DebtItem";
import { useNavigation } from "expo-router";
import SettleDetailItem from "./SettleDetailItem";

type SettleDetailListProps = {
  data: SettleDetailType;
};

const SettleDetailList = ({ data }: SettleDetailListProps) => {
  const [isShow, setIsShow] = useState(false);
  const { type, date, total, plan } = data || {};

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
            <Text className="font-bold text-lg text-[#133E87] ">Chi hộ</Text>
            <View className="flex-row items-center">
              <View className="bg-[#E2E2E2] rounded-lg flex-row px-2 py-1 border border-[#CFCFCF]">
                <Text className="text-[#00000066]">Tổng: </Text>
                <Text>{formatPrice(total)}</Text>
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
            <ScrollView className="p-2.5 " showsVerticalScrollIndicator={false}>
              {(plan || []).map((item: any, index: number) => (
                <SettleDetailItem key={item.id} data={item} />
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </>
  );
};
export default SettleDetailList;
