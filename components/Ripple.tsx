import React from "react";
import { ColorValue, StyleProp, View, ViewStyle } from "react-native";
import {
  GestureDetector,
  TapGestureHandler,
  TapGestureHandlerGestureEvent,
  TouchableOpacity,
} from "react-native-gesture-handler";
import Animated, {
  measure,
  runOnJS,
  useAnimatedGestureHandler,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface RippleProps {
  style?: StyleProp<ViewStyle>;
  animatedCtnStyle?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  onTap?: () => void;
  children: React.ReactNode;
  rippleColor?: ColorValue;
  className?: string;
}

const Ripple: React.FC<RippleProps> = ({
  style,
  onTap,
  children,
  className,
  animatedCtnStyle,
  rippleColor = "rgba(0,0,0,0.2)",
}) => {
  const centerX = useSharedValue(0);
  const centerY = useSharedValue(0);
  const scale = useSharedValue(0);

  const aRef = useAnimatedRef<View>();
  const width = useSharedValue(0);
  const height = useSharedValue(0);

  const rippleOpacity = useSharedValue(1);

  const tapGestureEvent =
    useAnimatedGestureHandler<TapGestureHandlerGestureEvent>({
      onStart: (tapEvent) => {
        const layout = measure(aRef);
        width.value = layout?.width ?? 0;
        height.value = layout?.height ?? 0;

        centerX.value = tapEvent.x;
        centerY.value = tapEvent.y;

        rippleOpacity.value = 1;
        scale.value = 0;
        scale.value = withTiming(1, { duration: 300 });
      },
      onActive: () => {
        if (onTap) runOnJS(onTap)();
      },
      onFinish: () => {
        rippleOpacity.value = withTiming(0);
      },
    });
  const rStyle = useAnimatedStyle(() => {
    const circleRadius = Math.sqrt(width.value ** 2 + height.value ** 2);

    const translateX = centerX.value - circleRadius;
    const translateY = centerY.value - circleRadius;

    return {
      width: circleRadius * 2,
      height: circleRadius * 2,
      borderRadius: circleRadius,
      opacity: rippleOpacity.value,
      backgroundColor: rippleColor,
      position: "absolute",
      top: 0,
      left: 0,
      transform: [
        { translateX },
        { translateY },
        {
          scale: scale.value,
        },
      ],
    };
  });

  return (
    <View ref={aRef} style={style} className={className}>
      <TapGestureHandler
        onGestureEvent={tapGestureEvent}
        cancelsTouchesInView={true}
      >
        <Animated.View
          style={[
            animatedCtnStyle,
            { overflow: "hidden", width: "100%", height: "100%" },
          ]}
        >
          <Animated.View style={rStyle} />
          <View>{children}</View>
        </Animated.View>
      </TapGestureHandler>
    </View>
  );
};

export default Ripple;
