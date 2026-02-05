import { useAppSelector } from "@/hooks/useStore";
import Loading from "./Loading";

type LoadingProviderProps = {};

const LoadingProvider = ({}: LoadingProviderProps) => {
  const showLoading = useAppSelector((state) => state.app.showLoading);
  if (!showLoading) return null;

  return <Loading />;
};

export default LoadingProvider;
