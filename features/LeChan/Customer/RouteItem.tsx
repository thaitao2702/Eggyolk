import { ChevronRight } from "@/components/SVGIcons";
import { useState, useEffect } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { RouteType } from "./type";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { HeightProvider } from "@/components/HeightContextProvider";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import { AsyncDropdownSelectionField } from "@/components/lechan/AsyncDropdownSelection";
import {
  getContainerTypeApi,
  getRouteApi,
  getShippingLineApi,
} from "@/providers/SelectionContext";
import FormTextInput from "@/components/form/Input";
import TimeSelector from "@/components/lechan/TimeSelector";

type RouteItemProps = {
  updateType: "create" | "update";
  onDeleteRoute?: (index: number) => void;
  fieldName: string;
  rules?: any;
  status?: string;
  onOpenDateSelector?: (fieldName: string) => void;
  index: number;
  onChangeContainerType?: (value: any) => void;
  importType: string;
};

const RouteItem = ({
  updateType,
  onDeleteRoute,
  fieldName,
  rules,
  status = "",
  index,
  onOpenDateSelector,
  onChangeContainerType: onChangeContainerTypeProp,
  importType
}: RouteItemProps) => {
  const [isShowDetail, setIsShowDetail] = useState(false);
  const { resetField, getValues, setValue, control } = useFormContext();
  const {
    field,
    fieldState: { error },
  } = useController({
    name: fieldName,
    control,
    rules,
  });
  const isCreate = updateType === "create";
  const isUpdate = updateType === "update";
  const isQuantityEditable = isCreate || ["0", "5", "4"].includes(status);
  const isFieldEditable = isCreate || !["0", "1", "2", "3"].includes(status);
  const route = useWatch({ name: `${fieldName}.route`, control });
  const containerCode = useWatch({ name: "containerCode", control });

  const [isOddType, setIsOddType] = useState(false);

  // Trigger validation when containerCode or isOddType changes
  useEffect(() => {
    if (isOddType) {
      // Force revalidation of the quantity field
      const currentQuantity = getValues(`${fieldName}.quantity`);
      setValue(`${fieldName}.quantity`, currentQuantity, { shouldValidate: true });
    }
  }, [containerCode, isOddType, fieldName, getValues, setValue]);

  const onChangeContainerType = (val: any) => {
    console.log("onChangeContainerType", JSON.stringify(val));
    const newCode = val?.code;
    const isOdd = newCode === "odd";
    setIsOddType(isOdd);
    
    // Call the parent callback if provided
    if (onChangeContainerTypeProp) {
      onChangeContainerTypeProp({ ...val, isOddType: isOdd });
    }
  };

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text
            className="font-bold text-lg text-[#133E87] flex-1"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {route
              ? typeof route === "string"
                ? route
                : route?.name
              : "Chi tiết tuyến đường"}
          </Text>
          <View className="flex-row items-center">
            <View
              style={{
                transform: [{ rotate: isShowDetail ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight width={20} height={20} />
            </View>
          </View>
        </TouchableOpacity>
        {isShowDetail && (
          <View>
            <HeightProvider>
              <View className="flex-row">
                <View className="px-3.5 py-2 ">
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="quantity"
                  >
                    Số lượng
                  </Title>
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="container"
                  >
                    Loại container(*)
                  </Title>
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="route"
                  >
                    Tuyến đường
                  </Title>
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="packageTime"
                  >
                    Trả hàng
                  </Title>
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="contact"
                  >
                    Người liên hệ
                  </Title>
                  <Title
                    styles={{ textStyle: { fontWeight: "normal" } }}
                    fieldName="note"
                  >
                    Ghi chú
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue fieldName="quantity">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.quantity`}
                      placeholderTextColor="#A0A0AB"
                      className="rounded-lg h-[28px] px-2"
                      editable={isQuantityEditable}
                      ctnClassName="w-full"
                      rules={{
                        validate: (value: string | number) => {
                          if (isOddType && importType === "export") {
                            const containerCodeArray = containerCode || [];
                            const quantity = parseInt(value?.toString() || "0");
                            if (quantity !== containerCodeArray.length) {
                              return `Số lượng phải bằng số lượng cont khai báo`;
                            }
                          }
                          return true;
                        }
                      }}
                    />
                  </FieldValue>
                  <FieldValue fieldName="container">
                    <AsyncDropdownSelectionField
                      name={`${fieldName}.container`}
                      control={control}
                      fetchItems={getContainerTypeApi}
                      onSelect={(val) => onChangeContainerType(val)}
                      disabled={!isFieldEditable}
                      rules={{
                        required: "Vui lòng điền loại container",
                      }}
                    />
                  </FieldValue>
                  <FieldValue fieldName="route">
                    <AsyncDropdownSelectionField
                      name={`${fieldName}.route`}
                      control={control}
                      fetchItems={getRouteApi}
                      onSelect={() => {}}
                      disabled={!isFieldEditable}
                    />
                  </FieldValue>
                  <FieldValue fieldName="packageTime">
                    <TimeSelector
                      name={`${fieldName}.packageTime`}
                      onPress={() => {
                        onOpenDateSelector?.(`${fieldName}.packageTime`);
                      }}
                      ctnStyle={{ width: "100%" }}
                      control={control}
                      disabled={!isFieldEditable}
                    />
                  </FieldValue>
                  <FieldValue fieldName="contact">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.contact`}
                      className="rounded-lg h-[28px] px-2"
                      placeholderTextColor="#A0A0AB"
                      editable={isQuantityEditable}
                      ctnClassName="w-full"
                    />
                  </FieldValue>
                  <FieldValue fieldName="note">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.note`}
                      className="rounded-lg h-[28px] px-2"
                      placeholderTextColor="#A0A0AB"
                      editable={isQuantityEditable}
                      ctnClassName="w-full"
                    />
                  </FieldValue>
                </View>
              </View>
            </HeightProvider>
            <View className="flex-row justify-end pb-2">
              <TouchableOpacity
                onPress={() => {
                  onDeleteRoute?.(index);
                }}
                style={{
                  backgroundColor: "#BA1A1A",
                  height: 32,
                  marginRight: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  width: 86,
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white">Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default RouteItem;
