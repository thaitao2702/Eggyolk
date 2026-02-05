import CustomButton from "@/components/CustomButton";
import ModalComponent, { ModalPropsType } from "@/components/Modal";
import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput } from "react-native";

type NoteModalPropsType = Omit<ModalPropsType, "children"> & {
  value?: string;
  onChange?: (text: string) => void;
  onSubmit?: (text: string) => void;
};

const NoteModal = (props: NoteModalPropsType) => {
  const { onChange, value: valueProp = '', onClose, onSubmit, ...restProps } = props;
  const focusRef = useRef<any>();
  const [value, setValue] = useState(valueProp);

  return (
    <ModalComponent
      styles={{
        modalContent: {
          height: "auto",
          width: "80%",
          borderRadius: 18,
          position: "relative",
        },
        modalContainer: {
          alignItems: "center",
          justifyContent: "center",
        },
        titleContainer: {
          justifyContent: "center",
          backgroundColor: "blue",
          height: 200,
        },
      }}
      onShow={() => {
        if (focusRef.current) focusRef.current.focus();
      }}
      onClose={onClose}
      {...restProps}
    >
      <View className="bg-white p-6 pt-0">
        <View className="justify-center items-center h-[56px] border-b border-[#F4F4F5]">
          <Text className="text-[#3F3F46] text-lg font-semibold">Ghi chú</Text>
        </View>
        <TextInput
          multiline
          numberOfLines={4}
          style={{
            borderWidth: 1,
            borderColor: "#A0A0AB",
            borderRadius: 12,
            marginTop: 24,
            padding: 16,
            backgroundColor: "#FAFAFA",
            textAlignVertical: "top",
          }}
          value={value}
          onChangeText={(text) => setValue(text)}
          ref={focusRef}
        />
        <CustomButton
          onPress={() => {
            console.log('onSubmit', onSubmit);
            if (onSubmit) onSubmit(value);
            else onClose();
          }}
          className="mt-6"
        >
          <Text className="text-white">Lưu</Text>
        </CustomButton>
      </View>
    </ModalComponent>
  );
};

export default NoteModal;
