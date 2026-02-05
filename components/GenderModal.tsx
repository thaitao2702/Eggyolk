import { Text, TouchableOpacity, View } from "react-native";
import ModalComponent, { ModalPropsType } from "./Modal";
import { genderData } from "@/mock";
import { useState } from "react";
import { GenderType } from "@/interface";
import RadioButton from "react-native-animated-radio-button";
import { GenderOptions } from "@/constants/Gender";

type GenderModalPropsType = {
  selectedGender?: GenderType;
  onSubmit: (gender: GenderType | undefined) => void;
} & Omit<ModalPropsType, "children">;

const GenderModal = ({
  selectedGender,
  isVisible,
  onClose,
  onSubmit,
  ...restProps
}: GenderModalPropsType) => {
  const [gender, setGender] = useState<GenderType | undefined>(selectedGender);
  return (
    <ModalComponent
      showCloseBtn={false}
      title="Giới tính"
      isVisible={isVisible}
      onClose={() => {
        onClose && onClose();
        onSubmit && onSubmit(gender);
      }}
      {...restProps}
    >
      {isVisible && (
        <View className="px-6">
          {Object.entries(GenderOptions).map(([_gender, { name }]) => {
            const isActive = _gender === gender;
            return (
              <TouchableOpacity
                onPress={() => setGender(_gender as GenderType)}
                className="flex-row justify-between items-center h-[56px] border-b border-[#F4F4F5]"
                key={_gender}
                activeOpacity={0.8}
              >
                <Text className="text-base text-[#3F3F46]">{name}</Text>

                <RadioButton
                  style={{
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: isActive ? "#F75F34" : "#E4E4E7",
                    width: 20,
                    height: 20,
                  }}
                  innerBackgroundColor="#F75F34"
                  innerContainerStyle={{
                    height: 14,
                    width: 14,
                    borderRadius: 7,
                  }}
                  isActive={isActive}
                  onPress={(isActive: boolean) => {
                    setGender(_gender as GenderType);
                  }}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ModalComponent>
  );
};

export default GenderModal;
