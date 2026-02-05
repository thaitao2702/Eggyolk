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

import SlideItem from "./SlideItem";
import Paginator from "./Paginator";

type SlideType = {
  id: string;
  image: any;
  title: string;
  description: string;
  backgroundColor?: string;
};

type OnboardingProps = {
  onDone?: () => void;
  slides: string[];
};

const Slider = ({ onDone, slides }: OnboardingProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems[0] && viewableItems[0]?.index)
      setCurrentIndex(viewableItems[0]?.index);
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

  const [ctnWidth, setCtnWidth] = useState(0);

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  return (
    <View
      className="relative w-full "
      onLayout={({ nativeEvent }) => {
        const { x, y, width, height } = nativeEvent.layout;
        setCtnWidth(width);
      }}
    >
      <View className="w-full aspect-[327/141] rounded-3xl overflow-hidden">
        <FlatList
          data={slides}
          renderItem={({ item, index }) => {
            return <SlideItem url={item} width={ctnWidth} key={index} />;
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
      <View className="w-full flex justify-center items-center mt-3">
        {ctnWidth ? (
          <Paginator data={slides} scrollX={scrollX} ctnWidth={ctnWidth} />
        ) : null}
      </View>
    </View>
  );
};

export default Slider;
