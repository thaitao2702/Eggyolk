import Icons from "@/constants/Icons";
import { useState } from "react";
import { useController } from "react-hook-form";
import { View, TouchableOpacity, Text, Image } from "react-native";
import DatePicker from "react-native-date-picker";
import ModalComponent from "../Modal";

type DatePickerInputProps = {
  name: string;
  control: any;
  rules?: any;
};

const DatePickerInput = ({ name, control, rules }: DatePickerInputProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
  });

  const [isVisible, setIsVisible] = useState(false);
  return (
    <>
      <TouchableOpacity
        className="mt-4 relative"
        onPress={() => {
          setIsVisible(true);
        }}
        activeOpacity={0.8}
      >
        <View className=" bg-[#FAFAFA] h-[52px] flex items-start justify-center rounded-xl px-4 ">
          {field.value ? (
            <Text className="text-base text-[#18181B]">
              {field.value.toLocaleDateString()}
            </Text>
          ) : (
            <Text className="text-[#A0A0AB] text-base">Ngày sinh </Text>
          )}
        </View>
        <View className="absolute top-0 right-0 w-[52px] h-[52px] items-center justify-center">
          <Image source={Icons.Calendar} style={{ width: 18, height: 18 }} />
        </View>
      </TouchableOpacity>

      <ModalComponent
        isVisible={isVisible}
        onClose={() => {
          setIsVisible(false);
        }}
        styles={{
          modalContent: { height: 250 },
          titleContainer: {
            justifyContent: "center",
            borderBottomWidth: 1,
            borderBottomColor: "#F4F4F5",
          },
        }}
        title="Ngày sinh"
      >
        <View className="flex-1 justify-center items-center">
          <DatePicker
            date={field.value || new Date()}
            onDateChange={field.onChange}
            mode="date"
          />
        </View>
      </ModalComponent>
    </>
  );
};

export default DatePickerInput;
