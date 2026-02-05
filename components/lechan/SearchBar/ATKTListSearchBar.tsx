import { TextInput, View } from "react-native";
import cn from "classnames";
import { useState } from "react";
import DateRangeSelector from "./DateRangeSelector";
import MainButton from "@/components/buttons/MainButton";
import { SearchBase } from "@/components/SVGIcons";
import MonthSelector from "./MonthSelector";

type ATKTListSearchBarPropsType = {
  onOpenDatePicker: () => void;
  onSearch: () => void;
  date: Date;
};

const ATKTListSearchBar = ({
  onOpenDatePicker,
  onSearch,
  date,
}: ATKTListSearchBarPropsType) => {
  return (
    <View className="flex-row px-4">
      <MonthSelector date={date} onPress={onOpenDatePicker} />
      <MainButton
        rippleColor="white"
        onPress={onSearch}
        style={{
          backgroundColor: "white",
          width: 40,
          height: 40,
          marginLeft: 6,
        }}
      >
        <SearchBase fill="#133E87" />
      </MainButton>
    </View>
  );
};

export default ATKTListSearchBar;
