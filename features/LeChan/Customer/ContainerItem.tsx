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
import { Delete } from "@/components/lechan/SVGIcons";

type ContainerItemProps = {
  updateType: "create" | "update";
  onDelete?: (index: number) => void;
  fieldName: string;
  rules?: any;
  status?: string;
  index: number;
};

const ContainerItem = ({
  updateType,
  onDelete,
  fieldName,
  rules,
  status = "",
  index,
}: ContainerItemProps) => {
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

  return (
    <View className="h-[36px] justify-center flex-row items-center">
      <FormTextInput
        control={control}
        name={`${fieldName}.name`}
        placeholderTextColor="#A0A0AB"
        ctnClassName="flex-1 mr-6"
        className={`rounded-lg h-[28px] bg-white`}
        rules={{
          required: "Vui lòng điền tên container",
        }}
      />
      <TouchableOpacity className="items-center w-10" onPress={() => onDelete?.(index)}>
        <Delete />
      </TouchableOpacity>
    </View>
  );
};

export default ContainerItem;
