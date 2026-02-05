import { createContext, useContext, useEffect, useState } from "react";
import axiosInstance from "@/lib/api";

type SelectionContextType = {
  internationalDepot: any[];
  nationalDepot: any[];
  shippingLineList: any[];
  fetchSelections: () => void;
};

const SelectionContext = createContext<SelectionContextType>({
  internationalDepot: [],
  nationalDepot: [],
  shippingLineList: [],
  fetchSelections: () => {},
});

export const getInternationalDepotApi = async (params: any) => {
  const response = await axiosInstance.post(`general/international-depot`, {
    params,
  });
  return response.data;
};

export const getNationalDepotApi = async (params: any) => {
  const response = await axiosInstance.post(`general/depot`, {
    params,
  });
  return response.data;
};

export const getShippingLineApi = async (params: any) => {
  const response = await axiosInstance.post(`general/shipping-line`, {
    params,
  });
  return response.data;
};

export const getContainerTypeApi = async (params: any) => {
  const response = await axiosInstance.get(`general/container`);
  return response.data;
};
export const getCargoOwnerApi = async (params: any) => {
  const response = await axiosInstance.post(`general/cargo-owner`, {
    params,
  });
  console.log('get cargo owner response', JSON.stringify(response.data))
  return response.data;
};
export const getBrokerageServiceApi = async (params: any) => {
  const response = await axiosInstance.post(`general/brokerage-service`, {
    params,
  });
  return response.data;
};
export const getRouteApi = async (params: any) => {
  const response = await axiosInstance.post(`general/route`, {
    params,
  });
  return response.data;
};
export const getWareHouseApi = async (params: any) => {
  const response = await axiosInstance.post(`general/warehouse`, {
    params,
  });
  return response.data;
};
export const getTruckTypeApi = async (params: any) => {
  const response = await axiosInstance.get(`general/truck-type`);
  return response.data;
};

export const SelectionProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [internationalDepot, setInternationalDepot] = useState<any[]>([]);
  const [nationalDepot, setNationalDepot] = useState<any[]>([]);
  const [shippingLineList, setShippingLineList] = useState<any[]>([]);

  const fetchSelections = async () => {
    try {
      const [international] = await Promise.all([
        // getInternationalDepotApi(),
        // getNationalDepotApi(),
        getShippingLineApi({}),
      ]);
      if (international?.status === "SUCCESS")
        setInternationalDepot(international?.data || []);
      //   if (national?.status === "SUCCESS")
      //     setNationalDepot(national?.data || []);
      //   if (shipping?.status === "SUCCESS")
      //     setShippingLineList(shipping?.data || []);
    } catch (error) {
      // Optionally handle error
    }
  };

  useEffect(() => {
    fetchSelections();
    const interval = setInterval(fetchSelections, 10 * 60 * 1000); // 10 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <SelectionContext.Provider
      value={{
        // internationalDepot,
        // nationalDepot,
        shippingLineList,
        fetchSelections,
      }}
    >
      {children}
    </SelectionContext.Provider>
  );
};

export const useSelection = () => useContext(SelectionContext);
