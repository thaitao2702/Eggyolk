import { useIsFocused } from "@react-navigation/native";
import { useLayoutEffect, useState } from "react";

export const useFocus = (cbFunc: () => void, dependencyArr: any[] = []) => {
  const isFocused = useIsFocused();

  const [isFirstMount, setIsFirstMount] = useState(true);
  useLayoutEffect(() => {
    setIsFirstMount(false);
    if (isFirstMount) return;
    if (isFocused) {
      cbFunc();
    }
  }, [isFocused, ...dependencyArr]);
};
