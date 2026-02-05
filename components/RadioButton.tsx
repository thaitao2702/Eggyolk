import { useEffect, useLayoutEffect } from "react";
import { StyleProp, TouchableOpacity, View, ViewStyle } from "react-native";
import Animated, {
  createAnimatedPropAdapter,
  interpolateColor,
  useAnimatedProps,
  useSharedValue,
  processColor,
  withTiming,
  useAnimatedStyle,
} from "react-native-reanimated";

type RadioButtonProps = {
  style?: StyleProp<ViewStyle>;
  isSelected?: boolean;
  onPress?: () => void;
  size?: "small" | "large";
};

export default function RadioButton({
  style,
  isSelected,
  onPress,
  size = "small",
}: RadioButtonProps) {
  const checkedColor = useSharedValue(isSelected ? 1 : 0);

  const borderInterpolate = useAnimatedStyle(
    () => ({
      borderColor: checkedColor.value ? "#F75F34" : "#E4E4E7",
    }),
    []
  );

  const backgroundInterpolate = useAnimatedStyle(
    () => ({
      backgroundColor: checkedColor.value ? "#F75F34" : "transparent",
    }),
    []
  );

  const checkedAnimationStart = () => {
    checkedColor.value = withTiming(1, {
      duration: 300,
    });
  };

  const unCheckedAnimationStart = () => {
    checkedColor.value = withTiming(0, {
      duration: 300,
    });
  };

  useEffect(() => {
    if (isSelected) {
      checkedAnimationStart();
    } else {
      unCheckedAnimationStart();
    }
  }, [isSelected]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        {
          height: size == "small" ? 16 : 24,
          width: size == "small" ? 16 : 24,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          {
            height: size == "small" ? 16 : 24,
            width: size == "small" ? 16 : 24,
            borderRadius: size == "small" ? 8 : 12,
            borderWidth: 2,
            alignItems: "center",
            justifyContent: "center",
          },
          borderInterpolate,
          style,
        ]}
      >
        <Animated.View
          style={[
            {
              height: size == "small" ? 10 : 14,
              width: size == "small" ? 10 : 14,
              borderRadius: size == "small" ? 5 : 7,
            },
            backgroundInterpolate,
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}
