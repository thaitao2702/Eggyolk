import { RequestParamsType } from "@/interface";
import axiosInstance from "@/lib/api";

export type GetOTPFormType = {
  phone: string;
};

export type VerifyOTPReqType = {
  phone: string;
  otp: string;
};

export const postOTP1 = async (data: RequestParamsType<GetOTPFormType>) => {
  const response = await axiosInstance.post("auth/get-otp", data);
  return response.data;
};

export const postOTP = (data: RequestParamsType<GetOTPFormType>) => {
  return Promise.resolve({
    result: {
      status: "SUCCESS",
    },
  });
};

export const postVerifyOTP1 = async (
  data: RequestParamsType<VerifyOTPReqType>
) => {
  const response = await axiosInstance.post("auth/verify-otp", data);
  return response.data;
};

export const postVerifyOTP = async (
  data: RequestParamsType<VerifyOTPReqType>
) => {
  return Promise.resolve({
    result: {
      status: "SUCCESS",
    },
  });
};
