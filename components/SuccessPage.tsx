import {
  View,
  Image,
  Text,
  StatusBar,
  Touchable,
  TouchableOpacity,
} from "react-native";
import MainButton from "./buttons/MainButton";

type SuccessPageProps = {
  title: string;
  description?: React.ReactNode;
  mainButtonTitle?: string;
  onPressMainButton?: () => void;
  secondaryButtonTitle?: string;
  onPressSecondaryButton?: () => void;
};

const SuccessPage = ({
  title,
  description,
  mainButtonTitle,
  onPressMainButton,
  secondaryButtonTitle,
  onPressSecondaryButton,
}: SuccessPageProps) => {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <StatusBar backgroundColor="white" />
      <Image
        source={require("../assets/images/icons/big-success.png")}
        resizeMode="contain"
        style={{ width: 120, height: 120, aspectRatio: "1" }}
      />
      <Text className="text-lg mt-4 font-semibold ">{title}</Text>
      {description}
      {mainButtonTitle && (
        <View className="mt-6 w-full">
          <MainButton
            title={mainButtonTitle}
            onPress={() => onPressMainButton && onPressMainButton()}
          />
        </View>
      )}
      {secondaryButtonTitle && (
        <View className="mt-6 w-full items-center justify-center">
          <TouchableOpacity
            onPress={() => onPressSecondaryButton && onPressSecondaryButton()}
          >
            <Text className="text-[#70707B] font-semibold">
              {secondaryButtonTitle}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default SuccessPage;
