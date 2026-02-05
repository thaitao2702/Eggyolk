import { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  StyleProp,
  ViewStyle,
} from "react-native";

import icons from "../../constants/Icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import Animated from "react-native-reanimated";
import { SearchBase } from "../SVGIcons";

type SearchInputProps = {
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
};

const SearchInput = ({
  showSearchIcon = true,
  shouldFocus = false,
  showClearIcon = false,
  initialQuery,
  onChange,
  onClear,
  styles,
  inputRef,
  placeholder = "Tìm kiếm...",
}: SearchInputProps) => {
  const [query, setQuery] = useState(initialQuery || "");

  return (
    <Animated.View
      className="flex flex-row items-center justify-center space-x-4 w-full h-12 px-4 bg-[#FAFAFA]  border border-[#E4E4E7] shadow-md"
      style={[{borderRadius:20},styles?.container]}
      //sharedTransitionTag="search-input"
    >
      {showSearchIcon && <SearchBase />}
      <TextInput
        ref={inputRef}
        className="text-base mt-0.5 text-[#3F3F46] flex-1 font-pregular"
        value={query}
        placeholder={placeholder}
        placeholderTextColor="#A0A0AB"
        onChangeText={(e) => {
          setQuery(e);
          onChange && onChange(e);
        }}
      />

      <TouchableOpacity
        onPress={() => {
          if (query === "")
            return Alert.alert(
              "Missing Query",
              "Please input something to search results across database"
            );

          // if (pathname.startsWith("/search")) router.setParams({ query });
          // else router.push(`/search/${query}`);
        }}
      />
      {showClearIcon && (
        <TouchableOpacity
          onPress={() => {
            setQuery("");
            onChange && onChange("");
            onClear && onClear();
          }}
          activeOpacity={0.8}
        >
          <AntDesign name="closecircle" size={20} color="#E4E4E7" />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

export default SearchInput;
