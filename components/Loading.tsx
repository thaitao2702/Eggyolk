import {
  ActivityIndicator,
  View,
  StatusBar,
  ViewStyle,
  StyleProp,
  useWindowDimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type LoadingProps = {
  style?: StyleProp<ViewStyle>;
};

const Loading = ({ style }: LoadingProps) => {
  const { height, width } = useWindowDimensions();
  const isIOS = Platform.OS === "ios";

  return (
    <View
      className="flex-1 absolute left-0 w-full h-full items-center justify-center z-10"
      style={[
        {
          backgroundColor: "rgba(0,0,0,0.3)",
          top: !isIOS ? 0 : StatusBar.currentHeight,
          width,
          height: isIOS ? height : height + (StatusBar.currentHeight || 0),
        },
        style,
      ]}
    >
      <ActivityIndicator size={"large"} color="#f18412" className="z-10" />
    </View>
  );
};

export default Loading;
