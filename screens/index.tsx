import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  Image,
  useWindowDimensions,
} from "react-native";

import React, { useEffect, useState } from "react";

import Onboarding from "../components/onboarding/Onboarding";
import { useDispatch, useStore } from "react-redux";
import {
  setHomeProductList,
  setIsFirstUse,
  setPaymentMethods,
  setProductList,
  setSelectedPaymentType,
  setSelectedStore,
  setStoreList,
} from "@/store/reducers/appReducer";
import { RootState } from "@/store";
import { router } from "expo-router";
import "react-native-reanimated";
import "react-native-gesture-handler";
import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import { useAlert } from "@/hooks/useAlert";
import {
  AlertType,
  PaymentMethodsType,
  PaymentType,
  ProductListType,
  StoreType,
} from "@/interface";
import SplashScreen from "@/components/SplashScreen";
import { processProductList } from "@/utils";
import { fetchProduct } from "@/api";
import { fetchHomeProducts } from "@/features/Product/api";
import { useShowLoading } from "@/hooks/useShowLoading";

const fetchStoreList = async () => {
  const response = await axiosInstance.get("store/list", 
    {
      headers: { "Cache-Control": "no-store" },
    });
  return response.data;
};

const fetchPaymentMethods = async (storeId: number) => {
  const response = await axiosInstance.post(
    "payment/list",
    {
      params: { storeId },
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
  return response.data;
};

type AppProps = {
  navigation: any;
};

export default function App({ navigation }: AppProps) {
  const dispatch = useDispatch();
  const store = useStore();
  const [isFirstUse] = useState(
    () => (store.getState() as RootState).app.isFirstUse
  );

  const windowWidth = useWindowDimensions().width;
  const ratio = windowWidth / 750;

  const { isPending: isLoadingHomeProductList, mutate: getHomeProductList } =
    useMutation({
      mutationFn: fetchHomeProducts,
      onSuccess: (response) => {
        if (response?.result?.status === "SUCCESS") {
          const processedProductList = processProductList(
            response.result?.data
          );
          dispatch(setHomeProductList(processedProductList));
        } else if (response?.result?.status === "ERROR") {
          console.log("error", response);
        }
      },
      onError: (error) => {
        console.log("error", error);
      },
    });

  const processPaymentMethods = (data: PaymentMethodsType[]) => {
    const AvailablePaymentMethods = Object.values(PaymentType) as string[];
    return data.filter(
      (paymentMethod) =>
        AvailablePaymentMethods.indexOf(paymentMethod.code) > -1
    );
  };

  const { isPending: isLoadingPaymentMethod, mutate: getPaymentMethods } =
    useMutation({
      mutationFn: fetchPaymentMethods,
      onSuccess: (response) => {
        if (response?.result?.status === "SUCCESS") {
          const availablePaymentMethods = processPaymentMethods(
            response?.result?.data || []
          );
          dispatch(setPaymentMethods(availablePaymentMethods));
          if (availablePaymentMethods?.[0])
            dispatch(setSelectedPaymentType(availablePaymentMethods[0]));
        } else if (response?.result?.status === "ERROR") {
          console.log("error", response);
        }
      },
      onError: (error) => {
        console.log("error", error);
      },
    });

  const { isPending: isLoadingProductList, mutate: getProductList } =
    useMutation({
      mutationFn: fetchProduct,
      onSuccess: (response) => {
        //getStoreList(undefined);
        if (response?.result?.status === "SUCCESS") {
          dispatch(setProductList(processProductList(response.result?.data)));
        } else if (response?.result?.status === "ERROR") {
          console.log("error", response);
        }
      },
      onError: (error) => {
        console.log("error", error);
      },
    });

  const { isPending: isLoadingStoreList, mutate: getStoreList } = useMutation({
    mutationFn: fetchStoreList,
    onSuccess: (response) => {
      if (response?.result?.status === "SUCCESS") {
        const storeList = response.result?.data || [];
        const defaultStore = (storeList as StoreType[]).find(
          (store) => store.isOpen
        );
        console.log("defaultStore", defaultStore);
        dispatch(setSelectedStore(defaultStore));
        dispatch(setStoreList(storeList));
        getPaymentMethods(defaultStore?.id as number);
        getProductList(defaultStore?.id);
        getHomeProductList({ storeId: defaultStore?.id as number });
      } else if (response?.result?.status === "ERROR") {
        console.log("error", response);
      }
    },
    onError: (error) => {
      console.log("error", JSON.stringify(error));
    },
  });

  useEffect(() => {
    getStoreList();
    setIsLoading(false);
  }, []);

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    if (
      !isFirstUse &&
      !isLoading &&
      !isLoadingProductList &&
      !isLoadingHomeProductList &&
      !isLoadingStoreList &&
      !isLoadingPaymentMethod
    ) {
      //router.replace("/home");
      navigation.navigate("(tabs)", {
        screen: "home",
        params: {
          screen: "main",
        },
      });
    }
  }, [isLoadingProductList, isLoadingStoreList, isLoadingHomeProductList]);

  const [isOnboardingDone, setIsOnboardingDone] = useState(
    isFirstUse ? false : true
  );

  useEffect(() => {
    if (
      isFirstUse &&
      isOnboardingDone &&
      !isLoadingProductList &&
      !isLoadingHomeProductList &&
      !isLoadingStoreList &&
      !isLoadingPaymentMethod
    ) {
      setTimeout(() => {
        if (isFirstUse) dispatch(setIsFirstUse(false));
        //router.replace("/home");
        navigation.navigate("(tabs)", {
          screen: "home",
        });
      }, 300);
    }
  }, [
    isOnboardingDone,
    isLoadingProductList,
    isLoadingStoreList,
    isLoadingHomeProductList,
  ]);
  
  if (isFirstUse) {
    if (isOnboardingDone) return <SplashScreen />;
    else
      return (
        <View style={styles.container}>
          <Onboarding
            onDone={() => {
              setIsOnboardingDone(true);
            }}
          />
        </View>
      );
  } else return <SplashScreen />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
