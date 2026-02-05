import {
  View,
  Image,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import ModalComponent, { ModalPropsType } from "./Modal";
import { Modal } from "react-native-paper";

export enum ModalType {
  Success = "success",
  Error = "error",
}

export type PopupModalPropsType = {
  mainBtnText?: string;
  onPressMainBtn?: () => void;
  secondaryBtnText?: string;
  onPressSecondaryBtn?: () => void;
  title: string;
  message: string;
  modalType?: ModalType;
} & Omit<ModalPropsType, "children">;

const PopupModal = ({
  mainBtnText,
  onPressMainBtn,
  secondaryBtnText,
  onPressSecondaryBtn,
  title,
  message,
  modalType = ModalType.Success,
  ...modalProps
}: PopupModalPropsType) => {
  return (
    <ModalComponent
      animationType="fade"
      {...modalProps}
      showCloseBtn={false}
      styles={{
        modalContent: {
          height: "auto",
          borderTopRightRadius: 0,
          borderTopLeftRadius: 0,
          backgroundColor: "transparent",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        },
        modalContainer:{
          justifyContent: "center",
          alignItems: "center",
        }
      }}
    >
      <TouchableOpacity
        className="w-4/5 p-6 flex flex-column items-center bg-white justify-center rounded-3xl"
        activeOpacity={1}
      >
        <Image
          source={require("../assets/images/icons/big-success.png")}
          resizeMode="contain"
          style={{ width: 120, height: 120, aspectRatio: "1" }}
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

export default PopupModal;
