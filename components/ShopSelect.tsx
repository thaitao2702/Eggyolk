import { useState } from "react";
import { router, usePathname } from "expo-router";
import {
  View,
  TouchableOpacity,
  Image,
  Text,
  Alert,
  useWindowDimensions,
  StyleSheet,
  Platform,
} from "react-native";

import icons from "../constants/Icons";
import { StoreType } from "@/interface";


type ShopSelectProps = {
  onClick?: () => void;
  value?: StoreType;
};

const ShopSelect = ({ onClick, value }: ShopSelectProps) => {
  const pathname = usePathname();
  const [query, setQuery] = useState("");

  const windowWidth = useWindowDimensions().width;

  return (
    <View
      className="flex flex-row items-center space-x-4 h-12 px-4 bg-white rounded-xl shadow-md"
      style={[
        { width: windowWidth - 48 },
        Platform.OS === "android" ? styles.shadow : {},
      ]}
    >
      {value ? (
        <Image
          source={icons.PositionGreen}
          className="w-5 h-5"
          resizeMode="contain"
        />
      ) : (
        <Image
          source={icons.Position}
          className="w-5 h-5"
          resizeMode="contain"
        />
      )}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {
          onClick && onClick();
        }}
        className="flex-1 justify-center"
      >
        {value ? (
          <Text className="text-base flex items-center leading-[48px] justify-center flex-1 font-pregular text-[#18181B]">
            {value.name}
          </Text>
        ) : (
          <Text className="text-base flex items-center leading-[48px] justify-center flex-1 font-pregular text-[#CDCDE0]">
            Chọn cửa hàng
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => {}}></TouchableOpacity>
    </View>
  );
};

export default ShopSelect;

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.01,
    shadowRadius: 100,

    elevation: 10,
  },
});
