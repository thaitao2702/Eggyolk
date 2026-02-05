import React from "react";
import { StyleProp, TouchableOpacity, View, ViewStyle } from "react-native";

type ButtonProps = {
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  className?: string;
  isDisabled?: boolean;
  children: React.ReactNode;
};

export default function CustomButton({
  style,
  onPress,
  className,
  isDisabled,
  children,
}: ButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className={className}
      style={[
        {
          height: 48,
          paddingLeft: 20,
          paddingRight: 20,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F75F34",
        },
        style,
      ]}
    >
      {children}
    </TouchableOpacity>
  );
}
