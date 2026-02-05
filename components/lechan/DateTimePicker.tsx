import Icons from "@/constants/Icons";
import { useState } from "react";
import { useController } from "react-hook-form";
import { View, TouchableOpacity, Text, Image, StyleSheet } from "react-native";
import DatePicker from "react-native-date-picker";
import ModalComponent from "../Modal";
import cn from "classnames";
import { formatDate, formatDateTime } from "@/utils";

type DatePickerInputProps = {
  name: string;
  control: any;
  rules?: any;
  styles?: any;
  title?: string;
  isRequired?: boolean;
  className?: string;
};

const DateTimePickerInput = ({
  name,
  control,
  rules,
  styles: stylesProp,
  title,
  isRequired = false,
  className = "",
}: DatePickerInputProps) => {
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
        <View className="flex-1 relative">
          <View
            className={cn({
              "text-xs text-[#6E6E6E80] font-bold bg-white h-[30px] flex justify-center px-2 relative":
                true,
              [className]: !!className,
            })}
            style={[
              {
                borderWidth: 2,
                borderColor: error ? "#FFB5A1" : "#133E87",
                borderRadius: 10,
              },
            ]}
          >
            <View
              style={[
                {
                  alignSelf: "flex-start",
                  paddingLeft: 8,
                  paddingRight: 8,
                  backgroundColor: "white",
                  position: "absolute",
                  height: 16,
                  justifyContent: "center",
                  top: -10,
                  left: 16,
                  zIndex: 10,
                },
                stylesProp?.titleCtn,
              ]}
            >
              <Text
                style={[
                  {
                    color: "black",
                    fontSize: 12,
                    fontWeight: "bold",
                  },
                  stylesProp?.title,
                ]}
              >
                {title}
                {isRequired && <Text className="text-[#F04438]">*</Text>}
              </Text>
            </View>
            <Text>{field.value ? formatDateTime(field.value) : ""}</Text>
          </View>
          {error && error?.message && (
            <Text className="mt-1 pl-4 text-[#F04438]">{error?.message}</Text>
          )}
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
        title={title}
      >
        <View className="flex-1 justify-center items-center">
          <DatePicker
            date={field.value || new Date()}
            onDateChange={field.onChange}
            mode="datetime"
            locale="vi-VN"
          />
        </View>
      </ModalComponent>
    </>
  );
};

export default DateTimePickerInput;

const styles = StyleSheet.create({
  ctn: {
    borderRadius: 8,
  },
  dropdown: {
    height: 30,
    borderRadius: 10,
    borderColor: "#133E87",
    borderWidth: 2,
    paddingLeft: 8,
  },
  icon: {
    marginRight: 5,
  },
  placeholderStyle: {
    fontSize: 14,
    color: "white",
  },
  selectedTextStyle: {
    fontSize: 14,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
});
