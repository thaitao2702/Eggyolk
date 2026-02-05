import { useEffect } from "react";

export const useNavigateAway = (onNavigateAway: () => any) => {
  useEffect(() => {
    return () => {
      onNavigateAway && onNavigateAway();
    };
  }, []);
};
