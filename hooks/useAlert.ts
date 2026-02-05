import { AlertType } from "@/interface";
import { addAlert, removeAlert } from "@/store/reducers/appReducer";
import { generateUUID } from "@/utils";
import { useDispatch } from "react-redux";

const Timeout = 4;

export const useAlert = () => {
  const dispatch = useDispatch();

  const showAlert = ({
    message,
    type,
    timeout = Timeout,
  }: {
    message: string;
    type: AlertType;
    timeout?: number;
  }) => {
    const alertId = generateUUID();
    dispatch(
      addAlert({
        message,
        type,
        id: alertId,
        countdown: timeout,
      })
    );
    setTimeout(() => {
      dispatch(removeAlert(alertId));
    }, timeout * 1000);
  };

  return { showAlert };
};
