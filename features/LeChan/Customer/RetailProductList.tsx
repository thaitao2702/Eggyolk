import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import RouteItem from "./RouteItem";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import RetailProductItem from "./RetailProductItem";

type RouteListProps = {
  fieldName: string;
  control: any;
  rules?: any;
  status?: string;
};

const RetailProductList = ({
  fieldName,
  control,
  rules,
  status,
}: RouteListProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name: fieldName,
    control,
    rules,
  });

  const [isVisibleDatePicker, setIsVisibleDatePicker] = useState(false);
  const [selectedDateField, setSelectedDateField] = useState("");
  const { resetField, getValues, setValue } = useFormContext();
  const [isShowList, setIsShowList] = useState(true);
  const onAdd = () => {
    const currentRoutes = getValues(fieldName) || [];
    setValue(fieldName, [...currentRoutes, { updateType: "create" }]);
  };
  const onDeleteRoute = (index: number) => {
    const updateData = [...(getValues(fieldName) || [])];
    if (updateData[index]?.id)
      updateData[index] = { ...updateData[index], updateType: "delete" };
    else updateData.splice(index, 1);
    setValue(fieldName, updateData);
  };

  const onOpenDateSelector = (fieldName: string) => {
    setIsVisibleDatePicker(true);
    setSelectedDateField(fieldName);
  };

  const filterListLength = field.value?.filter(
    (item: any) => item.updateType !== "delete"
  ).length;

  return (
    <>
      <View className="py-2 ">
        <View
          className="rounded-[10px]"
          style={{ backgroundColor: "#ffffffdb" }}
        >
          <TouchableOpacity
            className="h-[52px] flex-row justify-between items-center px-2.5"
            activeOpacity={0.8}
            onPress={() => setIsShowList((prev) => !prev)}
          >
            <Text className="font-bold text-lg text-[#133E87] ">
              Chi tiết hàng lẻ
            </Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => {
                  onAdd();
                }}
                style={{
                  backgroundColor: "#40813F",
                  height: 32,
                  marginRight: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  width: 86,
                }}
                activeOpacity={0.8}
              >
                <Text className="text-white">Thêm mới</Text>
              </TouchableOpacity>
              <View
                style={{
                  transform: [{ rotate: isShowList ? "90deg" : "0deg" }],
                  marginLeft: 6,
                }}
              >
                <ChevronRight width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>

          {isShowList && filterListLength > 0 && (
            <ScrollView
              className="p-2.5 "
              showsVerticalScrollIndicator={false}
            >
              {field.value.map(
                (route: any, index: number) =>
                  route.updateType !== "delete" && (
                    <RetailProductItem
                      key={index}
                      fieldName={`${fieldName}.${index}`}
                      onDeleteRoute={() => onDeleteRoute(index)}
                      status={status}
                      updateType={route?.updateType}
                      index={index}
                      onOpenDateSelector={onOpenDateSelector}
                    />
                  )
              )}
            </ScrollView>
          )}
        </View>
      </View>
      <ModalComponent
        isVisible={isVisibleDatePicker}
        onClose={() => {
          setIsVisibleDatePicker(false);
          setSelectedDateField("");
        }}
        styles={{
          modalContent: {
            height: 250,
            maxWidth: "80%",
            position: "relative",
            borderBottomRightRadius: 18,
            borderBottomLeftRadius: 18,
          },
          titleContainer: {
            justifyContent: "center",
            borderBottomWidth: 1,
            borderBottomColor: "#F4F4F5",
          },
          modalContainer: {
            justifyContent: "center",
            alignItems: "center",
          },
        }}
        title="Chọn thời gian"
      >
        <View className="flex-1 justify-center items-center">
          <DatePicker
            date={getValues(selectedDateField) || new Date()}
            onDateChange={(val) => setValue(selectedDateField, val)}
            mode="datetime"
            theme="light"
            locale="vi-VN"
          />
        </View>
      </ModalComponent>
    </>
  );
};
export default RetailProductList;
