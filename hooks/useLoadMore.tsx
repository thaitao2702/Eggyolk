import { PaginationProps } from "@/interface";
import { useState } from "react";

type UseLoadMoreProps = {
  loadMoreFunc: ({
    page,
    pageSize,
  }: {
    page: number;
    pageSize: number;
  }) => Promise<any>;
  page: number;
  pageSize: number;
  onSuccess: (data: any) => void;
  onError: (error: any) => void;
  changeParamsFunc?: (props: PaginationProps) => void;
};

export const useLoadMore = ({
  loadMoreFunc,
  page,
  pageSize,
  onSuccess,
  onError,
  changeParamsFunc,
}: UseLoadMoreProps) => {
  const newPaginationParams = {
    page: page + 1,
    pageSize,
  };
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const response = await loadMoreFunc(newPaginationParams);
      onSuccess(response);
      changeParamsFunc && changeParamsFunc(newPaginationParams);
    } catch (error) {
      console.log("response error", error);
      onError(error);
      changeParamsFunc && changeParamsFunc({ page, pageSize });
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, loadMore };
};
