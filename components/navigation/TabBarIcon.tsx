// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/

import { View, Image, Text, ImageURISource, TextProps } from "react-native";
import { CoffeeHome, Home, People, Qr, Store } from "../SVGIcons";
import Animated, {
  createAnimatedPropAdapter,
  interpolateColor,
  processColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useEffect, useLayoutEffect, useState } from "react";

type TabIconProps = {
  icon: ImageURISource;
  color: string;
  name: string;
  focused: boolean;
};

export const MenuIconConfig = {
  home: {
    name: "Trang chủ",
    icon: Home,
  },
  menu: {
    name: "Đặt hàng",
    icon: CoffeeHome,
  },
  qr: {
    name: "QR Code",
    icon: Qr,
  },
  store: {
    name: "Cửa hàng",
    icon: Store,
  },
  profile: {
    name: "Tài khoản",
    icon: People,
  },
};

export type IconName = keyof typeof MenuIconConfig;

type TabbarIconProps = {
  name: IconName;
  focused: boolean;
};

const TabBarIcon = ({ name, focused }: TabbarIconProps) => {
  const Icon = MenuIconConfig[name].icon;
  const label = MenuIconConfig[name].name;
  const [isFocused, setIsFocused] = useState(focused);

  const translateY = useSharedValue(focused ? 1 : 0);

  // const animate = () => {
  //   translateY.value = withSpring(-5, {}, () => {
  //     translateY.value = withSpring(0);
  //   });
  // };

  const animate = () => {
    translateY.value = withTiming(
      -5,
      {
        duration: 200, // Duration for moving to -5px
      },
      () => {
        translateY.value = withTiming(0, {
          duration: 200, // Duration for moving back to 0px
        });
      }
    );
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const fillValue = useSharedValue(focused ? 1 : 0);

  const strokeWithoutFillProps = useAnimatedProps(
    () => {
      const stroke = interpolateColor(
        fillValue.value,
        [0, 1],
        ["#A0A0AB", "#F75F34"]
      );
      const fill = interpolateColor(
        fillValue.value,
        [0, 1],
        ["white", "#F75F34"]
      );
      return {
        stroke,
        fill,
      };
    },
    [],
    createAnimatedPropAdapter(
      (props) => {
        if (Object.keys(props).includes("stroke")) {
          props.stroke = { type: 0, payload: processColor(props.stroke) };
        }
        if (Object.keys(props).includes("fill")) {
          props.fill = { type: 0, payload: processColor(props.fill) };
        }
      },
      ["stroke", "fill"]
    )
  );

  const strokeProps = useAnimatedProps(
    () => {
      const stroke = interpolateColor(
        fillValue.value,
        [0, 1],
        ["#A0A0AB", "#F75F34"]
      );
      return {
        stroke,
      };
    },
    [],
    createAnimatedPropAdapter(
      (props) => {
        if (Object.keys(props).includes("stroke")) {
          props.stroke = { type: 0, payload: processColor(props.stroke) };
        }
      },
      ["stroke"]
    )
  );

  const animatedProps = useAnimatedProps(
    () => {
      const fill = interpolateColor(
        fillValue.value,
        [0, 1],
        ["#A0A0AB", "#F75F34"]
      );
      return {
        fill,
        color: fill,
        stroke: fill,
      };
    },
    [],
    createAnimatedPropAdapter(
      (props) => {
        if (Object.keys(props).includes("fill")) {
          props.fill = { type: 0, payload: processColor(props.fill) };
        }
        if (Object.keys(props).includes("stroke")) {
          props.stroke = { type: 0, payload: processColor(props.stroke) };
        }
      },
      ["fill", "stroke"]
    )
  );

  useLayoutEffect(() => {
    if (isFocused !== focused) {
      if (focused === true) {
        fillValue.value = withTiming(1, { duration: 150 });
        animate();
      } else fillValue.value = withTiming(0, { duration: 150 });
      setIsFocused(focused);
    }
  }, [focused, isFocused]);

  return (
    <Animated.View
      className="flex items-center justify-center"
      style={animatedStyle}
    >
      <Icon
        animatedProps={animatedProps}
        strokeWithoutFill={strokeWithoutFillProps}
        strokeProps={strokeProps}
      />
      <Animated.Text
        className={`${
          focused ? "font-psemibold" : "font-pregular"
        } text-xs text-[#A0A0AB]`}
        animatedProps={animatedProps}
      >
        {label}
      </Animated.Text>
    </Animated.View>
  );
};

export default TabBarIcon;
