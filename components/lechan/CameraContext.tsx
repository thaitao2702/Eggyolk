import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const CameraContext = createContext<any>(null);

export const useCamera = () => useContext(CameraContext);

export const CameraProvider = ({ children }: { children: React.ReactNode }) => {

  const [data, setData] = useState<any>(null);

  const onUpdate = useCallback(
    ({
      uris,
      targetType,
      id,
    }: {
      uris: string[];
      targetType: "cost" | "step";
      id: string;
    }) => {
      setData({ uris, targetType, id });
    },
    []
  );

  const contextValue = useMemo(
    () => ({
      onUpdate,
      data,
    }),
    [data]
  );

  return (
    <CameraContext.Provider value={contextValue}>
      {children}
    </CameraContext.Provider>
  );
};
