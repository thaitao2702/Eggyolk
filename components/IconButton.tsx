import React from "react";
import { StyleProp, TouchableOpacity, View, ViewStyle } from "react-native";

type IconButtonProps = {
  style?: StyleProp<ViewStyle>;
  isSelected?: boolean;
  onPress?: () => void;
  className?: string;
  isDisabled?: boolean;
  icon: React.ReactNode;
  size?:number
};

export default function IconButton({
  style,
  isSelected,
  onPress,
  className,
  isDisabled,
  icon,
  size = 40
}: IconButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className={className}
      disabled={isDisabled}
      style={[
        {
          height: size,
          width: size,
          borderRadius: size/4,
          borderWidth: 2,
          borderColor: "#E4E4E7",
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      {icon}
    </TouchableOpacity>
  );
}
