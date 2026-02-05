import { OrderOptions } from "@/constants/Order";
import { OrderType } from "@/interface";
import { RootState } from "@/store";
import React, { useEffect, useRef, useState } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { useDispatch, useStore } from "react-redux";
import { useAppDispatch, useAppSelector } from "@/hooks/useStore";

import { setSelectedOrderType as setSelectedOrderTypeAction } from "@/store/reducers/appReducer";

type OrderTypeSelectorProps = {
  variant?: "light" | "dark";
};

const OrderTypeSelector = ({ variant = "dark" }: OrderTypeSelectorProps) => {
  const store = useStore();
  const dispatch = useDispatch();

  const [selectedOrderType, setSelectedOrderType] = useState(
    () => (store.getState() as RootState).app.selectedOrderType
  );

  const selectedOrderTypeUpdate = useAppSelector(
    (state) => state.app.selectedOrderType
  );

  const onSelectOrderType = (selectedOrderType: OrderType, index: number) => {
    setSelectedOrderType(selectedOrderType);
    dispatch(setSelectedOrderTypeAction(selectedOrderType));
  };

  useEffect(() => {
    setSelectedOrderType(selectedOrderTypeUpdate);
  }, [selectedOrderTypeUpdate]);

  return (
    <View className="flex flex-row items-center justify-between w-full">
      {Object.entries(OrderOptions).map(([orderTypeId, value], index) => {
        const currentOrderType: unknown = +orderTypeId;
        return (
          <OrderTypeButton
            onSelect={() =>
              onSelectOrderType(currentOrderType as OrderType, index)
            }
            orderType={currentOrderType as OrderType}
            currentSelectedOrderType={selectedOrderType}
            orderTypeName={value.name}
            key={value.name}
            icon={value.icon}
            variant={variant}
            isSelected={selectedOrderType === currentOrderType}
          />
        );
      })}
    </View>
  );
};

export default OrderTypeSelector;

type OrderTypeButtonProps = {
  onSelect: () => void;
  orderType: OrderType;
  currentSelectedOrderType: OrderType;
  orderTypeName: string;
  variant?: "light" | "dark";
  icon: React.FunctionComponent;
  isSelected?: boolean;
};

const OrderTypeButton = ({
  onSelect,
  orderType,
  currentSelectedOrderType,
  orderTypeName,
  variant = "dark",
  icon: ICON,
  isSelected = false,
}: OrderTypeButtonProps) => {
  return (
    <TouchableOpacity
      className="h-[98px] w-[98px] flex items-center justify-center rounded-3xl border border-[#F4F4F5] transition-all"
      onPress={onSelect}
      activeOpacity={0.6}
      style={{
        borderColor: isSelected ? "#F75F34" : "#F4F4F5",
        backgroundColor: isSelected ? "#FFF6F4" : "transparent",
      }}
    >
      <ICON />
      <Text>{orderTypeName}</Text>
    </TouchableOpacity>
  );
};
