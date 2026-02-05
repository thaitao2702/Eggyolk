import {
  StyleSheet,
  Text,
  View,
  Image,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
  TextInput,
  Button,
  DeviceEventEmitter,
  Linking,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { ArrowRight, Bell } from "@/components/lechan/SVGIcons";
import { RootState, store } from "@/store";
import axiosInstance from "@/lib/api";
import { useAlert } from "@/hooks/useAlert";
import { AlertType, ScreenProps } from "@/interface";
import { PlanStatusConfig, PlanType } from "@/features/LeChan/Plan/const";
import {
  getNextStatus,
  ImageDataType,
  PlanStatusType,
} from "@/features/LeChan/Plan/type";
import { LinearGradient } from "expo-linear-gradient";
import MainButton from "@/components/buttons/MainButton";
import Icons from "@/constants/Icons";
import { ChevronRight } from "@/components/SVGIcons";
import CameraComponent from "@/components/Camera";
import Slider from "@/components/lechan/slider/Slider";
import ImagePreview from "@/components/lechan/ImagesPreview";

import * as ImagePicker from "expo-image-picker";
import { set } from "date-fns";
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import LoadingIndicator from "@/components/LoadingIndicator";
import PlanStepList from "@/features/LeChan/Plan/PlanStepList";
import CostItem from "@/features/LeChan/Plan/CostItem";
import { Item } from "react-native-paper/lib/typescript/components/Drawer/Drawer";
import BackButton from "@/components/lechan/BackButton";
import { FormProvider, useForm, useController } from "react-hook-form";
import FormTextInput from "@/components/lechan/FormInput";
import { Dropdown } from "react-native-element-dropdown";
import FormSelector from "@/components/lechan/FormSelector";
import DatePicker from "react-native-date-picker";
import DateTimePickerInput from "@/components/lechan/DateTimePicker";
import { format } from "date-fns";
import ModalComponent from "@/components/Modal";
import { formatDate, formatDateTime as formatDateTimeUtil } from "@/utils";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProblemStatus } from "@/features/LeChan/Problem/type";
import { BASE_URL, PriorityList } from "@/constants/Lechan";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

type PlanDetailType = {
  ID: number;
  code_lc: string;
  driver: string;
  car_number: string;
  partner: string;
  shipping_lines: string;
  ops: string;
  consignment_type: string;
  type_container: string;
  code_container: string;
  shipping_date: string;
  payload: number;
  route: string;
  total_price: number;
  time_status: string;
  plan_type: string;
  driver_salary?: number;
  dem?: string;
  det?: string;
  storage_limit?: string;
  business_fee?: number;
  yard_down_depot?: string;
  etc_fee?: number;
  yard_up_depot?: string;
  status_dispatch_import?: PlanStatusType;
  bill_number?: number;
  booking_number?: number;
  status_dispatch_export?: PlanStatusType;
  document_import: DocumentType[];
  image_import: Record<PlanStatusType, ImageDataType[]>;
  bill_booking_number: string;
  cost: {
    cost_data: any[];
  };
};

const DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

const formatDateTime = (date: Date, formatString: string): string => {
  return format(date, formatString);
};

export const getProblemApi = async (id: string) => {
  const response = await axiosInstance.get(`/problem/${id}`);
  return response.data;
};

export const getPlanDetailApi = async (planId: any) => {
  const response = await axiosInstance.get(`dispatch/${planId}`);
  return response.data;
};

