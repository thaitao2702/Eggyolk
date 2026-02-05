import { View, Text, StyleProp } from "react-native";
import { useHeight } from "../HeightContextProvider";
import { useEffect, useRef, useState } from "react";

const DEFAULT_HEIGHT = 30;

const FieldValue = ({
  children,
  style,
  fieldName,
}: {
  children: React.ReactNode;
  style?: StyleProp<any>;
  fieldName?: string;
}) => {
  const { setHeight } = useHeight();
  const onLayout = (event: any) => {
    const { height } = event.nativeEvent.layout;
    if (fieldName) {
      setHeight && setHeight(fieldName, height);
    }
  };

  return (
    <View
      style={[
        {
          minHeight: DEFAULT_HEIGHT,
          justifyContent: "center",
          flexWrap: "wrap"
        },
        style,
      ]}
      onLayout={onLayout}
    >
      {children}
    </View>
  );
};

export default FieldValue;
