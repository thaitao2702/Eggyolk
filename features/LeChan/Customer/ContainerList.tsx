import { ChevronRight } from "@/components/SVGIcons";
import { Route } from "expo-router/build/Route";
import { useState } from "react";
import { useController, useForm, useFormContext } from "react-hook-form";
import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import RouteItem from "./RouteItem";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import RetailProductItem from "./RetailProductItem";
import ContainerItem from "./ContainerItem";

type RouteListProps = {
  fieldName: string;
  control: any;
  rules?: any;
  status?: string;
};

const ContainerList = ({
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

  const { getValues, setValue } = useFormContext();
  const [isShowList, setIsShowList] = useState(true);
  const onAdd = () => {
    const currentRoutes = getValues(fieldName) || [];
    setValue(fieldName, [...currentRoutes, { updateType: "create" }]);
  };
  const onDelete = (index: number) => {
    console.log("delete index", index);
    const updatedItems = [...(getValues(fieldName) || [])];
    const deleteItem = updatedItems[index];
    if (deleteItem?.id) updatedItems[index].updateType = "delete";
    else updatedItems.splice(index, 1);
    console.log("updatedItems", updatedItems);
    setValue(fieldName, updatedItems);
  };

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
            <Text className="font-bold text-lg text-[#133E87] ">Mã cont</Text>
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

          {isShowList && field.value?.length > 0 ? (
            <ScrollView
              className="p-2.5"
              showsVerticalScrollIndicator={false}
            >
              {field.value.map((route: any, index: number) =>
                route.updateType === "delete" ? null : (
                  <ContainerItem
                    key={index}
                    fieldName={`${fieldName}.${index}`}
                    onDelete={() => onDelete(index)}
                    status={status}
                    updateType={route?.updateType}
                    index={index}
                  />
                )
              )}
            </ScrollView>
          ) : null}
        </View>
      </View>
    </>
  );
};
export default ContainerList;
