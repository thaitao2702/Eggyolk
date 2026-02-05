import { ChevronRight } from "@/components/SVGIcons";
import { useState } from "react";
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
  getTruckTypeApi,
  getWareHouseApi,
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
};

const RetailProductItem = ({
  updateType,
  onDeleteRoute,
  fieldName,
  rules,
  status = "",
  index,
  onOpenDateSelector,
  onChangeContainerType,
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
  const isFieldEditable = isCreate || !["0", "1", "2", "3"].includes(status);

  return (
    <View className="py-2 ">
      <View className="rounded-[10px]" style={{ backgroundColor: "#ffffffdb" }}>
        <TouchableOpacity
          className="h-[52px] flex-row justify-between items-center px-2.5"
          activeOpacity={0.8}
          onPress={() => setIsShowDetail((prev) => !prev)}
        >
          <Text className="font-bold text-lg text-[#133E87] ">
            Chi tiết hàng lẻ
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
          <View className="pb-2">
            <HeightProvider>
              <View className="flex-row">
                <View className="px-3.5 py-2 ">
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Tên hàng
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Số kiện
                  </Title>
                  <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                    Mã kho nhập
                  </Title>
                </View>

                <View className="pr-3.5 py-2 flex-1">
                  <FieldValue>
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.cargoName`}
                      placeholderTextColor="#A0A0AB"
                      className={`rounded-lg h-[28px] ${
                        isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                      }`}
                      editable={isFieldEditable}
                      rules={{
                        required: "Vui lòng điền tên hàng",
                      }}
                      ctnClassName="w-full"
                    />
                  </FieldValue>
                  <FieldValue>
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.numPackages`}
                      placeholderTextColor="#A0A0AB"
                      className={`rounded-lg h-[28px] ${
                        isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                      }`}
                      editable={isFieldEditable}
                      rules={{
                        required: "Vui lòng điền số kiện",
                      }}
                      ctnClassName="w-full"
                    />
                  </FieldValue>
                  <FieldValue>
                    <AsyncDropdownSelectionField
                      name={`${fieldName}.warehouse`}
                      control={control}
                      fetchItems={getWareHouseApi}
                      onSelect={(val) => {}}
                      disabled={!isFieldEditable}
                    />
                  </FieldValue>
                </View>
              </View>
              <View className="flex-row px-3 gap-2">
                <View className="flex-1">
                  <Text className="mb-2">Trọng lượng (kg)</Text>
                  <FormTextInput
                    control={control}
                    name={`${fieldName}.weight`}
                    placeholderTextColor="#A0A0AB"
                    className={`rounded-lg h-[28px] ${
                      isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                    }`}
                    editable={isFieldEditable}
                    rules={{
                      required: "Vui lòng điền trọng lượng",
                    }}
                  />
                </View>
                <View className="flex-1">
                  <Text className="mb-2">Thể tích (CBM)</Text>
                  <FormTextInput
                    control={control}
                    name={`${fieldName}.volume`}
                    placeholderTextColor="#A0A0AB"
                    className={`rounded-lg h-[28px] ${
                      isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                    }`}
                    editable={isFieldEditable}
                    rules={{
                      required: "Vui lòng điền thể tích",
                    }}
                  />
                </View>
              </View>
              <View className="px-3 mt-2 mb-2">
                <Text>Kích thước (DxRxC)</Text>
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.length`}
                      placeholderTextColor="#A0A0AB"
                      className={`rounded-lg h-[28px] ${
                        isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                      }`}
                      editable={isFieldEditable}
                      rules={{
                        required: "Vui lòng điền độ dài",
                      }}
                    />
                  </View>
                  <View className="flex-1">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.width`}
                      placeholderTextColor="#A0A0AB"
                      className={`rounded-lg h-[28px] ${
                        isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                      }`}
                      editable={isFieldEditable}
                      rules={{
                        required: "Vui lòng điền độ rộng",
                      }}
                    />
                  </View>
                  <View className="flex-1">
                    <FormTextInput
                      control={control}
                      name={`${fieldName}.height`}
                      placeholderTextColor="#A0A0AB"
                      className={`rounded-lg h-[28px] ${
                        isFieldEditable ? "bg-white" : "bg-[#e5e7eb]"
                      }`}
                      editable={isFieldEditable}
                      rules={{
                        required: "Vui lòng điền chiều cao",
                      }}
                    />
                  </View>
                </View>
              </View>
              <View className="flex-row px-3">
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Loại xe
                </Title>
                <FieldValue style={{ marginLeft: 8, flex: 1 }}>
                  <AsyncDropdownSelectionField
                    name={`${fieldName}.truckType`}
                    control={control}
                    fetchItems={getTruckTypeApi}
                    onSelect={(val) => {}}
                    disabled={!isFieldEditable}
                  />
                </FieldValue>
              </View>
            </HeightProvider>
            <View className="flex-row justify-end mt-2">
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

export default RetailProductItem;
