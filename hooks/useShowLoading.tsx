import { AlertType } from "@/interface";
import {
  addAlert,
  removeAlert,
  setShowLoading,
} from "@/store/reducers/appReducer";
import { generateUUID } from "@/utils";
import { useDispatch } from "react-redux";

export const useShowLoading = () => {
  const dispatch = useDispatch();

  const showLoading = (showLoading: boolean) => {
    dispatch(setShowLoading(showLoading));
  };

  return { showLoading };
};
