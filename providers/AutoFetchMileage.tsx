import { useCallback, useEffect, useRef, useState } from "react";
import "react-native-reanimated";

import { useDispatch } from "react-redux";
import { AppState } from "react-native";
import {
  setIsAppActive,
  setLastFetchTime,
  setProductList,
} from "@/store/reducers/appReducer";
import { useAppSelector } from "@/hooks/useStore";
import axiosInstance from "@/lib/api";
import { processProductList } from "@/utils";
import { useApiInterval } from "@/hooks/useApiInterval";

export const getMileage = async () => {
  const response = await axiosInstance.get(`mileage/get_mileage`);
  return response.data;
};

export default function AutoFetchMileage() {
  const dispatch = useDispatch();
  const appState = useRef(AppState.currentState);
  const lastFetchTime = useAppSelector((state) => state.app.lastFetchTime);

  const fetchMilage = async () => {
    try {
      const res = await getMileage();
      if (res?.status === "SUCCESS") {
        dispatch(setLastFetchTime(new Date().toDateString()));
      } else if (res?.status === "ERROR") {
        console.log("error", res);
      }
    } catch (error) {
      console.error("Error fetching mileage:", error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      fetchMilage();
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        const lastFetchDate = lastFetchTime
          ? new Date(lastFetchTime).toDateString()
          : null;
        const today = new Date().toDateString();
        if (lastFetchDate && lastFetchDate !== today) {
          fetchMilage();
        }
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
