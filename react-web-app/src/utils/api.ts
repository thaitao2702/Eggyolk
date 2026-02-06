type HandleApiCallParamsType = {
  fn: (...args: any) => Promise<any>;
  onSuccess: (response: any) => void;
  onError: (error: any) => void;
  setStateFn?: (state: boolean) => void;
};

export const handleApiCall = async ({
  fn,
  onSuccess,
  onError,
  setStateFn,
}: HandleApiCallParamsType) => {
  try {
    setStateFn && setStateFn(true);
    const response = await fn();
    onSuccess(response);
  } catch (error) {
    onError(error);
    console.log("error", error);
  } finally {
    setStateFn && setStateFn(false);
  }
};
