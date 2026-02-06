import { useCallback, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { calcCartTotal } from "../features/Cart/api";
import {
  AlertType,
  PlaceOrderType,
  SelectedProductItemType,
} from "../types";
import { useAlert } from "./useAlert";
import { useShowLoading } from "./useShowLoading";

type UseCalculatePriceProps = {
  getSelectedItems: () => SelectedProductItemType[];
  getOrderData: () => PlaceOrderType;
  onSuccess?: (res: any) => void;
  onError?: (err: any) => void;
};

export const useCalculatePrice = ({
  getSelectedItems,
  getOrderData,
  onSuccess,
  onError,
}: UseCalculatePriceProps) => {
  const { showAlert } = useAlert();
  const { showLoading } = useShowLoading();
  const dispatch = useDispatch();
  const calcCartPriceCallCount = useRef(0);

  const [calculatedPrice, setCalculatedPrice] = useState<{
    totalPrice?: number;
    discount?: number;
    bonusPoint?: number;
    rewardList?: any[];
    isApplicable?: boolean;
    id?: number;
  }>({
    isApplicable: false,
    discount: 0,
    rewardList: []
  });

  const [isLoading, setIsLoading] = useState(false);

  const calcCartPrice = useCallback(async ({
    autoCalculate = true,
    promotion,
  }: {
    autoCalculate?: boolean;
    promotion?: any;
  } = {}) => {
    const selectedItems = getSelectedItems();
    if (!selectedItems || selectedItems.length === 0) return;

    const currentCount = calcCartPriceCallCount.current + 1;
    calcCartPriceCallCount.current = currentCount;

    try {
      setIsLoading(true);
      const orderValue = getOrderData();

      const res = await calcCartTotal({
        orderValue: orderValue,
        voucherIds: promotion ? [promotion.id] : [],
        autoCalculate,
        selectedProduct: undefined, // Can be extended later for promotion products
      });

      // Only process if this is the latest request
      if (currentCount !== calcCartPriceCallCount.current) return;

      if (res?.result?.status === "SUCCESS") {
        onSuccess && onSuccess(res);
        setCalculatedPrice({ ...res?.result?.data, isApplicable: true });
        console.log("calcCartTotal res", JSON.stringify(res));
      } else if (res?.result?.status === "ERROR") {
        console.log("calculate price not success res", JSON.stringify(res));
        if (res?.result?.code === "NOT_APPLICABLE") {
          setCalculatedPrice({ isApplicable: false });
          return;
        } else if (res?.result?.code === "NOT_ENOUGH_STOCK") {
          showAlert({
            message: "Không đủ hàng trong kho",
            type: AlertType.warning,
          });
          setCalculatedPrice({ isApplicable: false });
          return;
        }
        setCalculatedPrice({ isApplicable: false });
      }
    } catch (error) {
      console.log("calc cart price error", error);
      onError && onError(error);
      setCalculatedPrice({ isApplicable: false });
    } finally {
      setIsLoading(false);
    }
  }, [getSelectedItems, getOrderData, onSuccess, onError, showAlert]);

  const calcCartPriceDebounce = calculatedPrice;

  return {
    calcCartPrice,
    calcCartPriceDebounce,
    isLoading,
  };
};
