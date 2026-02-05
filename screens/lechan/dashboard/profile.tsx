import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Animated,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import * as ImagePicker from "expo-image-picker";
import { useAlert } from "@/hooks/useAlert";
import { AlertType, ScreenProps } from "@/interface";
import { useShowLoading } from "@/hooks/useShowLoading";
import { AntDesign, Ionicons, MaterialIcons } from "@expo/vector-icons";
import PageTitleWithBackBtn from "@/components/lechan/PageTitleWithBackBtn";
import { formatPrice } from "@/utils";
import {
  ChevronRight,
  Exit,
  Magnifier,
  Setting,
} from "@/components/lechan/SVGIcons";
import axiosInstance from "@/lib/api";
import { RootState, store } from "@/store";
import { SafeAreaView } from "react-native-safe-area-context";
import { Role } from "@/interface/lechan";
import { useNotification } from "@/providers/NotificationContext";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";
import { LinearGradient } from "expo-linear-gradient";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import CircularProgress from "@/components/lechan/CircularProgress";
import MainButton from "@/components/buttons/MainButton";
import Permission from "@/components/lechan/Permission";
import Constants from "expo-constants";
import { useDispatch } from "react-redux";
import { toggleDevMode } from "@/store/reducers/appReducer";
import { HeightProvider } from "@/components/HeightContextProvider";
import { BASE_URL } from "@/constants/Lechan";

type ProfileDataType = {
  id: number;
  name: string;
  phone: number;
  image: any;
  total_salary: number;
};

type subPageType = "profile" | "fuelCheck";

type MileageData = {
  license_plate_number: string;
  normalized_registration_no: string;
  mileage_after_change: number;
  change_date: boolean;
  last_km: number;
  need_oil_change: boolean;
  driver_license: string;
};

export const postGetProfileApi = async (params: any) => {
  const response = await axiosInstance.post(`profile`, {
    params,
  });
  console.log("profile request param", {
    params,
  });
  return response.data;
};

export const getMileage = async () => {
  const response = await axiosInstance.get(`mileage/get_mileage`);
  return response.data;
};

export const postResetMileage = async () => {
  const response = await axiosInstance.post(`mileage/reset_mileage`);
  return response.data;
};

