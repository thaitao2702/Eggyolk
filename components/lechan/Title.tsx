import { View, Text, StyleProp } from "react-native";
import { useHeight } from "../HeightContextProvider";
import { useEffect, useState } from "react";

const Title = ({
  children,
  styles,
  fieldName,
}: {
  children: string;
  styles?: {
    ctnStyle?: StyleProp<any>;
    textStyle?: StyleProp<any>;
  };
  fieldName?: string;
}) => {
  const { heights, getHeight } = useHeight();
  const [height, setHeight] = useState(styles?.ctnStyle?.height ?? 30);
  useEffect(() => {
    if (fieldName) {
      setHeight(getHeight(fieldName));
    }
  }, [heights]);
  return (
    <View style={[{ height, justifyContent: "center" }, styles?.ctnStyle]}>
      <Text className="text-sm font-semibold " style={styles?.textStyle}>
        {children}
      </Text>
    </View>
  );
};

export default Title;
