import { View, Text, StyleProp, ViewProps, ViewStyle } from "react-native";
import BackButton from "./buttons/BackButton";
import { useNavigation } from "@react-navigation/native";

type PageTitleWithBackBtnProps = {
  title: string;
  styles?: {
    container?: StyleProp<ViewStyle>;
  };
};

const PageTitleWithBackBtn = ({ title, styles }: PageTitleWithBackBtnProps) => {
  const navigation = useNavigation();
  return (
    <View
      className="flex-row w-full justify-center items-center px-6 h-[56px] border-b border-[#F4F4F5] bg-white"
      style={styles?.container}
    >
      <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-6">
        <BackButton
          onPress={() => {
            navigation.goBack();
          }}
        />
      </View>
      <Text className="text-lg text-[#3F3F46] font-semibold">{title}</Text>
    </View>
  );
};

export default PageTitleWithBackBtn;
