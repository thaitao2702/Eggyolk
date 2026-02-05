import FormTextInput, { FormPhoneInput } from "@/components/form/Input";
import { isValidPhoneNumber } from "@/utils/validator";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { TextInput, View, TouchableOpacity, Text } from "react-native";

type ContactInfoEditProps = {
  name: string;
  phone: string;
  onEdit?: (params: { name: string; phone: string }) => void;
};

type ContactInfoFormDataType = {
  name: string;
  phone: string;
};

const ContactInfoEdit = ({ name, phone, onEdit }: ContactInfoEditProps) => {
  const form = useForm<ContactInfoFormDataType>({
    defaultValues: {
      name,
      phone,
    },
  });

  const { control, handleSubmit } = form;

  const onSubmit = (data: ContactInfoFormDataType) => {
    onEdit && onEdit(data);
  };

  return (
    <FormProvider {...form}>
      <View className=" w-full px-6">
        <FormTextInput
          control={control}
          name="name"
          placeholder="Tên"
          placeholderTextColor="#A0A0AB"
          className="text-base mt-2 text-[#3F3F46]  bg-[#FAFAFA] rounded-xl px-4  py-3.5  w-full"
        />
        <FormPhoneInput
          control={control}
          name="phone"
          placeholder="Số điện thoại"
          placeholderTextColor="#A0A0AB"
          keyboardType="phone-pad"
          rules={{
            validate: (value: string) =>
              !value ||
              isValidPhoneNumber("+84" + value) ||
              "Số điện thoại không hợp lệ",
          }}
        />
        <TouchableOpacity
          className="bg-[#F75F34] rounded-2xl py-3.5 justify-center items-center m-6"
          onPress={handleSubmit(onSubmit)}
        >
          <Text className=" text-sm text-white">Lưu</Text>
        </TouchableOpacity>
      </View>
    </FormProvider>
  );
};

export default ContactInfoEdit;