const Profile = ({ route, navigation }: ScreenProps) => {
  const dispatch = useDispatch();
  const version = Constants?.expoConfig?.version;
  const { showAlert } = useAlert();
  const { showLoading } = useShowLoading();
  const [file, setFile] = useState<any>(null);
  const [error, setError] = useState(null);
  const phoneNumber = (store.getState() as RootState).app.lechanProfile
    ?.mobile_phone;
  const id = (store.getState() as RootState).app.lechanProfile?.id;
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const isDriver = role === Role.DRIVER;
  const isOPS = role === Role.OPS;
  const isCustomer = role === Role.CUSTOMER;

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      showLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });
      showLoading(false);

      if (!result.canceled) {
        result?.assets[0] && setFile(result?.assets[0]);
        setError(null);
      }
    }
  };

  const onClearImage = () => setFile(null);
  const { setUnreadCount } = useNotification();

  const [isShowSalary, setIsShowSalary] = useState(false);

  const [profileData, setProfileData] = useState<ProfileDataType>();
  const [isLoading, setIsLoading] = useState(true);
  const fetchData = async () => {
    try {
      console.log("user id", id);
      setIsLoading(true);
      const response = await postGetProfileApi({ ID: id });

      console.log("profile response", JSON.stringify(response));

      if (response?.result?.status === "SUCCESS") {
        console.log("profile data", response?.result?.data);
        setProfileData(response?.result?.data);
        if (response?.result?.data?.image)
          setFile({ uri: BASE_URL + response?.result?.data?.image });
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy thông người dùng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getprofileApi", error);
    } finally {
      setIsLoading(false);
    }
  };

  const [subPage, setSubPage] = useState<subPageType>("profile");
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const changeSubPage = (newSubPage: subPageType) => {
    if (newSubPage === subPage) return;

    // Fade out current content
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      // Change subpage and fade in new content
      setSubPage(newSubPage);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    });
  };

  const [mileageData, setMileageData] = useState<MileageData>();
  const [isFetchingMileage, setIsFetchingMileage] = useState(true);
  const fetchMileage = async () => {
    try {
      setIsFetchingMileage(true);
      const response = await getMileage();

      console.log("getMileage response", JSON.stringify(response));
      if (response?.status === "SUCCESS") {
        setMileageData(response?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.message || "Lấy thông tin dầu xe không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getprofileApi", error);
    } finally {
      setIsFetchingMileage(false);
    }
  };

  const [isResettingMileage, setIsResettingMileage] = useState(false);
  const resetMileage = async () => {
    try {
      setIsResettingMileage(true);
      const response = await postResetMileage();

      console.log("postResetMileage response", JSON.stringify(response));
      if (response?.status === "SUCCESS") {
        setMileageData(response?.data);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.message || "Cập nhật dầu xe không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getprofileApi", error);
    } finally {
      setIsResettingMileage(false);
    }
  };

  useEffect(() => {
    if (subPage === "fuelCheck") {
      fetchMileage();
    } else {
      setMileageData(undefined);
    }
  }, [subPage]);

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <SafeAreaView className="flex-1">
      <StatusBar translucent backgroundColor="transparent" />
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <PageTitleWithBackBtn
        title="Hồ sơ của tôi"
        showHomeBtn
        showBackBtn={subPage === "fuelCheck"}
        onPressBackBtn={() => changeSubPage("profile")}
      />
      {isLoading ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <View className="flex-1" style={{ paddingBottom: 60 }}>
          <TouchableOpacity
            className="w-full items-center mt-6"
            //onPress={pickImage}
            activeOpacity={0.8}
          >
            {file ? (
              <View>
                <Image
                  source={{
                    uri: file?.uri,
                  }}
                  key={Date.now()}
                  className="w-[100px] h-[100px] rounded-full"
                />

                {false && (
                  <TouchableOpacity
                    onPress={onClearImage}
                    className="absolute -top-2 -right-2 rounded-full bg-[#f7f7f7] w-7 h-7 justify-center items-center"
                  >
                    <MaterialIcons name="close" color="#18181B" size={23} />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View className="w-[100px] h-[100px] bg-gray-100 rounded-full items-center justify-center">
                <AntDesign name="user" size={24} color="black" />
              </View>
            )}
            <Text className="text-white font-semibold text-sm mt-2">
              {profileData?.name}
            </Text>
            {error && <Text>{error}</Text>}
          </TouchableOpacity>
          <View className="w-full items-center mt-2">
            <Text className="text-white text-xs"> {profileData?.phone}</Text>
          </View>
          <View className="mt-6 flex-1">
            {subPage === "profile" && (
              <View className="px-6">
                {isDriver && (
                  <View
                    className="bg-white  px-4 py-3"
                    style={{ borderRadius: 10 }}
                  >
                    <View className="flex-row items-center">
                      <Text className="text-[#133E87] text-base">
                        Tổng thu nhập VND
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        className="w-[40px] items-center justify-center "
                        onPress={() => setIsShowSalary((prev) => !prev)}
                      >
                        <Ionicons
                          name={isShowSalary ? "eye" : "eye-off"}
                          size={22}
                          color="#133E87"
                        />
                      </TouchableOpacity>
                    </View>
                    <View>
                      <Text className="text-[#133E87] text-2xl font-bold">
                        {isShowSalary
                          ? formatPrice(profileData?.total_salary || 0)
                          : "*******"}
                      </Text>
                    </View>
                  </View>
                )}
                <Animated.View
                  className="bg-white mt-6  px-4 "
                  style={{ borderRadius: 10, opacity: fadeAnim }}
                >
                  {false && (
                    <View className="flex-row items-center justify-between border-[#00000066] border-b-2">
                      <Text className="text-sm text-[#133E87] pl-2 py-4 ">
                        Thông tin cơ bản
                      </Text>
                      <ChevronRight />
                    </View>
                  )}

                  <Permission requirement={[Role.DRIVER]}>
                    <TouchableOpacity
                      className="flex-row items-center justify-between border-[#00000066] border-b-2"
                      onPress={() => changeSubPage("fuelCheck")}
                      activeOpacity={0.8}
                    >
                      <Text className="text-sm text-[#133E87] pl-2 py-4 ">
                        Kiểm tra dầu động cơ
                      </Text>
                      <ChevronRight />
                    </TouchableOpacity>
                  </Permission>
                  <TouchableOpacity
                    className="flex-row items-center justify-between border-[#00000066] border-b-2"
                    activeOpacity={0.8}
                    onPress={() => {
                      navigation.navigate("lechan", {
                        screen: "login",
                      });
                      setUnreadCount(0);
                    }}
                  >
                    <Text className="text-sm text-[#133E87] pl-2 py-4 ">
                      Đăng xuất
                    </Text>
                    <ChevronRight />
                  </TouchableOpacity>
                  <View className="flex-row items-center justify-between border-[#00000066]">
                    <Text className="text-sm text-[#133E87] pl-2 py-4 ">
                      Phiên bản {version}
                    </Text>
                  </View>
                  {/* <TouchableOpacity
                    className="flex-row items-center justify-between border-[#00000066] border-t-2"
                    activeOpacity={0.8}
                    onPress={() => {
                      dispatch(toggleDevMode());
                    }}
                  >
                    <Text className="text-sm text-[#133E87] pl-2 py-4 ">
                      Toggle Dev Mode
                    </Text>
                    <ChevronRight />
                  </TouchableOpacity> */}
                </Animated.View>
              </View>
            )}
            {subPage === "fuelCheck" && (
              <View className="flex-1">
                <Animated.View
                  className="mt-6 p-4 relative flex-1"
                  style={[{ borderRadius: 30, opacity: fadeAnim }]}
                >
                  <LinearGradient
                    colors={["#FFFFFF", "#FFFFFFAB"]}
                    className="absolute bottom-0 left-0 right-0 top-0 "
                    style={{ borderRadius: 30 }}
                  />
                  <View
                    style={{
                      borderTopRightRadius: 30,
                      borderTopLeftRadius: 30,
                    }}
                    className="flex-1"
                  >
                    {isFetchingMileage ? (
                      <View className="w-full h-full flex justify-center">
                        <ActivityIndicator
                          size={"large"}
                          color="#255094"
                          className="z-10"
                        />
                      </View>
                    ) : (
                      <View
                        className="flex flex-col justify-between flex-1"
                        style={{
                          justifyContent: mileageData?.need_oil_change
                            ? "space-between"
                            : "start",
                        }}
                      >
                        <View
                          className="px-6 py-2 flex-row relative rounded-[36px]"
                          style={styles.shadow}
                        >
                          <LinearGradient
                            colors={["#234F94", "#5177A7"]}
                            className="absolute bottom-0 left-0 right-0 top-0 bg-gray-400"
                            style={{ borderRadius: 36 }}
                          />
                          <HeightProvider>
                            <View>
                              <Title styles={TitleStyle}>
                                Tổng số km sau thay dầu
                              </Title>
                              <Title styles={TitleStyle}>
                                Ngày thay dầu gần nhất
                              </Title>
                              <Title styles={TitleStyle}>Biển số xe</Title>
                            </View>
                            <View className="pl-4">
                              <FieldValue style={styles.fieldValue}>
                                <Text className="text-white">
                                  {mileageData?.mileage_after_change
                                    ?.toLocaleString()
                                    .replace(/\,/g, ".")}
                                </Text>
                              </FieldValue>
                              <FieldValue style={styles.fieldValue}>
                                <Text className="text-white">
                                  {mileageData?.change_date}
                                </Text>
                              </FieldValue>
                              <FieldValue style={styles.fieldValue}>
                                <Text className="text-white">
                                  {mileageData?.driver_license}
                                </Text>
                              </FieldValue>
                            </View>
                          </HeightProvider>
                        </View>
                        <View
                          className="w-full py-4 items-center"
                          style={{
                            marginTop: mileageData?.need_oil_change ? 0 : 30,
                          }}
                        >
                          <CircularProgress
                            milesPassed={mileageData?.mileage_after_change}
                          />
                        </View>
                        {mileageData?.need_oil_change && (
                          <View className="w-full mb-4">
                            <MainButton
                              title="Thay dầu"
                              onPress={() => {
                                resetMileage();
                              }}
                              isLoading={isResettingMileage}
                              style={{
                                backgroundColor: !mileageData?.need_oil_change
                                  ? "#9ca3af"
                                  : "#234F94",
                                borderRadius: 24,
                                ...styles.shadow,
                              }}
                              rippleColor="#5177A7"
                              textStyle={{ fontSize: 28, lineHeight: 52 }}
                              isDisabled={!mileageData?.need_oil_change}
                            />
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                </Animated.View>
              </View>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  titleCtn: {
    height: 22,
  },
  titleText: {
    color: "white",
  },
  fieldValue: {
    height: 22,
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.32,
    shadowRadius: 5.46,

    elevation: 2,
  },
});

const TitleStyle = {
  ctnStyle: styles.titleCtn,
  textStyle: styles.titleText,
};
