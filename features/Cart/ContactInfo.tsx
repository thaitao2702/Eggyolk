import CustomTextInput from "@/components/TextInput";
import Icons from "@/constants/Icons";
import { View, Image, TextInput, Text, TouchableOpacity } from "react-native";

type ContactInfoProps = {
  label: string;
  onEdit?: () => void;
  error?: string;
  placeHolder?: string;
};

const ContactInfo = ({
  label,
  onEdit,
  error,
  placeHolder,
}: ContactInfoProps) => {
  const isEmpty = !label;
  return (
    <View className="px-6 ">
      <Text className="text-base text-[#18181B] font-semibold py-4">Thông tin nhận hàng</Text>
      <TouchableOpacity
        className="flex flex-row items-center  w-full h-[52px] px-4 bg-[#FAFAFA] rounded-xl border border-[#E4E4E7]"
        style={{ borderColor: error ? "#FFB5A1" : "#E4E4E7" }}
        onPress={onEdit}
      >
        <Text
          className="text-sm  flex-1 font-pregular"
          style={{
            color: isEmpty ? "#A0A0AB" : "#18181B",
          }}
        >
          {isEmpty ? placeHolder || "" : label}
        </Text>
        {onEdit && (
          <Image
            source={Icons.Edit}
            tintColor="#D1D1D6"
            className="w-4 h-4"
            resizeMode="contain"
          />
        )}
      </TouchableOpacity>
      {error && (
        <Text className="mt-2 pl-4 text-[#F04438] text-xs">{error}</Text>
      )}
    </View>
  );
};

export default ContactInfo;
