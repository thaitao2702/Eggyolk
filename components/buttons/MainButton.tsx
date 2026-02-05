import {
  TouchableOpacity,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
  View,
} from "react-native";
import classNames from "classnames";

import { Button } from "react-native-paper";
import Ripple from "../Ripple";
import { Loading } from "../SVGIcons";
import LoadingIndicator from "../LoadingIndicator";

export type MainButtonPropsType = {
  onPress: () => void;
  title?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  isDisabled?: boolean;
  className?: string;
  variant?: "primary" | "secondary";
  rippleColor?: string;
  isLoading?: boolean;
};

const MainButton = ({
  onPress,
  title,
  children,
  style,
  textStyle,
  className,
  isDisabled = false,
  rippleColor,
  variant = "primary",
  isLoading = false,
}: MainButtonPropsType) => {
  console.log('button disabled', isDisabled)
  return (
    <Ripple
      onTap={() => {
        !isDisabled && onPress();
      }}
      //onLongPress={onLongPress}
      style={[
        {
          backgroundColor: isDisabled
            ? "#FFDBD1"
            : variant === "primary"
            ? "#F75F34"
            : "#FFF8F6",
          borderRadius: 16,
          height: 52,
          overflow: "hidden",
        },
        style,
      ]}
      animatedCtnStyle={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      rippleColor={
        rippleColor
          ? rippleColor
          : variant === "primary"
          ? "#ffa084"
          : "#ff9577"
      }
      className={className}
    >
      {isLoading && (
        <LoadingIndicator/>
      )}
      {title && !isLoading && (
        <Text
          className=" text-sm font-semibold"
          style={[
            { color: variant === "primary" ? "white" : "#F75F34" },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
      {children && !isLoading &&  children}
    </Ripple>
  );
};

export default MainButton;
