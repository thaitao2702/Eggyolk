import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import RouteItem from "./RouteItem";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import RetailProductItem from "./RetailProductItem";
import ContainerItem from "./ContainerItem";
import FormTextInput from "@/components/form/Input";

type NoteProps = {
  fieldName: string;
  control: any;
  rules?: any;
  status?: string;
};

const Note = ({ fieldName, control, rules, status }: NoteProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name: fieldName,
    control,
    rules,
  });

  const [isShow, setIsShow] = useState(false);

  return (
    <>
      <View className="py-2 shrink-0">
        <View
          className="rounded-[10px] shrink-0"
          style={{ backgroundColor: "#ffffffdb" }}
        >
          <TouchableOpacity
            className="h-[52px] flex-row justify-between items-center px-2.5"
            activeOpacity={0.8}
            onPress={() => setIsShow((prev) => !prev)}
          >
            <Text className="font-bold text-lg text-[#133E87] ">Ghi chú</Text>
            <View
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight width={20} height={20} />
            </View>
          </TouchableOpacity>

          {isShow ? (
            <View className="h-[40px] justify-center w-full px-3 shrink-0 ">
              <FormTextInput
                control={control}
                name={fieldName}
                placeholderTextColor="#A0A0AB"
                ctnClassName="flex-1 "
                className={`rounded-lg h-[28px] border-b border-gray-300 bg-white `}
              />
            </View>
          ) : null}
        </View>
      </View>
    </>
  );
};
export default Note;
