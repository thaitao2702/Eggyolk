import { TextInput, View, Text, TouchableOpacity } from "react-native";
import cn from "classnames";
import { useState } from "react";
import { Calendar } from "../SVGIcons";

type MonthSelectorPropsType = {
  date: Date;
  onPress: () => void;
};

export const formatMonthSelectorDate = (date: Date) => {
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${month}/${year}`;
};

const MonthSelector = ({ date, onPress }: MonthSelectorPropsType) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex flex-row items-center bg-[#FAFAFA] h-[40px] border border-[#e4e4e4] rounded-xl px-2 flex-1"
    >
      <Calendar />
      <Text className="ml-1 text text-[#133E87]">{formatMonthSelectorDate(date)}</Text>
    </TouchableOpacity>
  );
};

export default MonthSelector;
