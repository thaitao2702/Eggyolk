import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleProp,
  ViewStyle,
  Image,
  Animated,
  ImageStyle,
  View,
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import Icons from "@/constants/Icons";
import { AnimatedProps } from "react-native-reanimated";
import { Back } from "./SVGIcons";

type MainButton = {
  onPress: () => void;
  title?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  isDisabled?: boolean;
  color?: string;
  iconStyle?: any;
};

const BackButton = ({
  onPress,
  title,
  children,
  style,
  isDisabled = false,
  color,
  iconStyle,
}: MainButton) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      className="rounded-full flex-row justify-center items-center h-8 "
      onPress={onPress}
      disabled={isDisabled}
      style={style}
    >
      <Back />
      <View className="ml-2 flex  items-center justify-center">
        <Text className="text-white text-lg ">Quay lại</Text>
      </View>
    </TouchableOpacity>
  );
};

export default BackButton;
