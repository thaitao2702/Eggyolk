import React, { FC, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, {
  runOnJS,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { interpolatePath } from "react-native-redash";

import { SCREEN_WIDTH } from "../../../constants/Screen";
import usePath from "../../../hooks/usePath";
import { getPathXCenter } from "../../../utils/Path";
import TabItem from "./TabItem";
import AnimatedCircle from "./AnimatedCircle";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";

type CustomBottomTabProps = BottomTabBarProps & {
  numberOfTabs?: number;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);
export const CustomBottomTab: FC<CustomBottomTabProps> = ({
  state,
  descriptors,
  navigation,
  numberOfTabs = 4,
}) => {
  const { containerPath, curvedPaths, tHeight } = usePath({ numberOfTabs });
  const circleXCoordinate = useSharedValue(0);
  const progress = useSharedValue(1);
  const handleMoveCircle = (currentPath: string) => {
    circleXCoordinate.value = getPathXCenter(currentPath);
  };
  const selectIcon = (routeName: string) => {
    switch (routeName) {
      case "Cost":
        return "grid";
      case "Plan":
        return "file-text";
      case "Fuel":
        return "droplet";
      case "Problem":
        return "alert-triangle";
      case "Profile":
        return "user";
      case "ATKT":
        return "check-square";
      case "Debt":
        return "dollar-sign";
      case "Tracking":
        return "truck";
      default:
        return "home";
    }
  };
  const animatedProps = useAnimatedProps(() => {
    const currentPath = interpolatePath(
      progress.value,
      Array.from({ length: curvedPaths.length }, (_, index) => index + 1),
      curvedPaths
    );
    runOnJS(handleMoveCircle)(currentPath);
    return {
      d: `${containerPath} ${currentPath}`,
    };
  });

  const handleTabPress = (index: number, tab: string) => {
    navigation.navigate(tab);
    progress.value = withTiming(index);
  };

  useEffect(() => {
    progress.value = withTiming(state.index + 1);
  }, [state.index]);

  return (
    <View style={styles.tabBarContainer}>
      <Svg width={SCREEN_WIDTH} height={tHeight} style={styles.shadowMd}>
        <AnimatedPath fill={"white"} animatedProps={animatedProps} />
      </Svg>
      <AnimatedCircle circleX={circleXCoordinate} />
      <View
        style={[
          styles.tabItemsContainer,
          {
            height: tHeight,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ? options.tabBarLabel : route.name;
          return (
            <TabItem
              key={index.toString()}
              label={label as string}
              icon={selectIcon(route.name)}
              activeIndex={state.index + 1}
              index={index}
              onTabPress={() => handleTabPress(index + 1, route.name)}
              numberOfTabs={numberOfTabs}
            />
          );
        })}
      </View>
    </View>
  );
};
export default CustomBottomTab;
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarContainer: {
    position: "absolute",
    bottom: 0,
    zIndex: 2,
  },
  tabItemsContainer: {
    position: "absolute",
    flexDirection: "row",
    width: "100%",
  },
  shadowMd: {
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 3 },
  },
});
