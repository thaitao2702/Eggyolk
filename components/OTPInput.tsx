import React, { useRef, useState, useEffect } from "react";

import {
  StyleProp,
  TextInput,
  View,
  ViewStyle,
  Text,
  Animated,
} from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";

const SplitBoxesStyle: StyleProp<ViewStyle> = {
  borderColor: "#fafafa",
  backgroundColor: "#fafafa",
  borderWidth: 1,
  borderRadius: 12,
  width: 48,
  height: 48,
  justifyContent: "center",
  alignItems: "center",
};

type OTPInputProps = {
  code: string;
  setCode: (code: string) => void;
  maximumLength: number;
  setIsPinReady: (isPinReady: boolean) => void;
  isOTPValid?: boolean;
};

const OTPInput = ({
  code,
  setCode,
  maximumLength,
  setIsPinReady,
  isOTPValid,
}: OTPInputProps) => {
  const boxArray = new Array(maximumLength).fill(0);
  const inputRef = useRef<any>();
  const shouldValidateOTP = code.length === maximumLength;

  const [isInputBoxFocused, setIsInputBoxFocused] = useState(false);

  const handleOnPress = () => {
    setIsInputBoxFocused(true);
    inputRef.current?.focus && inputRef.current.focus();
  };

  const handleOnBlur = () => {
    setIsInputBoxFocused(false);
  };
  
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus && inputRef.current?.focus();
    }, 200);
  }, []);



  useEffect(() => {
    // update pin ready status
    setIsPinReady(code.length === maximumLength);
    // clean up function
    return () => {
      setIsPinReady(false);
    };
  }, [code]);

  const boxDigit = (_: any, index: number) => {
    const emptyInput = "-";
    const digit = code[index] || emptyInput;

    const isCurrentValue = index === code.length;
    const isLastValue = index === maximumLength - 1;
    const isCodeComplete = code.length === maximumLength;

    const isValueFocused = isCurrentValue || (isLastValue && isCodeComplete);

    const StyledSplitBoxes: StyleProp<ViewStyle> =
      shouldValidateOTP && !isOTPValid
        ? {
            ...SplitBoxesStyle,
            borderColor: "#FFB5A1",
          }
        : isInputBoxFocused && isValueFocused
        ? {
            ...SplitBoxesStyle,
            borderColor: "#D1D1D6",
          }
        : SplitBoxesStyle;

        
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isCurrentValue) return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
  }, [isCurrentValue]);
    return (
      <View key={index} style={StyledSplitBoxes}>
        <Animated.Text
          className="text-center text-2xl"
          style={[
            {
              color: code[index] ? "#18181B" : "#A0A0AB",
              fontWeight: code[index] ? "bold" : "normal",
              opacity: isCurrentValue ? animatedValue : 1
            }
          ]}
        >
          {isCurrentValue && !code[index] ? (
            <Animated.Text className="text-[#FF805C]" style={[{ opacity: animatedValue }]}>
              |
            </Animated.Text>
          ) : (
            digit
          )}
        </Animated.Text>
      </View>
    );
  };

  return (
    <View className="justify-center items-center">
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleOnPress}
        className="flex-row justify-evenly w-full"
      >
        {boxArray.map(boxDigit)}
      </TouchableOpacity>
      <TextInput
        value={code}
        onChangeText={setCode}
        maxLength={maximumLength}
        ref={inputRef}
        onBlur={handleOnBlur}
        className="boder boder-[#e5e5e5] rounded-md p-4 mt-10 text-white absolute opacity-0"
        keyboardType="number-pad"
      />
    </View>
  );
};

export default OTPInput;
