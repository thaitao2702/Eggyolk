// CircularProgress.tsx
import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import MainButton from "../buttons/MainButton";

const CIRCLE_RADIUS = 90;
const STROKE_WIDTH = 20;
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

interface Props {
  milesPassed?: number; // 0 to 100
}

const CircularProgress: React.FC<Props> = ({ milesPassed = 0 }) => {
  const percentage = (milesPassed / 18000) * 100;
  const percentageCapped = Math.min(percentage, 100);
  const roundedPercentage = Math.round(percentage * 100) / 100; // rounded to 2 decimals
  const targetStrokeDashoffset =
    CIRCUMFERENCE - (CIRCUMFERENCE * percentageCapped) / 100;

  // State for animated values
  const [animatedStrokeDashoffset, setAnimatedStrokeDashoffset] = useState(CIRCUMFERENCE);
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  // Animated values for smooth transitions
  const strokeDashoffsetAnim = useRef(new Animated.Value(CIRCUMFERENCE)).current;
  const percentageAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Set up listeners to update state values
    const strokeListener = strokeDashoffsetAnim.addListener(({ value }) => {
      setAnimatedStrokeDashoffset(value);
    });

    const percentageListener = percentageAnim.addListener(({ value }) => {
      setAnimatedPercentage(value);
    });

    // Animate the stroke dash offset
    Animated.timing(strokeDashoffsetAnim, {
      toValue: targetStrokeDashoffset,
      duration: 1000, // 1 second animation
      useNativeDriver: false,
    }).start();

    // Animate the percentage text
    Animated.timing(percentageAnim, {
      toValue: roundedPercentage,
      duration: 1000, // 1 second animation
      useNativeDriver: false,
    }).start();

    // Cleanup listeners
    return () => {
      strokeDashoffsetAnim.removeListener(strokeListener);
      percentageAnim.removeListener(percentageListener);
    };
  }, [targetStrokeDashoffset, roundedPercentage]);

  return (
    <View style={styles.container}>
      <Svg width="200" height="200">
        <Defs>
          <LinearGradient id="grad" x1="1" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#255094" />
            <Stop offset="100%" stopColor="#9daecd" />
          </LinearGradient>
        </Defs>

        {/* Background Circle */}
        <Circle
          cx="100"
          cy="100"
          r={CIRCLE_RADIUS}
          stroke="#e7e7e7"
          strokeWidth={STROKE_WIDTH}
          fill="white"
        />

        {/* Foreground Gradient Circle */}
        <Circle
          cx="100"
          cy="100"
          stroke="url(#grad)"
          r={CIRCLE_RADIUS}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={animatedStrokeDashoffset}
          fill="none"
          rotation="-90"
          origin="100,100"
        />
      </Svg>

      <View style={styles.textContainer}>
        <Text style={styles.percent}>
          {animatedPercentage.toFixed(2)}%
        </Text>
        <Text
          style={[
            {
              borderBottomColor: "#00000066",
              borderBottomWidth: 1,
              color: "#466EA2",
              fontSize: 18,
              fontWeight: "bold",
              marginTop: 4,
            },
          ]}
        >
          {milesPassed
            .toLocaleString(undefined, {
              useGrouping: true,
              maximumFractionDigits: 0,
            })
            .replace(/,/g, ".")}{" "}
          km
        </Text>
        <Text style={styles.label}>18.000 km</Text>
      </View>
    </View>
  );
};

export default CircularProgress;

const styles = StyleSheet.create({
  container: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,

    elevation: 10,
  },
  textContainer: {
    position: "absolute",
    alignItems: "center",
  },
  percent: {
    fontSize: 33,
    fontWeight: "bold",
    color: "#466EA2",
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#00000066",
  },
});