export const putUpdateProblem = async ({
  id,
  data,
}: {
  id: number;
  data: FormData;
}) => {
  const response = await axiosInstance.put(`problem/${id}`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

const ProblemList = [
  { label: "Tai nạn", value: "0" },
  { label: "Hỏng hóc", value: "1" },
  { label: "Mất hàng", value: "2" },
  { label: "Khác", value: "3" },
];

const ProblemDetail = ({ navigation, route }: ScreenProps) => {
  const { showAlert } = useAlert();
  const form = useForm();
  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitted },
  } = form;

  const { planId, problemId } = route.params;

  const [planDetail, setPlanDetail] = useState<PlanDetailType>();

  const [isLoadingPlanDetail, setIsLoadingPlanDetail] = useState(true);

  const [isEditable, setIsEditable] = useState(false);

  const getPlanDetail = async (planId: string) => {
    try {
      setIsLoadingPlanDetail(true);
      const response = await getPlanDetailApi(planId);
      if (response?.status === "SUCCESS") {
        setPlanDetail(response?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy thông tin kế hoạch không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsLoadingPlanDetail(false);
    }
  };

  const [isLoadingProblemDetail, setIsLoadingProblemDetail] = useState(true);

  console.log("iseditable", isEditable);

  const getProblemDetail = async (problemId: string) => {
    try {
      console.log("problemId", problemId);
      setIsLoadingProblemDetail(true);
      const response = await getProblemApi(problemId);
      console.log("get problem detail response", JSON.stringify(response));
      if (response?.status === "SUCCESS") {
        const data = response?.data?.[0];
        setIsEditable(data?.status == ProblemStatus.waiting);
        form.setValue("type_problem", data?.type_problem);
        data?.occurrence_time &&
          form.setValue("occurrence_time", new Date(data?.occurrence_time));
        form.setValue("priority_problem", data?.priority_problem);
        form.setValue("address_problem", data?.address_problem);
        form.setValue("reason", data?.reason);
        form.setValue("response", data?.response);
        setImages(data?.updated_images || []);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message || "Lấy thông tin sự cố không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getProblem Detail error", error);
    } finally {
      setIsLoadingProblemDetail(false);
    }
  };

  const planType = planDetail?.plan_type;
  const planStatus =
    planDetail?.status_dispatch_import ||
    planDetail?.status_dispatch_export ||
    "received_order";

  useEffect(() => {
    getPlanDetail(planId);
    getProblemDetail(problemId);
  }, []);

  const {
    field: occurrenceField,
    fieldState: { error: occurrenceError },
  } = useController({
    name: "occurrence_time",
    control,
  });

  const [isShowCamera, setIsShowCamera] = useState(false);

  const resize = async (imageUri: string) => {
    // Get image dimensions first
    try {
      const { width, height } = await Image.getSize(imageUri);
      const maxDim = 1024;
      let targetWidth = width;
      let targetHeight = height;

      if (width > height && width > maxDim) {
        targetWidth = maxDim;
        targetHeight = Math.round((height / width) * maxDim);
      } else if (height >= width && height > maxDim) {
        targetHeight = maxDim;
        targetWidth = Math.round((width / height) * maxDim);
      }

      const context = ImageManipulator.manipulate(imageUri);
      const image = await context
        .resize({ width: targetWidth, height: targetHeight })
        .renderAsync();
      const result = await image.saveAsync({
        format: SaveFormat.JPEG,
      });
      return result?.uri;
    } catch (error) {
      console.error("Error resizing image:", error);
      return imageUri; // Return original URI if resize fails
    }
  };

  const [images, setImages] = useState<any[]>([]);
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      showAlert({ message: "Chọn ảnh thất bại", type: AlertType.danger });
    } else {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
      });

      if (!result.canceled) {
        const resizedImageUri = await resize(result?.assets[0].uri);
        const newImages = [...images, resizedImageUri].slice(-6);
        setImages(newImages);
      }
    }
  };

  const createFormData = (photoUri: any, body: { [key: string]: any }) => {
    const data = new FormData();
    photoUri.forEach((uri: any) => {
      if (uri?.url) return;
      (data as any).append("img_problem", {
        name: uri.split("/").pop(),
        type: "image/jpeg",
        uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
      });
    });
    //else data.append("image", null);

    Object.keys(body).forEach((key) => {
      data.append(key, body[key]);
    });

    return data;
  };

  const [isSubmiting, setIsSubmiting] = useState(false);
  const onSubmit = async (data: any) => {
    console.log("on submit");
    const formData = createFormData(images, {
      ...data,
      ...(data?.type_problem?.value
        ? { type_problem: data?.type_problem?.value }
        : {}),
      ...(data?.priority_problem?.value
        ? { priority_problem: data?.priority_problem?.value }
        : {}),
      ...(data?.occurrence_time
        ? {
            occurrence_time: formatDateTime(
              data?.occurrence_time,
              DATE_TIME_FORMAT
            ),
          }
        : {}),
    });
    try {
      setIsSubmiting(true);
      console.log("formData problem", formData);
      const response = await putUpdateProblem({
        id: problemId,
        data: formData,
      });
      console.log("putUpdateProblem response", response);
      if (response?.status === "SUCCESS") {
        showAlert({
          message: "Cập nhật sự cố thành công",
          type: AlertType.success,
        });
        const problemId = response?.data?.problem_id;
        getProblemDetail(problemId);
      } else if (response?.status === "ERROR") {
        console.log("error", response);
        showAlert({
          message: response?.message || "Cập nhật sự cố thất bại",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
      showAlert({
        message: "Tạo báo cáo thất bại",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  const [isVisibleDatePicker, setIsVisibleDatePicker] = useState(false);

  return (
    <SafeAreaView className="flex-1">
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      {isShowCamera && (
        <CameraComponent
          onDone={(imageUris) => {
            const newImages = [...images, ...imageUris].slice(-6);
            setImages(newImages);
            setIsShowCamera(false);
          }}
        />
      )}

      <View className="w-full px-4 h-[56px] relative z-50">
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4 z-50 ">
          <BackButton
            onPress={() => {
              //navigation.goBack();
              (navigation as any).navigate("lechan", {
                screen: "dashboard",
                params: {
                  screen: "Problem",
                  params: {
                    screen: "problem-list",
                  },
                },
              });
            }}
            color="white"
          />
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          className="rounded-full justify-center items-center absolute top-0 right-4 h-[56px]  "
          onPress={() => {}}
        >
          <Bell />
        </TouchableOpacity>
      </View>

      {isLoadingPlanDetail || isLoadingProblemDetail ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        planDetail && (
          <>
            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              style={{ display: isShowCamera ? "none" : "flex" }}
            >
              <View className="flex-row justify-between items-center px-4 py-2">
                <View
                  className="bg-white px-2.5 rounded-md h-[34px] justify-center"
                  style={[styles.shadow]}
                >
                  <Text className="text-[#133E87] text-lg font-bold">
                    {planDetail?.bill_booking_number}
                  </Text>
                </View>
                <TouchableOpacity
                  className="bg-[#133E87] h-[34px] justify-center px-3 rounded-[10px]"
                  activeOpacity={0.8}
                  onPress={() => {}}
                  style={[styles.shadow]}
                >
                  <Text className="text-white">
                    {planType === PlanType.Import ? "Nhập" : "Xuất"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.shadow]} className="px-2.5 py-4 ">
                <View
                  className="rounded-[16px] p-1"
                  style={{ backgroundColor: "#ffffffdb" }}
                >
                  <View className="flex-row">
                    <View className="px-3.5 py-2 flex-1">
                      <View>
                        <Text className="text-sm font-semibold">Số Bill </Text>
                        <Text className="text-sm">
                          {planType === PlanType.Import
                            ? planDetail?.bill_number
                            : planDetail?.booking_number}
                        </Text>
                      </View>
                    </View>
                    <View className="px-3.5 py-2 flex-1">
                      <View>
                        <Text className="text-sm font-semibold">Số Cont</Text>
                        <Text className="text-sm">
                          {planDetail?.code_container}
                        </Text>
                      </View>
                    </View>
                    <View className="px-3.5 py-2 flex-1">
                      <View className="">
                        <Text className="text-sm font-semibold">Hãng tàu</Text>
                        <Text className="text-sm">
                          {planDetail?.shipping_lines}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className="px-3.5 py-2 -mt-2">
                    <Text className="text-sm font-semibold ">Tuyến đường</Text>
                    <Text className="text-sm">{planDetail?.route}</Text>
                  </View>
                </View>
              </View>
              <Text className="px-4 text-white text-base font-bold">
                Báo cáo sự cố
              </Text>
              <View className="px-4 ">
                <View
                  className="bg-white rounded-[16px] p-4 mt-2"
                  style={[styles.shadow]}
                >
                  <FormProvider {...form}>
                    <View className="flex-1 flex-shrink-0">
                      <View className="w-full flex-row flex-shrink-0">
                        <View className="flex-1 relative flex-shrink-0 ">
                          <FormSelector
                            name="type_problem"
                            title="Loại sự cố"
                            control={control}
                            data={ProblemList}
                            rules={{
                              required: "Vui lòng chọn loại sự cố",
                            }}
                            editable={isEditable}
                          />
                        </View>
                        <View className="flex-1 ml-2 flex-shrink-0">
                          <>
                            <TouchableOpacity
                              className="mt-4 relative"
                              onPress={() =>
                                isEditable && setIsVisibleDatePicker(true)
                              }
                              activeOpacity={0.8}
                            >
                              <View className="flex-1 relative">
                                <View
                                  className="text-xs text-[#6E6E6E80] font-bold bg-white h-[40px] flex justify-center px-2 relative"
                                  style={[
                                    {
                                      borderWidth: 2,
                                      borderColor: occurrenceError
                                        ? "#FFB5A1"
                                        : "#133E87",
                                      borderRadius: 10,
                                    },
                                  ]}
                                >
                                  <View
                                    style={[
                                      {
                                        alignSelf: "flex-start",
                                        paddingLeft: 8,
                                        paddingRight: 8,
                                        backgroundColor: "white",
                                        position: "absolute",
                                        height: 16,
                                        justifyContent: "center",
                                        top: -10,
                                        left: 16,
                                        zIndex: 10,
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        {
                                          color: "black",
                                          fontSize: 12,
                                          fontWeight: "bold",
                                        },
                                      ]}
                                    >
                                      Thời gian xảy ra
                                    </Text>
                                  </View>
                                  <Text>
                                    {occurrenceField.value
                                      ? formatDateTimeUtil(
                                          occurrenceField.value
                                        )
                                      : ""}
                                  </Text>
                                </View>
                                {occurrenceError &&
                                  occurrenceError?.message && (
                                    <Text className="mt-1 pl-4 text-[#F04438]">
                                      {occurrenceError?.message}
                                    </Text>
                                  )}
                              </View>
                            </TouchableOpacity>
                          </>
                        </View>
                      </View>
                      <View className="w-full flex-row flex-shrink-0">
                        <View className="flex-1 relative ">
                          <FormTextInput
                            control={control}
                            name="address_problem"
                            title="Vị trí xảy ra"
                            placeholderTextColor="#A0A0AB"
                            ctnClassName="flex-1 flex-shrink-0"
                            editable={isEditable}
                            rules={{
                              required: "Vui lòng điền vị trí",
                            }}
                            style={{
                              height: 40,
                              borderRadius: 10,
                              borderColor: "#133E87",
                              borderWidth: 2,
                              paddingLeft: 12,
                              color: "black",
                              fontSize: 14,
                              fontWeight: 400,
                            }}
                            styles={{
                              titleCtn: {
                                left: 16,
                              },
                              title: {
                                color: "black",
                                fontSize: 12,
                              },
                            }}
                          />
                        </View>
                        <View className="flex-1 ml-2">
                          <FormSelector
                            name="priority_problem"
                            title="Mức độ ưu tiên"
                            control={control}
                            data={PriorityList}
                            rules={{
                              required: "Vui lòng chọn độ ưu tiên",
                            }}
                            editable={isEditable}
                          />
                        </View>
                      </View>
                      <View>
                        <FormTextInput
                          control={control}
                          name="reason"
                          title="Lý do"
                          placeholderTextColor="#A0A0AB"
                          editable={isEditable}
                          rules={{
                            required: "Vui lòng điền lý do",
                          }}
                          multiline
                          numberOfLines={3}
                          style={{
                            height: 60,
                            borderRadius: 10,
                            borderColor: "#133E87",
                            borderWidth: 2,
                            paddingLeft: 12,
                            paddingTop: 8,
                            textAlignVertical: "top",
                            color: "#2a2727",
                          }}
                          styles={{
                            titleCtn: {
                              left: 16,
                            },
                            title: {
                              color: "black",
                              fontSize: 12,
                            },
                          }}
                        />
                      </View>
                      <View>
                        <FormTextInput
                          control={control}
                          name="response"
                          title="Phản hồi"
                          placeholderTextColor="#A0A0AB"
                          editable={false}
                          // rules={{
                          //   required: "Vui lòng điền phản hồi",
                          // }}
                          multiline
                          numberOfLines={3}
                          style={{
                            height: 60,
                            borderRadius: 10,
                            borderColor: "#133E87",
                            borderWidth: 2,
                            paddingLeft: 12,
                            paddingTop: 8,
                            textAlignVertical: "top",
                            color: "#2a2727",
                          }}
                          styles={{
                            titleCtn: {
                              left: 16,
                            },
                            title: {
                              color: "black",
                              fontSize: 12,
                            },
                          }}
                        />
                      </View>
                    </View>
                  </FormProvider>

                  {images?.length > 0 && (
                    <View className="mt-4">
                      <ImagePreview
                        images={images}
                        getImage={(image) => {
                          return image?.url ? BASE_URL + image?.url : image;
                        }}
                        isImageDeleteAble={(image) => {
                          return typeof image === "string";
                        }}
                        isDeleteAble={true}
                      />
                    </View>
                  )}
                  {isEditable && (
                    <>
                      <View className="flex-row justify-between py-2">
                        <MainButton
                          title="Tải ảnh lên"
                          onPress={() => {
                            pickImage();
                          }}
                          rippleColor="#ffd16f"
                          style={{
                            height: 36,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: "white",
                            backgroundColor: "#E89F02",
                            marginTop: 16,
                            flex: 1,
                            marginRight: 8,
                          }}
                        />
                        <MainButton
                          title="Chụp ảnh"
                          onPress={() => {
                            setIsShowCamera(true);
                          }}
                          rippleColor="#ffd16f"
                          style={{
                            height: 36,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: "white",
                            backgroundColor: "#E89F02",
                            marginTop: 16,
                            width: "100%",
                            flex: 1,
                          }}
                        />
                      </View>

                      <MainButton
                        title="Cập nhật"
                        onPress={handleSubmit(onSubmit)}
                        rippleColor="#ffd16f"
                        style={{
                          height: 36,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: "white",
                          backgroundColor: "#E89F02",
                          width: "100%",
                          flex: 1,
                        }}
                        isLoading={isSubmiting}
                      />
                    </>
                  )}
                </View>
              </View>
            </ScrollView>
            <ModalComponent
              isVisible={isVisibleDatePicker}
              onClose={() => {
                setIsVisibleDatePicker(false);
              }}
              styles={{
                modalContent: {
                  height: 250,
                  maxWidth: "80%",
                  position: "relative",
                  borderBottomRightRadius: 18,
                  borderBottomLeftRadius: 18,
                },
                titleContainer: {
                  justifyContent: "center",
                  borderBottomWidth: 1,
                  borderBottomColor: "#F4F4F5",
                },
                modalContainer: {
                  justifyContent: "center",
                  alignItems: "center",
                },
              }}
              title="Chọn thời gian xảy ra"
            >
              <View className="flex-1 justify-center items-center">
                <DatePicker
                  date={occurrenceField.value || new Date()}
                  onDateChange={occurrenceField.onChange}
                  mode="datetime"
                  theme="light"
                  locale="vi-VN"
                />
              </View>
            </ModalComponent>
          </>
        )
      )}
    </SafeAreaView>
  );
};

export default ProblemDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.9,
    shadowRadius: 5.46,

    elevation: 9,
  },

  ctn: {
    borderRadius: 8,
  },
  dropdown: {
    height: 30,
    borderRadius: 10,
    borderColor: "#133E87",
    borderWidth: 2,
    paddingLeft: 8,
  },
  icon: {
    marginRight: 5,
  },
  placeholderStyle: {
    fontSize: 14,
    color: "white",
  },
  selectedTextStyle: {
    fontSize: 14,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
});
