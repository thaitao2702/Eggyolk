import { TextInput, View } from "react-native";
import cn from "classnames";
import { useState } from "react";
import DateRangeSelector from "./DateRangeSelector";
import MainButton from "@/components/buttons/MainButton";
import { SearchBase } from "@/components/SVGIcons";

type SearchBarPropsType = {
  onOpenDatePicker?: () => void;
  onSearch: () => void;
  onSearchInputChange: (val: string) => void;
  fromDate?: Date;
  toDate?: Date;
};

const SearchBar = ({
  onOpenDatePicker,
  onSearch,
  onSearchInputChange,
  fromDate,
  toDate,
}: SearchBarPropsType) => {
  const [showClearBtn, setShowClearBtn] = useState(false);
  const [textInputValue, setTextInputValue] = useState("");
  return (
    <View className="flex-row px-4">
      {onOpenDatePicker && (
        <DateRangeSelector
          fromDate={fromDate}
          toDate={toDate}
          onPress={onOpenDatePicker}
        />
      )}
      <TextInput
        className={cn({
          "text-xs text-[#133E87] bg-[#FAFAFA] h-[40px] flex items-center justify-center border border-[#e4e4e4] rounded-xl px-4 flex-1 ml-1":
            true,
          ["pr-[52px]"]: showClearBtn,
        })}
        value={textInputValue}
        onBlur={(e) => {
          onSearchInputChange(textInputValue);
        }}
        placeholderTextColor="#A0A0AB"
        onChangeText={(val) => {
          setTextInputValue(val);
        }}
        style={{
          borderWidth: 1,
        }}
        placeholder="Tìm kiếm ..."
      />
      <MainButton
        rippleColor="white"
        onPress={onSearch}
        style={{
          backgroundColor: "white",
          width: 40,
          height: 40,
          marginLeft: 4,
        }}
      >
        <SearchBase fill="#133E87" />
      </MainButton>
    </View>
  );
};

export default SearchBar;
