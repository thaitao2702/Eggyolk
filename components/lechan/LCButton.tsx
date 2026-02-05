import classNames from "classnames";
import { Children } from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import LoadingIndicator from "../LoadingIndicator";

type ButtonProps = {
  text?: string;
  variant?: "primary" | "secondary";
  children?: React.ReactNode;
  className?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  isLoading?: boolean;
};

const LCButton = ({
  text,
  children,
  variant = "primary",
  className: classNameProp,
  style,
  isLoading,
  onPress,
}: ButtonProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress && onPress()}
      className={classNames(
        "bg-[#133E87] border-2 border-white self-start justify-center items-center px-6",
        classNameProp
      )}
      style={[
        {
          height: 30,
          borderRadius: 20,
          backgroundColor: variant === "primary" ? "#133E87" : "white",
          marginRight: 8,
        },
        styles.shadow,
        style,
      ]}
    >
      {isLoading ? (
        <LoadingIndicator width={16} height={16} />
      ) : (
        <>
          {text && (
            <Text
              className="text-white"
              style={{ color: variant === "primary" ? "white" : "#133E87" }}
            >
              {text}
            </Text>
          )}
          {Children && children}
        </>
      )}
    </TouchableOpacity>
  );
};

export default LCButton;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 5.46,

    elevation: 20,
  },
});
