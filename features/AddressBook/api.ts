import { AddressType, RequestParamsType } from "@/interface";
import axiosInstance from "@/lib/api";

export type RemoveAddressParamsType = {
  addressID: string;
};

type AddAddressDataType = {
  name: string;
  phone: string;
  addressType: AddressType;
  addressInfo: AddressInfoType;
  note: string;
  isDefaut?: boolean;
};

type AddressInfoType = {
  provinceName: string;
  districtName: string;
  wardName: string;
  addressDetail: string;
};

type AddAddressRequestType = RequestParamsType<AddAddressDataType>;

export const removeAddress = async (
  params: RequestParamsType<RemoveAddressParamsType>
) => {
  const response = await axiosInstance.post("user/addresses/remove", params);
  return response.data;
};

export const postEditAddress = async (data: AddAddressRequestType) => {
  const response = await axiosInstance.post("user/addresses/edit", data);
  return response.data;
};

export const getAddressList = async () => {
  const response = await axiosInstance.get("user/addresses", {
    headers: { "Cache-Control": "no-store" },
  });
  return response.data;
};
