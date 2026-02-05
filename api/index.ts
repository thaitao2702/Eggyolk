import axiosInstance from "@/lib/api";

export const fetchProduct = async (storeId?: number) => {
  const response = await axiosInstance.post(
    "product/list",
    { params: { ...(storeId ? { storeId } : {}) } },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};
