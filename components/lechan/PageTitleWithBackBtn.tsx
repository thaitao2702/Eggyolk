import {
  View,
  Text,
  StyleProp,
  ViewProps,
  ViewStyle,
  TouchableOpacity,
} from "react-native";
import BackButton from "./BackButton";
import { useNavigation } from "@react-navigation/native";
import { Home } from "./SVGIcons";

type PageTitleWithBackBtnProps = {
  title: string;
  styles?: {
    container?: StyleProp<ViewStyle>;
  };
  showHomeBtn?: boolean;
  showBackBtn?: boolean;
  onPressBackBtn?: () => void;
};

const PageTitleWithBackBtn = ({
  title,
  styles,
  showHomeBtn,
  showBackBtn,
  onPressBackBtn,
}: PageTitleWithBackBtnProps) => {
  const navigation: any = useNavigation();
  return (
    <View
      className="flex-row w-full justify-center items-center px-4 h-[56px]  "
      style={styles?.container}
    >
      {showBackBtn && (
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4">
          <BackButton
            onPress={() => {
              onPressBackBtn ? onPressBackBtn() : navigation.goBack();
            }}
          />
        </View>
      )}
      {showHomeBtn && (
        <TouchableOpacity
          activeOpacity={0.8}
          className="rounded-full flex-row justify-center items-center absolute top-0 right-0 h-[56px]  mr-4 "
          onPress={() => {
            navigation.navigate("lechan", {
              screen: "dashboard",
              params: {
                screen: "Plan",
              },
            });
          }}
        >
          <Home />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default PageTitleWithBackBtn;
