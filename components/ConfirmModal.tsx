import { StyleProp, View, ViewStyle } from "react-native";
import ModalComponent, { ModalPropsType } from "./Modal";
import MainButton, { MainButtonPropsType } from "./buttons/MainButton";

export type ConfirmModalPropsType = {
  mainBtnTitle?: string;
  isLoadingMainBtn?: boolean;
  mainBtnStyle?: StyleProp<ViewStyle>;
  onPressMainBtn?: () => void;
  secondaryBtnTitle?: string;
  mainBtnProps?: Partial<MainButtonPropsType>;
  isLoadingSecondaryBtn?: boolean;
  onPressSecondaryBtn?: () => void;
} & ModalPropsType;

const ConfirmModal = ({
  mainBtnTitle,
  isLoadingMainBtn,
  onPressMainBtn,
  secondaryBtnTitle,
  isLoadingSecondaryBtn,
  onPressSecondaryBtn,
  mainBtnStyle,
  children,
  mainBtnProps = {},
  ...restProps
}: ConfirmModalPropsType) => {
  return (
    <ModalComponent
      showCloseBtn={false}
      styles={{
        modalContent: {
          height: "auto",
          width: "80%",
          borderRadius: 24,
          borderTopRightRadius: 24,
          borderTopLeftRadius: 24,
          position: "relative",
        },
        modalContainer: {
          alignItems: "center",
          justifyContent: "center",
        },
        titleContainer: {
          alignItems: "center",
          justifyContent: "center",
          height: 56,
          borderTopRightRadius: 24,
          borderTopLeftRadius: 24,
        },
        title: {
          color: "#18181B",
        },
      }}
      {...restProps}
    >
      {children}
      <View className="flex flex-row px-6 pb-6">
        {secondaryBtnTitle && onPressSecondaryBtn && (
          <MainButton
            title={secondaryBtnTitle}
            onPress={() => onPressSecondaryBtn()}
            isLoading={isLoadingSecondaryBtn}
            className="flex-1 mr-3"
            style={{
              backgroundColor: "white",
            }}
            rippleColor="#FFDBD1"
            textStyle={{ color: "#70707B", fontSize: 16, fontWeight: 400 }}
          />
        )}
        {mainBtnTitle && onPressMainBtn && (
          <MainButton
            title={mainBtnTitle}
            onPress={() => {
              onPressMainBtn();
            }}
            className="flex-1"
            textStyle={{ fontSize: 16, fontWeight: 400 }}
            isLoading={isLoadingMainBtn}
            style={mainBtnStyle}
            {...mainBtnProps}
          />
        )}
      </View>
    </ModalComponent>
  );
};

export default ConfirmModal;
