import {
  View,
  Image,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import ModalComponent, { ModalPropsType } from "./Modal";

export type PopupMessagePropsType = {
  mainBtnText?: string;
  onPressMainBtn?: () => void;
  secondaryBtnText?: string;
  onPressSecondaryBtn?: () => void;
  title: string;
  message: string;
} & Omit<ModalPropsType, "children">;

const PopupMessage = ({
  mainBtnText,
  onPressMainBtn,
  secondaryBtnText,
  onPressSecondaryBtn,
  title,
  message,
  ...modalProps
}: PopupMessagePropsType) => {
  return (
    <ModalComponent
      animationType="fade"
      showCloseBtn={false}
      styles={{
        modalContainer: {
          alignItems: "center",
          justifyContent: "center",
        },
        modalContent: {
          position: "relative",
          height: 'auto',
          width: '80%',
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
        },
      }}
      {...modalProps}
    >
      <TouchableOpacity
        className="p-6 flex flex-column items-center bg-white justify-center rounded-3xl"
        activeOpacity={1}
      >
        <Image
          source={require("../assets/images/logo.png")}
          className="h-10"
          resizeMode="contain"
        />
        <View className="items-center mt-6">
          <Text className="font-semibold text-[#18181B] text-lg">{title}</Text>
          <Text className="text-[#70707B] text-center mt-2">{message}</Text>
        </View>
        {mainBtnText && (
          <TouchableOpacity
            className="bg-[#F75F34] rounded-2xl py-4 justify-center items-center w-full mt-6"
            onPress={() => {
              onPressMainBtn && onPressMainBtn();
            }}
          >
            <Text className=" text-sm font-semibold text-white">
              {mainBtnText}
            </Text>
          </TouchableOpacity>
        )}
        {secondaryBtnText && (
          <TouchableOpacity
            onPress={() => {
              onPressSecondaryBtn && onPressSecondaryBtn();
            }}
            className="py-3.5 mt-2"
          >
            <Text className="text-base font-semibold text-[#F75F34]">
              {secondaryBtnText}
            </Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </ModalComponent>
  );
};

export default PopupMessage;
