import { useController } from "react-hook-form";
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
  StyleSheet,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";

type FormSelectorProps = {
  data: any[];
  name: string;
  control: any;
  rules?: any;
  showClearBtn?: boolean;
  prefix?: React.ReactNode;
  isRequired?: boolean;
  title?: string;
  ctnClassName?: string;
  styles?: {
    titleCtn?: StyleProp<ViewStyle>;
    title?: StyleProp<TextStyle>;
  };
  editable?: boolean;
};

const FormSelector = ({
  data,
  name,
  control,
  title,
  rules,
  showClearBtn = false,
  prefix,
  isRequired = false,
  styles: stylesProp,
  editable = true,
}: FormSelectorProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
  });
  return (
    <View className="flex-1 relative mt-4 flex-shrink-0">
      <View
        style={[
          {
            alignSelf: "flex-start",
            paddingLeft: 8,
            paddingRight: 8,
            backgroundColor: "white",
            position: "absolute",
            height: 18,
            justifyContent: "center",
            top: -8,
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
          {title} {isRequired && <Text className="text-[#F04438]">*</Text>}
        </Text>
      </View>
      <Dropdown
        data={data}
        maxHeight={300}
        labelField="label"
        valueField="value"
        value={field.value || ""}
        onChange={field.onChange}
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        inputSearchStyle={styles.inputSearchStyle}
        iconStyle={styles.iconStyle}
        containerStyle={styles.ctn}
        iconColor="#133E87"
        disable={!editable}
      />
      {error && error?.message && (
        <Text className="mt-1 pl-4 text-[#F04438]">{error?.message}</Text>
      )}
    </View>
  );
};

export default FormSelector;

const styles = StyleSheet.create({
  ctn: {
    borderRadius: 8,
  },
  dropdown: {
    height: 40,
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
