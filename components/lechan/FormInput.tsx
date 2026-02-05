import {
  TextInput,
  TextInputProps,
  Text,
  TouchableOpacity,
  Image,
  StyleProp,
  ViewStyle,
  TextStyle,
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
  title?: string;
  ctnClassName?: string;
  styles?: {
    titleCtn?: StyleProp<ViewStyle>;
    title?: StyleProp<TextStyle>;
  };
};

const FormTextInput = ({
  name,
  control,
  title,
  rules,
  inputType = TextInputType.TEXT,
  showClearBtn = false,
  prefix,
  className = "",
  ctnClassName = "",
  isRequired = false,
  placeholder,
  style: styleProp,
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
        <View className="relative mt-4 ">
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
                top: -8,
                left: 30,
                zIndex: 10,
              },
              styles?.titleCtn,
            ]}
          >
            <Text
              className="text-[#6E6E6E] text-[10px] font-bold"
              style={styles?.title}
            >
              {title || name}
            </Text>
          </View>
          <TextInput
            className={cn(
              "text-xs text-[#6E6E6E80] font-bold bg-white h-[50px] flex items-center justify-center px-7",
              className
            )}
            value={field.value || ""}
            secureTextEntry={!isShowPwd}
            placeholderTextColor="#A0A0AB"
            onChangeText={field.onChange}
            style={[
              {
                borderWidth: 2,
                borderColor: error ? "#FFB5A1" : "#C2C2C2",
                borderRadius: 20,
              },
              styleProp,
            ]}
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
        <View className={cn("relative mt-4 flex-shrink-0 ", ctnClassName)}>
          {prefix && prefix}
          <View
            style={[{
              alignSelf: "flex-start",
              paddingLeft: 8,
              paddingRight: 8,
              backgroundColor: "white",
              position: "absolute",
              height: 18,
              justifyContent: "center",
              top: -8,
              left: 30,
              zIndex: 10,
            }, styles?.titleCtn]}
          >
            <Text className="text-[#6E6E6E] text-[10px] font-bold" style={styles?.title}>
              {title || name}
            </Text>
          </View>
          <TextInput
            className={cn({
              "text-xs text-[#6E6E6E80] font-bold bg-white h-[50px] items-center justify-center px-7 ":
                true,
              ["pr-[50px]"]: showClearBtn,
              [className]: !!className,
            })}
            value={field.value}
            placeholderTextColor="#A0A0AB"
            onChangeText={field.onChange}
            style={[
              {
                borderWidth: 2,
                borderColor: error ? "#FFB5A1" : "#C2C2C2",
                borderRadius: 20,
              },
              styleProp,
            ]}
            placeholder={isRequired ? `${placeholder} *` : placeholder}
            {...textInputProps}
          />
          {showClearBtn && (
            <View
              className={cn(
                "h-[50px] w-[50px] absolute right-0 top-0 flex items-center justify-center"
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
        <Text className="mt-1 pl-4 text-[#F04438]">{error?.message}</Text>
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
