import axiosInstance from "../lib/api";

export const fetchProduct = async (storeId?: number) => {
  console.log('fetch product store id', storeId);
  const response = await axiosInstance.post(
    "product/list",
    { params: { ...(storeId ? { storeId } : {}) } }
  );
  return response.data;
};
