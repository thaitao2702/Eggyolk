import { TextInput, View, Text, TouchableOpacity } from "react-native";
import cn from "classnames";
import { useState } from "react";
import { Calendar } from "../SVGIcons";
import { formatDate } from "@/utils";

type DateRangeSelectorPropsType = {
  fromDate: Date;
  toDate: Date;
  onPress: () => void;
};

const DateRangeSelector = ({
  fromDate,
  toDate,
  onPress,
}: DateRangeSelectorPropsType) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex flex-row items-center justify-between bg-[#FAFAFA] h-[40px] border border-[#e4e4e4] rounded-xl px-2"
    >
      <Calendar />
      <Text className="ml-1 text-xs text-[#133E87]">
        {formatDate(fromDate)} - {formatDate(toDate)}
      </Text>
    </TouchableOpacity>
  );
};

export default DateRangeSelector;
