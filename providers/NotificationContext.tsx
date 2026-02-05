import { getNotificationsApi } from "@/features/LeChan/Notifications/api";
import { RootState } from "@/store";
import { createContext, useContext, useEffect, useState } from "react";
import { useStore } from "react-redux";

// NotificationContext.tsx
const NotificationContext = createContext<{
  unreadCount: number;
  fetchUnreadCount: () => void;
  setUnreadCount: any;
}>({
  unreadCount: 0,
  fetchUnreadCount: () => {},
  setUnreadCount: () => {},
});

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const store = useStore();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async (phone?: number) => {
    try {
      const phoneNumber = (store.getState() as RootState).app.lechanProfile
        ?.mobile_phone;
      const response = await getNotificationsApi({
        phone: (phone ?? phoneNumber).trim().replace("+84", "0"),
      });
      if (response?.result?.status === "SUCCESS") {
        const unreadCount = response?.result?.data?.reduce(
          (prev: any, current: any) => prev + (current.is_read ? 0 : 1),
          0
        );
        setUnreadCount(unreadCount);
      }
    } catch (error) {}
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000); // optional: refresh every 30s
    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, fetchUnreadCount, setUnreadCount }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
