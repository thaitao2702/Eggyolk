import React, { useState, useRef, useEffect } from "react";

import {
  View,
  Text,
  FlatList,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";

import { router } from "expo-router";

import OnboardingItem from "./OnboardingItem";
import Paginator from "./Paginator";

type SlideType = {
  id: string;
  image: any;
  title: string;
  description: string;
  backgroundColor?: string;
};

const slides: SlideType[] = [
  {
    id: "1",
    image: require("../../assets/images/welcome/1.png"),
    title: "Best Digital Solution",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    backgroundColor: "#3CDACD",
  },
  {
    id: "2",
    image: require("../../assets/images/welcome/2.png"),
    title: "Achieve Your Goals",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    backgroundColor: "#0096D5",
  },
  {
    id: "3",
    image: require("../../assets/images/welcome/3.png"),
    title: "Increase Your Value",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    backgroundColor: "#262C65",
  },
];

type OnboardingProps = {
  onDone?: () => void;
};

const Onboarding = ({ onDone }: OnboardingProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const { width } = useWindowDimensions();

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    setCurrentIndex(viewableItems[0].index);
  }).current;

  const scrollTo = () => {
    if (currentIndex < slides.length - 1) {
      slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
    }
    if (currentIndex === slides.length - 1) {
      if (onDone) onDone();
      else router.replace("/menu");
    }
  };

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const backgroundColor = scrollX.interpolate({
    inputRange: [0 * width, 1 * width, 2 * width],
    outputRange: ["#3CDACD", "#0096D5", "#262C65"],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      className="flex-1 items-center justify-center relative w-full"
      style={{ backgroundColor }}
    >
      <View style={{ flex: 3 }}>
        <FlatList
          data={slides}
          renderItem={({ item, index }) => {
            return (
              <OnboardingItem
                item={item}
                onDone={index !== slides.length - 1 ? onDone : undefined}
              />
            );
          }}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          bounces={false}
          keyExtractor={(item) => item.id}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={32}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
          ref={slidesRef}
        />
      </View>
      <View className="absolute bottom-0 left-0 w-full flex justify-center items-center">
        <Paginator data={slides} scrollX={scrollX} />
        <TouchableOpacity
          onPress={scrollTo}
          activeOpacity={0.6}
          className="bg-white p-4  items-center justify-center rounded-xl mb-6"
          style={{ width: width - 24 }}
        >
          <Text className="text-[#F75F34] text-lg font-semibold">
            {currentIndex === slides.length - 1 ? "Bắt đầu" : "Tiếp tục"}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default Onboarding;
