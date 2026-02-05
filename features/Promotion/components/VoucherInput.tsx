import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  View,
  Text,
  TextInput,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
} from "react-native";
import { PromotionItemType } from "../types";
import PointListItem from "./PointListItem";
import { useEffect, useState } from "react";
import { AntDesign } from "@expo/vector-icons";

type VoucherInputProps = {
  shouldFocus?: boolean;
  onClear?: () => void;
  initialQuery?: string;
  onChange?: (query: string) => void;
  styles?: {
    container?: StyleProp<ViewStyle>;
  };
  inputRef?: React.RefObject<TextInput>;
  showClearIcon?: boolean;
  showSearchIcon?: boolean;
  placeholder?: string;
  onApply?: (voucherCode: string) => void;
};

const VoucherInput = ({
  showSearchIcon = true,
  shouldFocus = false,
  initialQuery,
  onChange,
  onApply,
  onClear,
  styles,
  inputRef,
  placeholder = "Nhập mã khuyến mại, quà tặng",
}: VoucherInputProps) => {
  const [prevAppliedCode, setPrevAppliedCode] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [isApplied, setIsApplied] = useState(false);
  const [showApplyButton, setShowApplyButton] = useState(false);
  const showClearIcon = inputValue.length > 0 && isApplied;

  useEffect(() => {
    if (prevAppliedCode !== inputValue && inputValue.length > 0) {
      setShowApplyButton(true);
    }
  }, [prevAppliedCode, inputValue]);
  return (
    <View
      className="flex flex-row items-center justify-center space-x-4 w-full h-12 px-4 bg-[#FAFAFA]  border border-[#E4E4E7] rounded-xl shadow-md"
      style={styles?.container}
    >
      <TextInput
        ref={inputRef}
        className="text-base mt-0.5 text-[#3F3F46] flex-1 font-pregular"
        value={inputValue}
        placeholder={placeholder}
        placeholderTextColor="#A0A0AB"
        onChangeText={(e) => {
          setInputValue(e);
          onChange && onChange(e);
        }}
      />
      {showApplyButton && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            setIsApplied(true);
            setShowApplyButton(false);
            setPrevAppliedCode(inputValue);
            onApply && onApply(inputValue);
          }}
          className="h-full items-center justify-center px-2"
        >
          <Text className="text-xs text-[#F75F34]">Áp dụng</Text>
        </TouchableOpacity>
      )}

      {showClearIcon && (
        <TouchableOpacity
          onPress={() => {
            onChange && onChange("");
            setInputValue("");
            setPrevAppliedCode("");
            setIsApplied(false);
            onClear && onClear();
          }}
          activeOpacity={0.8}
        >
          <AntDesign name="closecircle" size={20} color="#E4E4E7" />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default VoucherInput;
