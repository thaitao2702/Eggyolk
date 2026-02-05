import React from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Image,
  Animated,
} from "react-native";

type PaginatorProps = {
  data: any[];
  scrollX: any;
  ctnWidth: number;
};

const Paginator = ({ data, scrollX, ctnWidth }: PaginatorProps) => {
  //const { width } = useWindowDimensions();
  return (
    <View style={{ flexDirection: "row"}}>
      {data.map((_, index) => {
        const inputRange = [
          (index - 1) * ctnWidth,
          index * ctnWidth,
          (index + 1) * ctnWidth,
        ];
        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [4, 20, 4],
          extrapolate: "clamp",
        });
        const color = scrollX.interpolate({
          inputRange,
          outputRange: ["#0000004D", "#F75F34", "#0000004D"],
          extrapolate: "clamp",
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: "clamp",
        });

        return (
          <Animated.View
            style={[styles.dot, { width: dotWidth, backgroundColor:color }]}
            key={index.toString()}
          />
        );
      })}
    </View>
  );
};

export default Paginator;

const styles = StyleSheet.create({
  dot: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "#0000004D",
    marginHorizontal: 4,
  },
});
