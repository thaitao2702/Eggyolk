import classNames from "classnames";
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Image,
  Touchable,
  TouchableOpacity,
  ImageBackground,
} from "react-native";

type OnboardingItemProps = {
  item: {
    image: any;
    title: string;
    description: string;
    backgroundColor: string;
  };
  width: number;
  onDone?: () => void;
};

const ratio = 327 / 141;

const SlideItem = ({ item, width }: OnboardingItemProps) => {
  return (
    <View
      className={classNames("w-full h-full bg-blue-200 aspect-[327/141]")}
      style={[styles.container, { width }]}
    >
      <Image
        source={item.image}
        style={[styles.image, { resizeMode: "cover" }]}
        className="w-full h-full"
      />
    </View>
  );
};

export default SlideItem;

const styles = StyleSheet.create({
  container: {},
  image: {
    justifyContent: "center",
  },
  title: {
    fontWeight: "800",
    fontSize: 28,
    marginBottom: 10,
    color: "white",
    textAlign: "center",
  },
  description: {
    fontWeight: "300",
    color: "white",
    textAlign: "center",
    paddingHorizontal: 64,
  },
});
