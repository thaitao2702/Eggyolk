import { View, Image, Text } from "react-native";

type SuccessModalProps = {
  isOpen: boolean;
  title: string;
};

const SuccessModal = ({ isOpen, title }: SuccessModalProps) => {
  return (
    <View className="flex-1 absolute top-0 left-0 w-full h-full z-20">
      <Image
        source={require("../assets/images/icons/big-success.png")}
        resizeMode="contain"
        style={{ width: 120, height: 120, aspectRatio: "1" }}
      />

      <Text className="text-lg mt-4 font-semibold ">{title}</Text>
    </View>
  );
};

export default SuccessModal;
