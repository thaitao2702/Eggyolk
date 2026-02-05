import axiosInstance from "@/lib/api";

export const getNotificationsApi = async (params: any) => {
  const response = await axiosInstance.post(`notification`, {
    params,
  });
  return response.data;
};

export const markAsReadSingleApi = async (notiId: any) => {
  const response = await axiosInstance.post(
    `notification/read/${notiId}`
  );
  return response.data;
};

export const markAsReadAllApi = async (params: any) => {
  const response = await axiosInstance.post(`notification/read_all`, {
    params,
  });
  return response.data;
};

export const deleteAllApi = async (params: any) => {
  const response = await axiosInstance.post(`notification/read_all`, {
    params,
  });
  return response.data;
};
