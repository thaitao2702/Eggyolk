import AntDesign from "@expo/vector-icons/AntDesign";
import { useController } from "react-hook-form";
import { TextInput, View, Text, TouchableOpacity } from "react-native";

type AddressSelectInputProps = {
  name: string;
  control: any;
  rules?: any;
  onPress: () => void;
  placeHolder?: string;
};

const AddressSelectInput = ({
  name,
  control,
  rules,
  onPress,
  placeHolder,
}: AddressSelectInputProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
  });
  return (
    <>
      <TouchableOpacity
        className="text-base mt-4 text-[#18181B]] bg-[#FAFAFA] h-[52px] flex-row items-center  justify-between rounded-xl px-4 "
        style={{ borderWidth: 1, borderColor: error ? "#FFB5A1" : "#E4E4E7" }}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text
          className="text-base text-[#18181B] truncate"
          style={{
            color: field.value ? "#18181B" : "#A0A0AB",
          }}
          numberOfLines = {1}
        >
          {field.value ? field.value : placeHolder}
        </Text>
        <AntDesign name="down" size={16} color="#A0A0AB" />
      </TouchableOpacity>
      {error && error?.message && (
        <Text className="p-4 text-[#F04438]">{error?.message}</Text>
      )}
    </>
  );
};

export default AddressSelectInput;
