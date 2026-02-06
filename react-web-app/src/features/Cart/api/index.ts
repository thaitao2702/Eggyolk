import axiosInstance from "../../../lib/api";

export const calcCartTotal = async ({
  orderValue,
  voucherIds = [],
  autoCalculate = false,
  selectedProduct,
}: {
  orderValue: any;
  autoCalculate?: boolean;
  voucherIds?: number[];
  selectedProduct?: { voucherID: number; productID: number };
}) => {
  console.log(
    "calc price params",
    JSON.stringify({
      params: {
        autoCalculate,
        selectedVouchers: voucherIds,
        orderValue,
        selectedProduct
      },
    })
  );
  const response = await axiosInstance.post("promotions/calculate-price", {
    params: {
      autoCalculate,
      selectedVouchers: voucherIds,
      orderValue,
      ...(selectedProduct ? { selectedProduct } : {}),
    },
  });
  return response.data;
};
