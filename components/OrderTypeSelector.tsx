import { OrderOptions } from "@/constants/Order";
import { OrderType } from "@/interface";
import { RootState } from "@/store";
import { useEffect, useRef, useState } from "react";
import { TouchableOpacity, View, Text } from "react-native";
import { useDispatch, useStore } from "react-redux";

import { setSelectedOrderType as setSelectedOrderTypeAction } from "@/store/reducers/appReducer";
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Ripple from "./Ripple";

type OrderTypeSelectorProps = {
  variant?: "light" | "dark";
  selectedOrderType?: OrderType;
};

const OrderTypeSelector = ({
  variant = "dark",
  selectedOrderType: selectedOrderTypeProp,
}: OrderTypeSelectorProps) => {
  const store = useStore();
  const dispatch = useDispatch();

  const [selectedOrderType, setSelectedOrderType] = useState(
    () => (store.getState() as RootState).app.selectedOrderType
  );

  const [ctnWidth, setCtnWidth] = useState(0);

  const [currentSelectedBtnIndex, setSelectedBtnIndex] = useState<number>(
    () => {
      return Object.keys(OrderOptions).findIndex(
        (key) => +key === selectedOrderType
      );
    }
  );

  const onSelectOrderType = (selectedOrderType: OrderType, index: number) => {
    setSelectedOrderType(selectedOrderType);
    setSelectedBtnIndex(index);
    dispatch(setSelectedOrderTypeAction(selectedOrderType));
  };

  const btnIndexValue = useSharedValue(currentSelectedBtnIndex);
  const transformStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: btnIndexValue.value * (ctnWidth / 2) }],
    };
  });

  useEffect(() => {
    btnIndexValue.value = withTiming(currentSelectedBtnIndex, {
      duration: 300,
    });
  }, [currentSelectedBtnIndex]);

  useEffect(() => {
    setSelectedOrderType(selectedOrderTypeProp);
  }, [selectedOrderTypeProp]);

  return (
    <View
      className="flex flex-row h-10 rounded-full items-center"
      onLayout={({ nativeEvent }) => {
        const { x, y, width, height } = nativeEvent.layout;
        setCtnWidth(width);
      }}
    >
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
            variant={variant}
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
};

const OrderTypeButton = ({
  onSelect,
  orderType,
  currentSelectedOrderType,
  orderTypeName,
  variant = "dark",
}: OrderTypeButtonProps) => {
  const isSelected = orderType == currentSelectedOrderType;

  const colorValue = useSharedValue(isSelected ? 1 : 0);
  const animatedProps = useAnimatedProps(() => {
    const color = interpolateColor(
      colorValue.value,
      [0, 1],
      [
        variant === "light" ? "#70707B" : "#ffffff",
        variant === "light" ? "#F75F34" : "#F75F34",
      ]
    );
    return { color };
  });

  useEffect(() => {
    colorValue.value = withTiming(isSelected ? 1 : 0, { duration: 300 });
    //isSelectedRef.current = isSelected;
  }, [isSelected]);

  return (
    <Ripple
      onTap={onSelect}
      //onLongPress={onLongPress}
      style={{
        display: "flex",
        flex: 1,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: isSelected ? "#FFF6F4" : "#F4F4F5",
        width: "33.33%",
        marginRight: 4,
      }}
      animatedCtnStyle={{
        borderRadius: 20,
      }}
      rippleColor="#ffece7"
    >
      <View className="w-full h-full items-center flex justify-center">
        <Animated.Text
          style={{
            color: isSelected ? "#F75F34" : "#A0A0AB",
          }}
        >
          {orderTypeName}
        </Animated.Text>
      </View>
    </Ripple>
  );
};
