import { useState } from "react";
import { router, usePathname } from "expo-router";
import { View, TouchableOpacity, Image, TextInput, Alert } from "react-native";

import icons from "../constants/Icons";

type SearchInputProps = {
  initialQuery?: string;
};

const CustomTextInput = ({ initialQuery }: SearchInputProps) => {
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery || "");

  return (
    <View className="flex flex-row items-center space-x-4 w-full h-12 px-4 bg-[#FAFAFA] rounded-2xl ">
      <Image source={icons.Search} tintColor="#D1D1D6" className="w-5 h-5" resizeMode="contain" />
      <TextInput
        className="text-base mt-0.5 text-white flex-1 font-pregular"
        value={query}
        placeholder="Tìm kiếm..."
        placeholderTextColor="#A0A0AB"
        onChangeText={(e) => setQuery(e)}
      />

      <TouchableOpacity
        onPress={() => {
          if (query === "")
            return Alert.alert(
              "Missing Query",
              "Please input something to search results across database"
            );

          if (pathname.startsWith("/search")) router.setParams({ query });
          else router.push(`/search/${query}`);
        }}
      ></TouchableOpacity>
    </View>
  );
};

export default CustomTextInput;
