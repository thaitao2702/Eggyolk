import {
  OrderSubmitProductType,
  PlaceOrderType,
  RequestParamsType,
  SelectedProductItemType,
} from "@/interface";
import axiosInstance from "@/lib/api";

export const calcCartTotal = async ({
  orderValue,
  voucherIds,
  autoCalculate,
}: {
  orderValue: PlaceOrderType;
  autoCalculate: boolean;
  voucherIds: number[];
}) => {
  console.log(
    "calc price paarams",
    JSON.stringify({
      params: {
        autoCalculate,
        selectedVouchers: voucherIds,
        orderValue,
      },
    })
  );
  const response = await axiosInstance.post(
    "promotions/calculate-price",
    {
      params: {
        autoCalculate,
        selectedVouchers: voucherIds,
        orderValue,
      },
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};
