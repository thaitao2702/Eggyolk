import React, { useRef, useState, useEffect } from "react";

import {
  StyleProp,
  TextInput,
  View,
  ViewStyle,
  Text,
  Animated,
  Touchable,
} from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import ModalComponent, { ModalPropsType } from "./Modal";
import { OrderOptions } from "@/constants/Order";
import { OrderType } from "@/interface";
import { useDispatch } from "react-redux";
import { useAppDispatch, useAppSelector } from "@/hooks/useStore";
import {
  setSelectedProducts as setSelectedProductsAction,
  setName as setNameAction,
  setPhone as setPhoneAction,
  toggleModal,
  setSelectedStore,
  setSelectedPaymentType,
  submitOrder,
  setSelectedOrderType as setSelectedOrderTypeAction,
  setStoreList,
  setProductList,
} from "@/store/reducers/appReducer";
import { setSelectedOrderType } from "@/store/reducers/appReducer";

type OrderTypeSelectorModalProps = Omit<ModalPropsType, "children"> & {};

const OrderTypeSelectorModal = (props: OrderTypeSelectorModalProps) => {
  const dispatch = useDispatch();
  const selectedOrderType = useAppSelector(
    (state) => state.app.selectedOrderType
  );

  const onSelectOrderType = (selectedOrderType: OrderType, index: number) => {
    setSelectedOrderType(selectedOrderType);
    dispatch(setSelectedOrderTypeAction(selectedOrderType));
  };

  return (
    <ModalComponent
      {...props}
      showCloseBtn={false}
      onClose={() => {
        selectedOrderType && props.onClose && props.onClose();
      }}
      styles={{
        modalContent: {
          height: "auto",
          width: "auto",
          borderRadius: 18,
          position: "relative",
        },
        modalContainer: {
          alignItems: "center",
          justifyContent: "center",
          display: "flex",
        },
      }}
    >
      <View className="p-6 relative z-99">
        <Text className="text-[20px] text-center font-semibold">
          Bạn muốn đặt hàng theo hình thức nào?
        </Text>
        <View className="">
          {Object.entries(OrderOptions).map(([orderTypeId, value], index) => {
            const currentOrderType: unknown = +orderTypeId;
            return (
              <OrderTypeButton
                onSelect={() => {
                  onSelectOrderType(currentOrderType as OrderType, index);
                }}
                isSelected={selectedOrderType === currentOrderType}
                orderType={currentOrderType as OrderType}
                orderTypeName={value.fullName}
                key={value.name}
                icon={value.icon}
              />
            );
          })}
        </View>
      </View>
    </ModalComponent>
  );
};

export default OrderTypeSelectorModal;

type OrderTypeButtonProps = {
  onSelect: () => void;
  orderType: OrderType;
  orderTypeName: string;
  icon: React.FunctionComponent;
  isSelected: boolean;
};

const OrderTypeButton = ({
  onSelect,
  orderType,
  orderTypeName,
  icon: Icon,
  isSelected,
}: OrderTypeButtonProps) => {
  return (
    <TouchableOpacity
      className="px-4 py-3 flex flex-row items-center rounded-2xl border border-[#E4E4E7] mt-4"
      style={{ borderColor: isSelected ? "#F75F34" : "#E4E4E7" }}
      onPress={onSelect}
      activeOpacity={0.8}
    >
      <Icon />
      <Text className="font-semibold ml-4">{orderTypeName}</Text>
    </TouchableOpacity>
  );
};
