import { useEffect, useRef } from "react";

type UseApiIntervalParamsType = {
  fn: (...args: any) => Promise<any>;
  interval: number;
  onSuccess: (response: any) => void;
  onError: (error: any) => void;
  lastFetchTime?: number;
  startImmediately?: boolean;
};

export const useApiInterval = ({
  fn,
  onSuccess,
  interval, // in seconds
  onError,
  lastFetchTime: lastFetchTimeProp = 0,
  startImmediately = false,
}: UseApiIntervalParamsType) => {
  const lastFetchTime = useRef<number>(lastFetchTimeProp);
  const currentTime = useRef(new Date().getTime());
  let apiCallInterval: any;

  useEffect(() => {
    lastFetchTime.current = lastFetchTimeProp;
  }, [lastFetchTimeProp]);

  useEffect(() => {
    if (startImmediately)
      fn()
        .then((res) => {
          onSuccess(res);
        })
        .catch(onError);
    apiCallInterval = setInterval(() => {
      currentTime.current = new Date().getTime();
      if (currentTime.current - lastFetchTime.current >= interval * 1000) {
        fn().then(onSuccess).catch(onError);
        lastFetchTime.current = currentTime.current;
      }
    }, interval * 1000);
    return () => {
      clearInterval(apiCallInterval);
    };
  }, [fn, interval]);
};
