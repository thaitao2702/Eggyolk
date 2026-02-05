import AntDesign from "@expo/vector-icons/AntDesign";
import { TouchableOpacity, Text, View } from "react-native";

type NavigationButtonProps = {
  title: string;
  onPress: () => void;
  isDisabled?: boolean;
  icon?: React.ReactNode;
};

const NavigationButton = ({
  icon,
  title,
  onPress,
  isDisabled,
}: NavigationButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className="bg-white h-[44px] rounded-xl flex-row items-center justify-between"
    >
      {icon}
      <Text className="text-[#3F3F46] flex-1 text-sm px-4">
        {title}
      </Text>

      <View className="w-[44px] h-[44px] items-center justify-center">
        <AntDesign name="right" size={14} color="#3F3F46" />
      </View>
    </TouchableOpacity>
  );
};

export default NavigationButton;
