import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleProp,
  ViewStyle,
  Image,
  Animated,
  ImageStyle
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import Icons from "@/constants/Icons";
import { AnimatedProps } from "react-native-reanimated";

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
  iconStyle
}: MainButton) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      className="rounded-full justify-center items-center h-8 w-8"
      onPress={onPress}
      disabled={isDisabled}
      style={style}
    >
      <Animated.Image
        source={Icons.ArrowLeft}
        className="w-6 h-6"
        resizeMode="contain"
        tintColor={color}
        style={iconStyle}
      />
    </TouchableOpacity>
  );
};

export default BackButton;
