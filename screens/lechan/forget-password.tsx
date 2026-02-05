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
import { ScreenProps, StoreType } from "@/interface";
import axiosInstance from "@/lib/api";
import { ShopListMock } from "@/mock";
import { store } from "@/store";
import {
  setProductList,
  setSelectedStore,
  setStoreList,
} from "@/store/reducers/appReducer";
import { debounce, handleApiCall } from "@/utils";
import React, { useCallback, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import {
  View,
  Text,
  ScrollView,
  Image,
  StatusBar,
  RefreshControl,
} from "react-native";
import { useDispatch } from "react-redux";
import { Link } from "@react-navigation/native";
import PageTitleWithBackBtn from "@/components/lechan/PageTitleWithBackBtn";

export default function ForgetPassword({ route, navigation }: ScreenProps) {
  const form = useForm();

  const { control, handleSubmit } = form;
  const [shouldSaveInfo, setShouldSaveInfo] = useState(false);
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
      <PageTitleWithBackBtn
        title="Hồ sơ của tôi"
        styles={{ container: { marginTop: StatusBar.currentHeight } }}
      />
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
            <Text className="text-2xl text-[#133E87] py-2 font-bold">
              Quên mật khẩu
            </Text>
            <View className="w-full mt-2">
              <FormTextInput
                control={control}
                name="Tên đăng nhập"
                placeholder="Tên đăng nhập"
                placeholderTextColor="#A0A0AB"
                className=""
              />
              <View className="w-full mt-2">
                <FormTextInput
                  inputType={TextInputType.PASSWORD}
                  control={control}
                  name="Mật khẩu mới"
                  placeholder="Nhập mật khẩu mới"
                  placeholderTextColor="#A0A0AB"
                />
              </View>
              <View className="w-full mt-2">
                <FormTextInput
                  inputType={TextInputType.PASSWORD}
                  control={control}
                  name="Xác nhận mật khẩu mới"
                  placeholder="Nhập xác nhận mật khẩu mới"
                  placeholderTextColor="#A0A0AB"
                />
              </View>
            </View>
            <MainButton
              onPress={() => {}}
              style={{
                width: "100%",
                height: 60,
                backgroundColor: "#133E87",
                marginTop: 32,
                borderRadius: 10,
              }}
              rippleColor="white"
            >
              <Text
                className=" text-sm font-semibold"
                style={{ color: "white" }}
              >
                Tiếp tục
              </Text>
            </MainButton>
          </View>
        </View>
      </FormProvider>
    </KeyboardAvoidingView>
  );
}
