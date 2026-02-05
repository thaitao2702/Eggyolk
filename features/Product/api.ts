import axiosInstance from "@/lib/api";

type FetchHomeProductsProps = {
  page?: number;
  pageSize?: number;
  storeId: number;
};

export const fetchHomeProducts = async ({
  page = 1,
  pageSize = 1000,
  storeId,
}: FetchHomeProductsProps) => {
  const response = await axiosInstance.post("product/product_homepage", {
    params: {
      page,
      pageSize,
      storeId,
    },
  });
  return response.data;
};

type UpdateFavoriteProductParams = {
  product_id: string;
  is_favorite: string;
};

export const updateFavoriteProduct = async (
  params: UpdateFavoriteProductParams
) => {
  const response = await axiosInstance.post("product/update_favorite", params);
  return response.data;
};
