import React from "react";
import { TouchableOpacity, Text, StyleProp, ViewStyle } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";

type MainButton = {
  onPress: () => void;
  title?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  isDisabled?: boolean;
};

const CloseButton = ({
  onPress,
  title,
  children,
  style,
  isDisabled = false,
}: MainButton) => {
  return (
    <TouchableOpacity
    activeOpacity={0.8}
      className="rounded-full justify-center items-center h-8 w-8"
      onPress={onPress}
      disabled={isDisabled}
      style={[
        {
          backgroundColor: "rgba(0,0,0,0.3)",
        },
        style,
      ]}
    >
      <AntDesign name="close" size={20} color="white" />
    </TouchableOpacity>
  );
};

export default CloseButton;
