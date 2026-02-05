import { calcCartTotal } from "@/features/Cart/api";
import {
  ApiCalculatePriceResponse,
  CalculatePriceResponseData,
} from "@/features/Cart/type";
import {
  AlertType,
  PlaceOrderType,
  SelectedProductItemType,
} from "@/interface";
import { RootState } from "@/store";
import { setSelectedPromotion } from "@/store/reducers/appReducer";
import { useCallback, useRef, useState } from "react";
import { useDispatch, useStore } from "react-redux";
import { useAlert } from "./useAlert";
import ErrorMessage from "@/constants/ErrorMessage";
import { debounce } from "@/utils";
import { PromotionItemType } from "@/features/Promotion/types";

type UseCalculatePriceProps = {
  getSelectedItems: () => SelectedProductItemType[];
  getOrderData: () => PlaceOrderType;
  onSuccess?: (res: ApiCalculatePriceResponse) => void;
  onError?: (err: any) => void;
};

export const useCalculatePrice = ({
  getSelectedItems,
  getOrderData,
  onSuccess,
  onError,
}: UseCalculatePriceProps) => {
  const store = useStore();
  const { showAlert } = useAlert();
  const dispatch = useDispatch();
  const calcCartPriceCallCount = useRef(0);
  const [calculatedPrice, setCalculatedPrice] =
    useState<CalculatePriceResponseData>();
  const [isLoading, setIsLoading] = useState(false);

  const resetSelectedPromotion = () => {
    setCalculatedPrice(undefined);
    dispatch(setSelectedPromotion(undefined));
  };

  const calcCartPrice = async ({
    autoCalculate,
    promotion,
  }: {
    autoCalculate?: boolean;
    promotion?: PromotionItemType;
  } = {}) => {
    const selectedItems = getSelectedItems();
    if (!selectedItems || selectedItems.length === 0) return;

    const currentCount = calcCartPriceCallCount.current + 1;
    calcCartPriceCallCount.current = currentCount;
    try {
      setIsLoading(true);
      const selectedPromotion = (store.getState() as RootState).app
        .selectedPromotion;
      const res = (await calcCartTotal({
        orderValue: getOrderData(),
        voucherIds: promotion
          ? [promotion.id]
          : selectedPromotion
          ? [selectedPromotion.id]
          : [],
        autoCalculate:
          autoCalculate !== undefined
            ? autoCalculate
            : selectedPromotion
            ? false
            : true,
      })) as ApiCalculatePriceResponse;
      if (res?.result?.status === "SUCCESS") {
        if (currentCount !== calcCartPriceCallCount.current) return;

        onSuccess && onSuccess(res);

        setCalculatedPrice({ ...res?.result?.data, isApplicable: true });
        console.log("calcCartTotal res", JSON.stringify(res));
        if (
          res?.result?.data?.rewardList &&
          res?.result?.data?.rewardList.length > 0
        ) {
          const reward = res.result.data.rewardList[0];
          dispatch(setSelectedPromotion(reward));
        }
      } else {
        console.log("calculate price not success res", JSON.stringify(res));
        if (
          res?.result?.status === "ERROR" &&
          res?.result?.code === "NOT_APPLICABLE"
        ) {
          setCalculatedPrice({ isApplicable: false });
          return;
        }        
        onError && onError(res);

        resetSelectedPromotion();
        showAlert({
          message:
            ErrorMessage[res?.result?.code as string] ||
            res?.result?.message ||
            "Tính giá không thành công",
          type: AlertType.danger,
        });
      }
    } catch (err) {
      console.log("err", err);

      onError && onError(err);

      resetSelectedPromotion();
      showAlert({
        message: "Tính giá không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const calcCartPriceDebounce = useCallback(debounce(calcCartPrice, 300), []);

  return {
    calculatedPrice,
    calcCartPrice: calcCartPriceDebounce,
    isLoading,
  };
};
