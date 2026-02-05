import axios, { AxiosRequestConfig } from "axios";
import CookieManager from "@react-native-cookies/cookies";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { store } from "@/store";
import { setLog } from "@/store/reducers/appReducer";

//const baseURL = "http://10.0.2.2:8069/";
//const baseURL = "http://192.168.1.101:8000/";

//const baseURL = "http://localhost:8069/";

//const baseURL = "https://lechan.bnw.ventures/";
const baseURL = "https://trucking.lechan.net/";

//const baseURL = "https://dev-eggyolk.bnw.ventures/";

const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    await CookieManager.clearAll();
    const cookie = await AsyncStorage.getItem("eggyolk_cookies");
    if (cookie) {
      config.headers.cookie = JSON.parse(cookie);
      const headerCookie = (
        JSON.parse(cookie) as { name: string; value: string }[]
      )
        .map(({ name, value }) => `${name}=${value}`)
        .join("; ");
      config.headers.cookie = headerCookie;
      config.headers.Cookie = headerCookie;
    }
    //store.dispatch(setLog("request cookie: " + JSON.stringify(cookie)));
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  async (response) => {
    const setCookieHeader = response.headers["set-cookie"];
    if (setCookieHeader) {
      const cookies = setCookieHeader.map((cookie) => {
        const [cookieString] = cookie.split(";");
        const [name, value] = cookieString.split("=");
        return { name, value };
      });

      const prevCookies = await AsyncStorage.getItem("eggyolk_cookies");
      if (prevCookies) {
        const _prevCookies = JSON.parse(prevCookies);
        _prevCookies.forEach((prevCookie: { name: string; value: string }) => {
          if (cookies.findIndex(({ name }) => name === prevCookie.name) === -1)
            cookies.push(prevCookie);
        });
      }

      const cookiesToSet = JSON.stringify(cookies);

      await AsyncStorage.setItem("eggyolk_cookies", cookiesToSet);
    }

    const cookies = await AsyncStorage.getItem("eggyolk_cookies");
    const log = {
      status: response?.status,
      url: response?.config?.url,
      cookie: cookies ? JSON.stringify(JSON.parse(cookies)) : null,
      data: JSON.stringify(response?.data),
      setCookieHeader: JSON.stringify(setCookieHeader),
    };
    store.dispatch(setLog(JSON.stringify(log)));
    return response;
  },
  function (error) {
    store.dispatch(setLog(JSON.stringify(error)));
    return Promise.reject(error);
  }
);

export default axiosInstance;
