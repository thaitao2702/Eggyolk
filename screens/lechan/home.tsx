import { fetchProduct } from "@/api";
import MainButton from "@/components/buttons/MainButton";
import LoadingIndicator from "@/components/LoadingIndicator";
import SearchInput from "@/components/SearchInput";
import Icons from "@/constants/Icons";
import StoreItemList from "@/features/Store/StoreItemList";
import { useShowLoading } from "@/hooks/useShowLoading";
import { useAppSelector } from "@/hooks/useStore";
import { AlertType, ScreenProps, StoreType } from "@/interface";
import axiosInstance from "@/lib/api";
import { ShopListMock } from "@/mock";
import { RootState, store } from "@/store";
import {
  setLechanProfile,
  setProductList,
  setPushToken,
  setSelectedStore,
  setStoreList,
} from "@/store/reducers/appReducer";
import { debounce, handleApiCall } from "@/utils";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  StatusBar,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useDispatch, useStore } from "react-redux";

export const loginApi = async (data: any) => {
  const response = await axiosInstance.post("auth/login", data);
  return response.data;
};

export default function Home({ route, navigation }: ScreenProps) {
  const store = useStore();
  const dispatch = useDispatch();
  const { height } = useWindowDimensions();
  const userName = (store.getState() as RootState).app.authInfo?.userName;
  const password = (store.getState() as RootState).app.authInfo?.password;
  const [isLogining, setIsLogining] = useState(true);

  const login = async (data: any) => {
    try {
      setIsLogining(true);
      const response: any = await loginApi({ params: data });
      console.log("login res", response);
      if (response?.result?.status === "SUCCESS") {
        dispatch(setLechanProfile(response?.result.data));
        navigation.reset({
          index: 0,
          routes: [{ name: "lechan", params: { screen: "dashboard" } }],
        });
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (error) {
      console.log("response error", error);
    } finally {
      setIsLogining(false);
    }
  };

  useLayoutEffect(() => {
    if (userName && password) {
      login({ login: userName, password });
    } else {
      setTimeout(() => {
        setIsLogining(false);
      }, 200);
    }
  }, []);

  return (
    <>
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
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
        {!isLogining && (
          <View
            className="w-full justify-center items-center "
            style={{ height: "40 %" }}
          >
            <MainButton
              onPress={() =>
                navigation.navigate("lechan", {
                  screen: "login",
                })
              }
              style={{ width: 250, height: 64, backgroundColor: "white" }}
              rippleColor="#133E87"
            >
              <Text
                className=" text-sm font-semibold"
                style={{ color: "#133E87" }}
              >
                Đăng nhập
              </Text>
            </MainButton>
          </View>
        )}
      </View>
      {isLogining && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#00000033",
          }}
        >
          <LoadingIndicator width={40} height={40} />
        </View>
      )}
    </>
  );
}
