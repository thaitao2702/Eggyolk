import { StyleProp, View } from "react-native";
import { Loading, SVGIconProps } from "./SVGIcons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";

type LoadingIndicatorProps = SVGIconProps & {
  className?: string;
  isLoading?: boolean;
};

const LoadingIndicator = ({
  className,
  isLoading = true,
  ...SvgProps
}: LoadingIndicatorProps) => {
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotate: `${rotation.value * 360}deg`, // Convert to degrees
        },
      ],
    };
  });

  useEffect(() => {
    if (isLoading) {
      rotation.value = withRepeat(
        withTiming(1, {
          duration: 2000,
          easing: Easing.linear,
        }),
        -1, // Infinite repeat
        false // Do not reverse the animation
      );
    } else {
      rotation.value = withTiming(0, {
        duration: 0,
      });
    }
  }, [isLoading]);

  return (
    <Animated.View className={className} style={[animatedStyle]}>
      <Loading width={20} height={20} fill="white" {...SvgProps} />
    </Animated.View>
  );
};

export default LoadingIndicator;
