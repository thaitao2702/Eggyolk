import {
  TextInput,
  TextInputProps,
  Text,
  TouchableOpacity,
  Image,
  StyleProp,
} from "react-native";
import { useController, useFormContext } from "react-hook-form";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Close } from "../SVGIcons";
import cn from "classnames";

export enum TextInputType {
  TEXT,
  EMAIL,
  PASSWORD,
}

type FormTextInputProps = TextInputProps & {
  name: string;
  control: any;
  rules?: any;
  inputType?: TextInputType;
  showClearBtn?: boolean;
  prefix?: React.ReactNode;
  isRequired?: boolean;
  ctnClassName?: string;
  styles?: {
    input?: StyleProp<any>;
  };
};

const FormTextInput = ({
  name,
  control,
  rules,
  inputType = TextInputType.TEXT,
  showClearBtn = false,
  prefix,
  className = "",
  ctnClassName = "",
  isRequired = false,
  placeholder,
  styles,
  ...textInputProps
}: FormTextInputProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
  });

  const { resetField } = useFormContext();

  const [isShowPwd, setIsShowPwd] = useState(false);

  return (
    <>
      {inputType === TextInputType.PASSWORD ? (
        <View>
          <TextInput
            className={cn(
              "text-base text-[#18181B] bg-[#FAFAFA] h-[52px] flex items-center justify-center border border-[#e4e4e4] rounded-xl px-4",
              className
            )}
            value={field.value || ""}
            secureTextEntry={!isShowPwd}
            placeholderTextColor="#A0A0AB"
            onChangeText={field.onChange}
            style={{
              borderWidth: 1,
              borderColor: error ? "#FFB5A1" : "#e4e4e4",
            }}
            placeholder={isRequired ? `${placeholder} *` : placeholder}
            {...textInputProps}
          />
          <TouchableOpacity
            className="absolute top-0 right-0 h-[52px] w-[52px] items-center justify-center "
            onPress={() => setIsShowPwd((prev) => !prev)}
          >
            <Ionicons
              name={isShowPwd ? "eye" : "eye-off"}
              size={24}
              color="#A0A0AB"
            />
          </TouchableOpacity>
        </View>
      ) : (
        <View
          className={cn({
            "relative flex-wrap": true,
            ["pr-[52px]"]: showClearBtn,
            [ctnClassName]: !!ctnClassName,
          })}
        >
          {prefix && prefix}
          <TextInput
            className={cn({
              "text-base text-[#18181B] h-[52px] flex items-center justify-center border border-[#e4e4e4] rounded-xl px-4 w-full":
                true,
              ["pr-[52px]"]: showClearBtn,
            })}
            value={field.value?.toString() || ""}
            placeholderTextColor="#A0A0AB"
            onChangeText={field.onChange}
            style={[
              {
                borderWidth: 1,
                borderColor: error ? "#FFB5A1" : "#e4e4e4",
                backgroundColor: textInputProps?.editable
                  ? "bg-[#FAFAFA]"
                  : "bg-[#e5e7eb]",
              },
              styles?.input,
            ]}
            placeholder={isRequired ? `${placeholder} *` : placeholder}
            {...textInputProps}
          />
          {showClearBtn && (
            <View
              className={cn(
                "h-[52px] w-[52px] absolute right-0 top-0 flex items-center justify-center"
              )}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                className="w-5 h-5 flex items-center justify-center rounded-full bg-[#e4e4e4]"
                onPress={() => {
                  resetField(name);
                }}
              >
                <Close />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {error && error?.message && (
        <Text className="mt-2 pl-4 text-[#F04438] w-full">{error?.message}</Text>
      )}
    </>
  );
};

type FormPhoneInputProps = FormTextInputProps;

export const FormPhoneInput = ({
  prefix,
  className,
  ...restProps
}: FormPhoneInputProps) => {
  return (
    <FormTextInput
      {...restProps}
      className={cn(className, "pl-[80px] text-[#18181B]")}
      prefix={
        <View className="flex absolute left-0 top-0 z-10 flex-row h-[52px] pl-4 items-center">
          <Image
            source={require("../../assets/images/icons/country/Vietnam.png")}
            className="h-6 w-6"
            resizeMode="contain"
          />
          <Text className="font-bold ml-2 text-base">+84</Text>
        </View>
      }
    />
  );
};

export default FormTextInput;
