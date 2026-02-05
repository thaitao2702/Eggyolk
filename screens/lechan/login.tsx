import { fetchProduct } from "@/api";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import CheckBox from "expo-checkbox";
import MainButton from "@/components/buttons/MainButton";
import FormTextInput, { TextInputType } from "@/components/lechan/FormInput";
import SearchInput from "@/components/SearchInput";
import CustomTextInput from "@/components/TextInput";
import Icons from "@/constants/Icons";
import StoreItemList from "@/features/Store/StoreItemList";
import { useShowLoading } from "@/hooks/useShowLoading";
import { useAppSelector } from "@/hooks/useStore";
import { AlertType, ScreenProps, StoreType } from "@/interface";
import axiosInstance from "@/lib/api";
import { ShopListMock } from "@/mock";
import { RootState, store } from "@/store";
import {
  setAuthInfo,
  setLechanProfile,
  setProductList,
  setSelectedStore,
  setStoreList,
} from "@/store/reducers/appReducer";
import { debounce, handleApiCall } from "@/utils";
import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import {
  View,
  Text,
  ScrollView,
  Image,
  StatusBar,
  RefreshControl,
} from "react-native";
import { useDispatch, useStore } from "react-redux";
import { Link, useNavigation } from "@react-navigation/native";
import { useAlert } from "@/hooks/useAlert";
import { useNotification } from "@/providers/NotificationContext";

export const loginApi = async (data: any) => {
  const response = await axiosInstance.post("auth/login", data);
  return response.data;
};

export const updatePushTokenApi = async (data: any) => {
  const response = await axiosInstance.post("auth/fcm_token", data);
  return response.data;
};

export default function Login({ route }: ScreenProps) {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const store = useStore();
  const userName = (store.getState() as RootState).app.authInfo?.userName;
  const password = (store.getState() as RootState).app.authInfo?.password;
  const [isLogining, setIsLogining] = useState(false);
  const { showAlert } = useAlert();
  const { fetchUnreadCount } = useNotification();
  const onSubmit = async (data: any) => {
    console.log('SUBMIT')
    try {
      setIsLogining(true);
      const response: any = await loginApi({ params: data });
      console.log("login res", response);
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Đăng nhập thành công",
          type: AlertType.success,
        });
        fetchUnreadCount(response?.result?.data?.mobile_phone);
        dispatch(setLechanProfile(response?.result.data));
        if (shouldSaveInfo)
          dispatch(
            setAuthInfo({ userName: data.login, password: data.password })
          );
        else dispatch(setAuthInfo({}));
        navigation.reset({
          index: 0,
          routes: [{ name: "lechan", params: { screen: "dashboard" } }],
        });
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.result?.message || "Đăng nhập không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("response error", error);
    } finally {
      setIsLogining(false);
    }
  };

  const form = useForm({
    defaultValues: { login: userName || "", password: password || "" },
  });
  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitted },
  } = form;

  useEffect(() => {
    handleSubmit(onSubmit);
  }, []);

  const [shouldSaveInfo, setShouldSaveInfo] = useState(
    !!(userName && password)
  );

  return (
    <KeyboardAvoidingView className="flex-1 w-full " behavior="padding">
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <FormProvider {...form}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            position: "relative",
          }}
        >
          <View className="flex-1 justify-center">
            <Image
              source={require("../../assets/images/lechan/logo.png")}
              style={{ width: 200 }}
              resizeMode="contain"
            />
          </View>
          <View
            className="w-full items-center p-10 bg-white"
            style={{
              minHeight: "60%",
              borderTopLeftRadius: 40,
              borderTopRightRadius: 40,
            }}
          >
            <Text className="text-xl text-[#133E87] py-6 ">
              Vui lòng <Text className="font-bold">Đăng nhập</Text> để tiếp tục
            </Text>
            <View className="w-full mt-2">
              <FormTextInput
                control={control}
                name="login"
                title="Tên đăng nhập"
                placeholder="Tên đăng nhập"
                placeholderTextColor="#A0A0AB"
                className=""
                editable={!isLogining}
                rules={{
                  required: "Vui lòng điền tên đăng nhập",
                }}
              />
              <View className="w-full mt-2">
                <FormTextInput
                  inputType={TextInputType.PASSWORD}
                  control={control}
                  name="password"
                  title="Mật khẩu"
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#A0A0AB"
                  editable={!isLogining}
                  rules={{
                    required: "Vui lòng điền mật khẩu",
                  }}
                />
              </View>
            </View>
            <View className="flex flex-row px-4 py-2 mt-2 justify-between w-full items-center">
              <View className="flex flex-row items-center">
                <CheckBox
                  value={shouldSaveInfo}
                  onValueChange={(e) => {
                    setShouldSaveInfo(e);
                  }}
                  color="#133E87"
                />
                <Text className="text-[#6E6E6E] ml-2 text-xs">
                  Lưu thông tin đăng nhập
                </Text>
              </View>
            </View>
            <MainButton
              onPress={handleSubmit(onSubmit)}
              style={{
                width: "100%",
                height: 60,
                backgroundColor: "#133E87",
                marginTop: 32,
                borderRadius: 10,
              }}
              rippleColor="white"
              isLoading={isLogining}
            >
              <Text
                className=" text-sm font-semibold"
                style={{ color: "white" }}
              >
                Đăng nhập
              </Text>
            </MainButton>
          </View>
        </View>
      </FormProvider>
    </KeyboardAvoidingView>
  );
}
