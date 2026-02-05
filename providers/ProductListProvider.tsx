import { useCallback, useEffect, useRef, useState } from "react";
import "react-native-reanimated";

import { useDispatch } from "react-redux";
import { AppState } from "react-native";
import { setIsAppActive, setProductList } from "@/store/reducers/appReducer";
import { useAppSelector } from "@/hooks/useStore";
import axiosInstance from "@/lib/api";
import { processProductList } from "@/utils";
import { useApiInterval } from "@/hooks/useApiInterval";
import { fetchProduct } from "@/api";

export default function ProductListBgFetchProvider() {
  const dispatch = useDispatch();
  const appState = useRef(AppState.currentState);
  const selectedStore = useAppSelector((state) => state.app.selectedStore);
  const lastFetchTime = useAppSelector((state) => state.app.lastFetchTime);

  const fetchProductFunc = useCallback(() => {
    return fetchProduct(selectedStore?.id);
  }, [selectedStore?.id]);

  useApiInterval({
    fn: fetchProductFunc,
    onSuccess: (response) => {
      if (response?.result?.status === "SUCCESS") {
        dispatch(setProductList(processProductList(response.result?.data)));
      } else if (response?.result?.status === "ERROR") {
        console.log("error", response);
      }
    },
    onError: (error) => {
      console.log("error", error);
    },
    interval: 6000,
    lastFetchTime,
  });

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        console.log("App has come to the foreground!");
      }

      appState.current = nextAppState;
      dispatch(setIsAppActive(nextAppState === "active"));
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return <></>;
}
