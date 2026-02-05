import { useController } from "react-hook-form";
import { TouchableOpacity, View, Text, StyleProp } from "react-native";

type TimeSelectorProps = {
  onPress: () => void;
  name: string;
  control: any;
  disabled?: boolean;
  ctnStyle?: StyleProp<any>;
  getTime?: (input: string | Date) => string;
};

export const formatDateTime = (input: string | Date) => {
  const date = typeof input === "string" ? new Date(input) : input;
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hour = date.getHours().toString().padStart(2, "0");
  const minute = date.getMinutes().toString().padStart(2, "0");
  const second = date.getSeconds().toString().padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

const TimeSelector = ({
  onPress,
  name,
  control,
  disabled = false,
  ctnStyle,
  getTime = formatDateTime,
}: TimeSelectorProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  console.log('time', field.value)
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      activeOpacity={disabled ? 1 : 0.8}
      disabled={disabled}
      style={ctnStyle}
    > 
      <View
        className={`bg-white h-[28px] flex justify-center px-2 rounded-[8px] border border-[#ccc] ${
          disabled ? "bg-gray-200" : ""
        }`}
      >
        <Text className={disabled ? "text-gray-400" : ""}>
          {field.value ? getTime(field.value) : ""}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default TimeSelector;
