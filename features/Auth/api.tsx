import { GenderType, RequestParamsType } from "@/interface";
import axiosInstance from "@/lib/api";
import { Platform } from "react-native";

export type LoginFormDataType = {
  phone: string;
  password: string;
};

export type RegisterDataType = {
  name?: string;
  dob?: Date;
  email?: string;
  phone: string;
  password: string;
  gender?: GenderType;
};

export type ChangePasswordDataType = {
  phone: string;
  password: string;
  cfpassword: string;
};

export const postLogin = async (data: RequestParamsType<LoginFormDataType>) => {
  const response = await axiosInstance.post("auth/login", data);
  return response.data;
};

export const postRegister = async (data: FormData) => {
  const response = await axiosInstance.post("auth/register", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const postChangePassword = async (data: ChangePasswordDataType) => {
  const response = await axiosInstance.post("auth/reset_password", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const postChangePassword1 = async (data: ChangePasswordDataType) => {
  return Promise.resolve({ result: { status: "SUCCESS" } });
};
