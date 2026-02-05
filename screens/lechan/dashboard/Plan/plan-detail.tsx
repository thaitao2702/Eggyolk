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
  StyleProp,
} from "react-native";
import React, { useEffect, useState } from "react";
import { ArrowRight, Bell, Warning } from "@/components/lechan/SVGIcons";
import { RootState, store } from "@/store";
import axiosInstance from "@/lib/api";
import { useAlert } from "@/hooks/useAlert";
import { AlertType, ScreenProps } from "@/interface";

import { pick, keepLocalCopy } from "@react-native-documents/picker";
import {
  BASE_URL,
  PlanStatusConfig,
  PlanType,
} from "@/features/LeChan/Plan/const";
import {
  AttachmentType,
  CostItemType,
  DocumentType,
  getNextStatus,
  ImageDataType,
  PlanDetailType,
  PlanStatusType,
} from "@/features/LeChan/Plan/type";
import { LinearGradient } from "expo-linear-gradient";
import MainButton from "@/components/buttons/MainButton";
import Icons from "@/constants/Icons";
import { ChevronRight } from "@/components/SVGIcons";
import CameraComponent from "@/components/Camera";

import { set } from "date-fns";
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import LoadingIndicator from "@/components/LoadingIndicator";
import PlanStepList from "@/features/LeChan/Plan/PlanStepList";
import CostItem from "@/features/LeChan/Plan/CostItem";
import { Item } from "react-native-paper/lib/typescript/components/Drawer/Drawer";
import BackButton from "@/components/lechan/BackButton";
import Permission from "@/components/lechan/Permission";
import { Role } from "@/interface/lechan";
import { SafeAreaView } from "react-native-safe-area-context";
import ConfirmModal from "@/components/ConfirmModal";
import EOrderList from "@/features/LeChan/Plan/EOrder";
import {
  getInternationalDepotApi,
  getNationalDepotApi,
  getShippingLineApi,
  useSelection,
} from "@/providers/SelectionContext";
import DropdownSelection from "@/components/lechan/DropdownSelection";
import { FormProvider, useController, useForm } from "react-hook-form";
import FormTextInput from "@/components/form/Input";
import ModalComponent from "@/components/Modal";
import DatePicker from "react-native-date-picker";
import FieldValue from "@/components/lechan/FieldValue";
import Title from "@/components/lechan/Title";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import Constants from "expo-constants";
import AsyncDropdownSelection from "@/components/lechan/AsyncDropdownSelection";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import { DevMode } from "@/App";
import { HeightProvider } from "@/components/HeightContextProvider";
import { formatPrice } from "@/utils";
import MapScreen from "@/features/LeChan/Tracking/Map";

type CostType = {
  id: number;
  name: string;
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return "";
  const [datePart, time] = dateString.split(" ");
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return "";
  return `${time} ${day}/${month}/${year}`;
};

export const getCostListApi = async () => {
  const response = await axiosInstance.get("dispatch/costs");
  return response.data;
};

export const postUploadImageChangeStatusApi = async (data: FormData) => {
  const response = await axiosInstance.post("dispatch/upload_image", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const postEOrderApi = async (data: FormData) => {
  const response = await axiosInstance.post("ops/e_order", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const postDocumentApi = async (data: FormData) => {
  const response = await axiosInstance.post("ops/service", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getPlanDetailApi = async (planId: any) => {
  const response = await axiosInstance.get(`dispatch/${planId}`);
  return response.data;
};

export const postUpdatePlanInfo = async (id: number, params: any) => {
  const response = await axiosInstance.put(`dispatch/${id}`, { params });
  return response.data;
};

type CameraUpdateDataType = {
  uris: string[];
  type: "cost" | "step";
  id: string;
};

const PlanDetail = ({ navigation, route }: ScreenProps) => {
  const { showAlert } = useAlert();

  const { id, isEditable } = route.params;

  console.log("id", id);

  const [planDetail, setPlanDetail] = useState<PlanDetailType>();

  const [isLoading, setIsLoading] = useState(true);

  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const isInfoEditAble = role === Role.OPS;
  const isCustomerDriver = role === Role.CUSTOMER_DRIVER;

  console.log("isInfoEditAble", isInfoEditAble);
  const isImportPlan = planDetail?.plan_type === PlanType.Import;

  const planType = planDetail?.plan_type;
  const planStatus =
    planDetail?.status_dispatch_import ||
    planDetail?.status_dispatch_export ||
    "received_order";

  const currentPlanStatus = getNextStatus(planStatus || "received_order");

  const limitedImage =
    PlanStatusConfig[currentPlanStatus as PlanStatusType]?.[planType]
      ?.imagesConfig || [];

  const { nationalDepot, shippingLineList } = useSelection();

  const [planStepData, setPlanStepData] =
    useState<Record<PlanStatusType, any>>(PlanStatusConfig);
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await getPlanDetailApi(id);

      if (response?.status === "SUCCESS") {
        console.log(
          '"getPlanApi response", response)',
          JSON.stringify(response?.data)
        );
        setPlanDetail(response?.data);
        mapPlanInfo(response?.data);
        const planType = response?.data?.plan_type;
        setPlanStepData(() => {
          const planData = Object.entries(PlanStatusConfig).reduce(
            (prev, [step, data]) => {
              prev[step as PlanStatusType] = {
                ...data,
                images: response?.data?.[`image_${planType}`][step] || [],
              };
              return prev;
            },
            {} as Record<PlanStatusType, any>
          );
          console.log("planData", planData);
          return planData;
        });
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
      setIsLoading(false);
    }
  };

  const { payment } = planDetail || {};
  // const isShowCostList =
  //   (role === Role.DRIVER && payment === "drv") ||
  //   (role === Role.OPS && payment === "ops");

  const createFormData = (photoUri: any, body: { [key: string]: any }) => {
    const data: any = new FormData();
    photoUri.forEach((uri: string) => {
      data.append("image_data", {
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

  const [costList, setCostList] = useState<CostItemType[]>([]);
  const [costListProcessed, setCostListProcessed] = useState<CostItemType[]>(
    []
  );
  const getCostList = async () => {
    try {
      setIsLoading(true);
      const response = await getCostListApi();
      if (response?.status === "success") {
        setCostList(
          role === Role.DRIVER ? response?.data?.drv : response?.data?.ops
        );
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (err) {
      console.log("get costlist err", err);
    } finally {
      setIsLoading(false);
    }
  };

  const [isSubmiting, setIsSubmiting] = useState(false);
  const uploadImageChangeStatus = async (images: string[]) => {
    const data = createFormData(images, {
      dispatch_id: id,
      status_image: getNextStatus(planStatus as PlanStatusType),
    });
    console.log("uploadImageChangeStatus data", data);
    try {
      setIsSubmiting(true);
      const response = await postUploadImageChangeStatusApi(data);
      console.log("uploadImageChangeStatus response", response);
      if (response?.status === "success") {
        //setImageUris([]);
        showAlert({
          message: "Cập nhật ảnh thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.result?.message || "Cập nhật ảnh không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsSubmiting(false);
    }
  };

  const createEOrderFormData = (
    updateData: any,
    body: { [key: string]: any }
  ) => {
    const data = new FormData();
    updateData.forEach((d: any) => {
      if (typeof d === "string")
        (data as any).append("e_order", {
          name: d.split("/").pop(),
          type: "image/jpeg",
          uri: Platform.OS === "android" ? d : d.replace("file://", ""),
        });
      else
        (data as any).append("e_order", {
          name: d?.name || d?.fileName,
          type: d?.mimeType || d?.type,
          uri: Platform.OS === "android" ? d.uri : d.uri.replace("file://", ""),
        });
    });

    Object.keys(body).forEach((key) => {
      data.append(key, body[key]);
    });

    return data;
  };

  const [isSubmitingEOrder, setIsSubmitingEOrder] = useState(false);
  const submitEOrder = async (dataProp: string[]) => {
    const data = createEOrderFormData(dataProp, {
      dispatch_id: id,
    });
    try {
      setIsSubmitingEOrder(true);
      const response = await postEOrderApi(data);
      console.log("submitEOrder response", response);
      if (response?.status === "SUCCESS") {
        showAlert({
          message:
            response?.result?.message || "Cập nhật lệnh điện tử thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.message || "Cập nhật lệnh điện tử không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("submitEOrder error", error);
    } finally {
      setIsSubmitingEOrder(false);
    }
  };

  const createUploadDocumentFormData = (
    files: any,
    body: { [key: string]: any }
  ) => {
    const data: any = new FormData();
    files.forEach((file: any) => {
      (data as any).append("service_files", {
        name: file?.name || file?.fileName,
        type: file?.mimeType || file?.type,
        uri:
          Platform.OS === "android"
            ? file.uri
            : file.uri.replace("file://", ""),
      });
    });

    Object.keys(body).forEach((key) => {
      data.append(key, body[key]);
    });

    return data;
  };
  const [isSubmitingDocument, setIsSubmitingDocument] = useState(false);
  const uploadDocument = async ({
    documents,
    documentId,
  }: {
    documents: any[];
    documentId: number;
  }) => {
    const data = createUploadDocumentFormData(documents, {
      dispatch_id: id,
      fleet_document_id: documentId,
    });
    console.log("uploadDocument data", data);
    try {
      setIsSubmitingDocument(true);
      const response = await postDocumentApi(data);
      if (response?.status === "success") {
        showAlert({
          message: "Cập nhật tài liệu thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.status === "error" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.message || "Cập nhật tài liệu không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("submit document error", error);
    } finally {
      setIsSubmitingDocument(false);
    }
  };

  const onSubmitCostSuccess = () => {
    fetchData();
  };

  const initPushNotificationEvent = () => {
    const subscription = DeviceEventEmitter.addListener(
      "PUSH_NOTIFICATION", // Event name
      (event) => {
        if (
          event?.data?.type === "UPDATE_PLAN" &&
          event?.data?.data?.planId == id
        )
          fetchData();
      }
    );
  };

  useEffect(() => {
    fetchData();
    getCostList();
    initPushNotificationEvent();
  }, []);

  useEffect(() => {
    const mergeCostData = () => {
      if (planDetail && planDetail.cost && planDetail.cost.cost_data) {
        const mergedCostList = costList.map((cost) => {
          const costData = planDetail.cost.cost_data.find(
            (data) => data.id === cost.id
          );
          return costData ? { ...cost, ...costData } : cost;
        });
        setCostListProcessed(mergedCostList);
      }
    };

    if (!isLoading) {
      mergeCostData();
    }
  }, [isLoading, costList, planDetail]);

  const [isShowCamera, setIsShowCamera] = useState(false);
  const [activeStep, setActiveStep] = useState<PlanStatusType>();
  const [isUpdatingPlanImage, setIsUpdatingPlanImage] = useState(false);
  const [cameraUpdateDataType, setCameraUpdateDataType] = useState<
    "step" | "cost" | "e-order"
  >();
  const [updatingImageCostId, setUpdatingImageCostId] = useState<number>();

  const [isShowPlanInfo, setIsShowPlanInfo] = useState(false);

  const [cameraUpdateData, setCameraUpdateData] =
    useState<CameraUpdateDataType>();

  const [isShowConfirmModal, setIsShowConfirmModal] = useState(false);

  const isAllCostDone = costListProcessed.every(
    (item) => item.state === "approved"
  );

  const [isUpdateCostListStatus, setIsUpdateCostListStatus] = useState(false);
  const updateCostListStatus = async () => {
    setIsUpdateCostListStatus(true);
    try {
      const response = await postDoneCostApi({
        code: planDetail?.code_lc,
        employee: planDetail?.payment,
      });
      console.log("params", {
        code: planDetail?.code_lc,
        employee: planDetail?.payment,
      });
      console.log("response", response);
      if (response?.result?.status == "SUCCESS") {
        showAlert({
          message: "Cập nhật trạng thái chi phí thành công",
          type: AlertType.success,
        });
        setIsShowConfirmModal(false);
      } else {
        console.log("updateCostList error", response);
      }
      setIsUpdateCostListStatus(false);
    } catch (error) {
      showAlert({
        message: "Cập nhật trạng thái  chi phí không thành công",
        type: AlertType.danger,
      });
      console.log("updateCostList error", error);
      setIsUpdateCostListStatus(false);
    }
  };

  const form = useForm();
  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitted },
    getValues,
    setValue,
  } = form;

  const [selectedUpDepot, setSelectedUpDepot] = useState<{
    id: string | number;
    name: string;
  }>();
  const [selectedDownDepot, setSelectedDownDepot] = useState<{
    id: string | number;
    name: string;
  }>();
  const [selectedShippingLine, setSelectedShippingLine] = useState<{
    id: string | number;
    name: string;
  }>();

  const [isVisibleDatePicker, setIsVisibleDatePicker] = useState(false);
  const [selectedDateField, setSelectedDateField] = useState("");

  const mapPlanInfo = (data: any) => {
    if (data?.shipping_lines_id)
      setSelectedShippingLine({
        id: data?.shipping_lines_id,
        name: data?.shipping_lines || "",
      });
    if (data?.yard_up_depot_id)
      setSelectedUpDepot({
        id: data?.yard_up_depot_id,
        name: data?.yard_up_depot || "",
      });
    if (data?.yard_down_depot_id)
      setSelectedDownDepot({
        id: data?.yard_down_depot_id,
        name: data?.yard_down_depot || "",
      });
    if (data?.dem) setValue("dem", new Date(data?.dem));
    if (data?.det) setValue("det", new Date(data?.det));
    if (data?.storage_limit)
      setValue("storage_limit", new Date(data?.storage_limit));
    if (data?.doc) setValue("doc", new Date(data?.doc));
    if (data?.cy) setValue("cy", new Date(data?.cy));
    if (data?.payload) setValue("payload", data.payload);
    console.log("data?.payload", data?.payload);
  };

  const [isUpdatingPlanInfo, setIsUpdatingPlanInfo] = useState(false);
  const updatePlanInfo = async (data: any) => {
    let updateData: any = {};
    if (data?.dem) updateData.dem = formatDateTime(data?.dem);
    if (data?.dem) updateData.det = formatDateTime(data?.det);
    if (data?.storage_limit)
      updateData.storage_limit = formatDateTime(data?.storage_limit);
    if (data?.doc) updateData.doc = formatDateTime(data?.doc);
    if (data?.cy) updateData.cy = formatDateTime(data?.cy);
    if (data?.payload) updateData.payload = data.payload;
    if (selectedUpDepot) updateData.yard_up_depot = selectedUpDepot.id;
    if (selectedDownDepot) updateData.yard_down_depot = selectedDownDepot.id;
    if (selectedShippingLine)
      updateData.shipping_lines = selectedShippingLine.id;
    console.log("updateData", updateData);
    try {
      setIsUpdatingPlanInfo(true);
      const response = await postUpdatePlanInfo(id, updateData);
      console.log("update plan info response", response);
      if (response?.status === "SUCCESS") {
        //setImageUris([]);
        showAlert({
          message: "Cập nhật thông tin kế hoạch thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.message || "Cập nhật thông tin kế hoạch không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsUpdatingPlanInfo(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 w-full relative"
      behavior="padding"
      style={{ paddingTop: Constants.statusBarHeight }}
    >
      <DevMode />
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
            setIsShowCamera(false);
            if (cameraUpdateDataType === "step") {
              setPlanStepData((prev) => {
                const newData = { ...prev };
                newData[currentPlanStatus as PlanStatusType].images = [
                  ...newData[currentPlanStatus as PlanStatusType].images,
                  ...imageUris,
                ].slice(-8);
                return newData;
              });
            } else if (cameraUpdateDataType === "cost") {
              setCameraUpdateData({
                uris: imageUris,
                type: "cost",
                id: updatingImageCostId?.toString() as string,
              });

              DeviceEventEmitter.emit("CAMERA_UPDATE", {
                uris: imageUris,
                type: "cost",
                id: updatingImageCostId?.toString() as string,
              });
            } else if (cameraUpdateDataType === "e-order") {
              DeviceEventEmitter.emit("CAMERA_UPDATE", {
                uris: imageUris,
                type: "e-order",
              });
            }
          }}
        />
      )}

      <View
        className="w-full px-4 h-[56px] relative z-50"
        style={{
          display: isShowCamera ? "none" : "flex",
        }}
      >
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4 z-50 ">
          <BackButton
            onPress={() => {
              navigation.goBack();
            }}
            color="white"
          />
        </View>
        <NotificationIcon />
      </View>

      {isLoading ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        planDetail && (
          <View
            className="flex-1 "
            style={{ display: isShowCamera ? "none" : "flex" }}
          >
            <View className="flex-row justify-between items-center px-2.5 py-2">
              <View className="bg-white px-2.5 rounded-[8px] h-[34px] justify-center">
                <Text className="text-[#133E87] text-lg font-bold">
                  {planDetail?.bill_booking_number}
                </Text>
              </View>
              <TouchableOpacity
                className="bg-[#133E87] h-[34px] justify-center px-3 rounded-[10px]"
                activeOpacity={0.8}
                onPress={() => {}}
              >
                <Text className="text-white">
                  {planType === PlanType.Import ? "Nhập" : "Xuất"}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 100 + Constants.statusBarHeight - 10,
              }}
            >
              <View className="py-2 ">
                <View
                  className="rounded-[10px]"
                  style={{ backgroundColor: "#ffffffdb" }}
                >
                  <TouchableOpacity
                    className="h-[52px] flex-row justify-between items-center px-2.5"
                    activeOpacity={0.8}
                    onPress={() => setIsShowPlanInfo((prev) => !prev)}
                  >
                    <Text className="font-bold text-lg text-[#133E87] ">
                      Thông tin kế hoạch
                    </Text>

                    <View className="flex-row items-center justify-end ">
                      <Permission requirement={[Role.OPS]}>
                        <TouchableOpacity
                          onPress={handleSubmit(updatePlanInfo)}
                          style={{
                            backgroundColor: "#133E87",
                            height: 32,
                            marginRight: 8,
                            borderRadius: 10,
                            alignItems: "center",
                            justifyContent: "center",
                            width: 86,
                          }}
                          activeOpacity={0.8}
                        >
                          {isUpdatingPlanInfo ? (
                            <LoadingIndicator />
                          ) : (
                            <Text className="text-white">Cập nhật</Text>
                          )}
                        </TouchableOpacity>
                      </Permission>
                      <View
                        style={{
                          transform: [
                            { rotate: isShowPlanInfo ? "90deg" : "0deg" },
                          ],
                          marginLeft: 6,
                        }}
                      >
                        <ChevronRight width={20} height={20} />
                      </View>
                    </View>
                  </TouchableOpacity>
                  <FormProvider {...form}>
                    {isShowPlanInfo && (
                      <HeightProvider>
                        <View className="flex-row">
                          <View className="px-3.5 py-2 ">
                            <Title>
                              {planType === PlanType.Import
                                ? "Số Bill"
                                : "Số Booking"}
                            </Title>
                            <Title>Số cont</Title>
                            <Title>Hãng tàu</Title>
                            <Title
                              fieldName="partner"
                              styles={{
                                ctnStyle: { justifyContent: "flex-start" },
                              }}
                            >
                              Khách hàng
                            </Title>
                            <Title>Loại cont</Title>
                            <Title>
                              {isImportPlan
                                ? "Thời gian trả hàng"
                                : "Thời gian đóng hàng"}
                            </Title>
                            <Title>Bãi nâng</Title>
                            <Title>Bãi hạ</Title>
                            <Title>Tải trọng (tấn)</Title>
                            {isImportPlan && (
                              <>
                                <Title>Hạn DET</Title>
                                <Title>Hạn DEM</Title>
                                <Title>Hạn lưu bãi</Title>
                              </>
                            )}
                            {!isImportPlan && (
                              <>
                                <Title>Hạn cut off DOC</Title>
                                <Title>Hạn cut off CY</Title>
                              </>
                            )}
                            <Title>Chủ hàng</Title>
                            <Title>Sdt Chủ hàng</Title>
                            <Title>Địa chỉ chủ hàng</Title>
                            <Title>Ops</Title>
                          </View>
                          <View className="pr-3.5 py-2 flex-1">
                            <FieldValue>
                              <Text>
                                {planType === PlanType.Import
                                  ? planDetail?.bill_number
                                  : planDetail?.booking_number}
                              </Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>{planDetail?.code_container}</Text>
                            </FieldValue>
                            <FieldValue>
                              {isInfoEditAble ? (
                                <AsyncDropdownSelection
                                  fetchItems={getShippingLineApi}
                                  onSelect={(shippingLine) =>
                                    setSelectedShippingLine(shippingLine)
                                  }
                                  selectedItem={selectedShippingLine}
                                />
                              ) : (
                                <Text>{selectedShippingLine?.name}</Text>
                              )}
                            </FieldValue>
                            <FieldValue fieldName="partner">
                              <Text>{planDetail?.partner}</Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>{planDetail?.type_container}</Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>
                                {formatDate(planDetail?.shipping_time)}
                              </Text>
                            </FieldValue>
                            <FieldValue>
                              {isInfoEditAble ? (
                                <AsyncDropdownSelection
                                  fetchItems={getNationalDepotApi}
                                  apiParams={{ type: "import" }}
                                  onSelect={(depot) =>
                                    setSelectedUpDepot(depot)
                                  }
                                  selectedItem={selectedUpDepot}
                                />
                              ) : (
                                <Text>{selectedUpDepot?.name}</Text>
                              )}
                            </FieldValue>
                            <FieldValue>
                              {isInfoEditAble ? (
                                <AsyncDropdownSelection
                                  fetchItems={getNationalDepotApi}
                                  apiParams={{ type: "import" }}
                                  onSelect={(depot) =>
                                    setSelectedDownDepot(depot)
                                  }
                                  selectedItem={selectedDownDepot}
                                />
                              ) : (
                                <Text>{selectedDownDepot?.name}</Text>
                              )}
                            </FieldValue>
                            <FieldValue>
                              {isEditable && isInfoEditAble ? (
                                <FormTextInput
                                  control={control}
                                  name="payload"
                                  placeholderTextColor="#A0A0AB"
                                  editable={isEditable && isInfoEditAble}
                                  className="rounded-[8px] border-[#ccc] text-xs"
                                  ctnClassName="mt-0"
                                  style={{
                                    height: 26,
                                    borderWidth: 2,
                                    paddingLeft: 8,
                                    color: "black",
                                    fontWeight: 400,
                                    fontSize: 14,
                                  }}
                                />
                              ) : (
                                <Text>{form.getValues("payload")}</Text>
                              )}
                            </FieldValue>
                            {isImportPlan && (
                              <>
                                <FieldValue>
                                  {isEditable && isInfoEditAble ? (
                                    <TimeSelector
                                      name="det"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("det");
                                      }}
                                      control={control}
                                    />
                                  ) : (
                                    <Text>
                                      {form.getValues("det")
                                        ? formatDateTime(form.getValues("det"))
                                        : ""}
                                    </Text>
                                  )}
                                </FieldValue>
                                <FieldValue>
                                  {isEditable && isInfoEditAble ? (
                                    <TimeSelector
                                      name="dem"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("dem");
                                      }}
                                      control={control}
                                    />
                                  ) : (
                                    <Text>
                                      {form.getValues("dem")
                                        ? formatDateTime(form.getValues("dem"))
                                        : ""}
                                    </Text>
                                  )}
                                </FieldValue>
                                <FieldValue>
                                  {isEditable && isInfoEditAble ? (
                                    <TimeSelector
                                      name="storage_limit"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("storage_limit");
                                      }}
                                      control={control}
                                      disabled={!isEditable || !isInfoEditAble}
                                    />
                                  ) : (
                                    <Text>
                                      {form.getValues("storage_limit")
                                        ? formatDateTime(
                                            form.getValues("storage_limit")
                                          )
                                        : ""}
                                    </Text>
                                  )}
                                </FieldValue>
                              </>
                            )}
                            {!isImportPlan && (
                              <>
                                <FieldValue>
                                  {isEditable && isInfoEditAble ? (
                                    <TimeSelector
                                      name="doc"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("doc");
                                      }}
                                      control={control}
                                    />
                                  ) : (
                                    <Text>
                                      {form.getValues("doc")
                                        ? formatDateTime(form.getValues("doc"))
                                        : ""}
                                    </Text>
                                  )}
                                </FieldValue>
                                <FieldValue>
                                  {isEditable && isInfoEditAble ? (
                                    <TimeSelector
                                      name="cy"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("cy");
                                      }}
                                      control={control}
                                      disabled={!isEditable || !isInfoEditAble}
                                    />
                                  ) : (
                                    <Text>
                                      {form.getValues("cy")
                                        ? formatDateTime(form.getValues("cy"))
                                        : ""}
                                    </Text>
                                  )}
                                </FieldValue>
                              </>
                            )}
                            <FieldValue>
                              <Text>{planDetail?.cargo_owner}</Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>{planDetail?.cargo_phone}</Text>
                            </FieldValue>
                            <FieldValue>
                              <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                  const url =
                                    planDetail?.cargo_address_map || "";
                                  if (!url) return;
                                  Linking.openURL(url).catch(() => {});
                                }}
                              >
                                <Text
                                  style={{
                                    color: "#1E90FF",
                                    textDecorationLine: "underline",
                                  }}
                                >
                                  {planDetail?.cargo_address}
                                </Text>
                              </TouchableOpacity>
                            </FieldValue>
                            <FieldValue>
                              <Text>{planDetail?.ops}</Text>
                            </FieldValue>
                          </View>
                        </View>
                        {planDetail?.cargo_long && planDetail?.cargo_lat ? (
                          <View className="p-4">
                            <MapScreen
                              latitude={planDetail?.cargo_lat as number}
                              longitude={planDetail?.cargo_long as number}
                            />
                          </View>
                        ) : null}
                        <View className="px-3.5 py-2 -mt-2">
                          <Text className="text-sm font-semibold ">
                            Tuyến đường
                          </Text>
                          <Text className="text-sm">{planDetail?.route}</Text>
                        </View>
                      </HeightProvider>
                    )}
                  </FormProvider>
                </View>
              </View>
              {isEditable && (
                <>
                  <Permission requirement={[Role.DRIVER]}>
                    <View className="mb-4">
                      <PlanStepList
                        planType={planType as string}
                        planStatus={planStatus as PlanStatusType}
                        onShowCamera={() => {
                          setIsShowCamera(true);
                          //setIsUpdatingPlanImage(true);
                          setCameraUpdateDataType("step");
                        }}
                        onSubmit={(images) => uploadImageChangeStatus(images)}
                        isSubmiting={isSubmiting}
                        activeStep={activeStep}
                        limitedImage={limitedImage}
                        onUpdateImage={(images) => {
                          setPlanStepData((prev) => {
                            const newData = { ...prev };
                            newData[
                              currentPlanStatus as PlanStatusType
                            ].images = [
                              ...prev[currentPlanStatus as PlanStatusType]
                                .images,
                              ...(images || []),
                            ].slice(-8);
                            return newData;
                          });
                        }}
                        onDeleteImage={(deleteImage) => {
                          setPlanStepData((prev) => {
                            const newData = { ...prev };
                            newData[
                              currentPlanStatus as PlanStatusType
                            ].images = prev[
                              currentPlanStatus as PlanStatusType
                            ].images.filter(
                              (image: any) => image !== deleteImage
                            );
                            return newData;
                          });
                        }}
                        onOpen={(step) => setActiveStep(step)}
                        data={planStepData}
                      />
                    </View>
                  </Permission>
                  {!isCustomerDriver && (
                    <CostList
                      data={costListProcessed}
                      id={id}
                      planCode={planDetail?.code_lc}
                      onSubmitSuccess={onSubmitCostSuccess}
                      onShowCamera={(id: number) => {
                        setUpdatingImageCostId(id);
                        setIsShowCamera(true);
                        setCameraUpdateDataType("cost");
                      }}
                      cameraUpdateData={cameraUpdateData}
                      onUpdateCostListStatus={() =>
                        isAllCostDone
                          ? updateCostListStatus()
                          : setIsShowConfirmModal(true)
                      }
                      isUpdateCostListStatus={isUpdateCostListStatus}
                    />
                  )}
                  {isImportPlan && (
                    <EOrderList
                      data={planDetail?.e_order}
                      onShowCamera={() => {
                        setIsShowCamera(true);
                        setCameraUpdateDataType("e-order");
                      }}
                      onSubmit={(data) => submitEOrder(data)}
                      isSubmiting={isSubmitingEOrder}
                      isEditAble={role === Role.OPS}
                    />
                  )}
                </>
              )}
              {!isCustomerDriver && <SalaryInfo data={planDetail} />}
              <DocumentList
                uploadDocument={uploadDocument}
                isSubmitting={isSubmitingDocument}
                data={planDetail?.documents}
                id={id}
              />
              <Note data={planDetail?.note} />
            </ScrollView>
          </View>
        )
      )}

      <ConfirmModal
        isVisible={isShowConfirmModal}
        onClose={() => setIsShowConfirmModal(false)}
        onPressMainBtn={() => updateCostListStatus()}
        isLoadingMainBtn={isUpdateCostListStatus}
        mainBtnTitle="Hoàn thành"
        secondaryBtnTitle="Hủy"
        onPressSecondaryBtn={() => setIsShowConfirmModal(false)}
        mainBtnStyle={{ backgroundColor: "#40813F" }}
        mainBtnProps={{ rippleColor: "#7ecf7c" }}
      >
        <View>
          <View className="items-center py-4">
            <View className="w-14 h-14 rounded-full bg-[#ffedc7] items-center justify-center ">
              <Warning fill="#E89F02" width={30} />
            </View>
          </View>
          <View className="px-6">
            <Text className="text-lg font-bold text-center">Cảnh báo</Text>
            <Text className="text-base text-center py-4">
              Một số chi phí chưa được đề xuất. Bạn có chắc muốn hoàn thành?
            </Text>
          </View>
        </View>
      </ConfirmModal>

      <ModalComponent
        isVisible={isVisibleDatePicker}
        onClose={() => {
          setIsVisibleDatePicker(false);
          setSelectedDateField("");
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
            date={getValues(selectedDateField) || new Date()}
            onDateChange={(val) => setValue(selectedDateField, val)}
            mode="date"
            theme="light"
            locale="vi-VN"
          />
        </View>
      </ModalComponent>
    </KeyboardAvoidingView>
  );
};

export default PlanDetail;

type CostListPropsType = {
  data: CostItemType[];
  id: number;
  planCode: string;
  onShowCamera: (id: number) => void;
  onSubmitSuccess?: () => void;
  cameraUpdateData?: CameraUpdateDataType;
  onUpdateCostListStatus?: () => void;
  isUpdateCostListStatus?: boolean;
};

export const postUploadCostApi = async (data: FormData) => {
  const response = await axiosInstance.post("/dispatch/upload_cost", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const postDoneCostApi = async (params: any) => {
  const response = await axiosInstance.post("/dispatch/done-cost", { params });
  return response.data;
};

type DocumentListType = {
  uploadDocument: (data: { documents: any[]; documentId: number }) => void;
  isSubmitting: boolean;
  data: DocumentType[];
  id: number;
};

const DocumentList = ({
  data,
  id,
  uploadDocument,
  isSubmitting,
}: DocumentListType) => {
  const [isShow, setIsShow] = useState(false);
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const isEditAble = role === Role.OPS;

  return (
    <View className="rounded-[10px] bg-white mt-2">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">Tài liệu</Text>
        <View className="flex-row items-center">
          <View style={{ transform: [{ rotate: isShow ? "90deg" : "0deg" }] }}>
            <ChevronRight stroke="#133E87" width={20} height={20} />
          </View>
        </View>
      </TouchableOpacity>
      {isShow && (
        <View className="px-2 pb-2">
          {data.map((document) => (
            <DocumentItem
              {...document}
              key={document.id}
              uploadDocument={uploadDocument}
              isSubmitting={isSubmitting}
              isEditAble={isEditAble}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const DocumentItem = ({
  name,
  attachments,
  document_id,
  isEditAble,
  uploadDocument,
  isSubmitting,
}: DocumentType) => {
  const [isShow, setIsShow] = useState(false);
  const [files, setFiles] = useState<any[]>([]);

  const pickFile = async () => {
    try {
      const [{ name, uri, type }] = await pick();
      const [copyResult] = await keepLocalCopy({
        files: [
          {
            uri,
            fileName: name ?? "fallback-name",
          },
        ],
        destination: "documentDirectory",
      });
      if (copyResult.status === "success") {
        const fileData = {
          name,
          type,
          uri: copyResult.localUri,
          isDeleteAble: true,
        };
        setFiles((prev) => [...prev, fileData]);
      }
    } catch (err: unknown) {
      // see error handling
    }
  };

  const handleDeleteFile = (file: any) =>
    setFiles((prev) => prev.filter((item) => item.uri !== file.uri));

  return (
    <>
      <View
        className=" relative justify-between items-center px-4 border border-[#E4E4E4] mt-1"
        style={{ borderRadius: 10 }}
      >
        <LinearGradient
          colors={["#FFFFFF", "#E4E4E4"]}
          className="absolute bottom-0 left-0 right-0 top-0 "
          style={{ borderRadius: 10 }}
        />
        <TouchableOpacity
          className="h-[46px] flex-row justify-between items-center"
          activeOpacity={0.8}
          onPress={() => setIsShow((prev) => !prev)}
        >
          <Text className="text-sm font-bold text-[#133E87] flex-1">
            {name}
          </Text>
          <View className="flex-row items-center justify-end ">
            <TouchableOpacity
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
              activeOpacity={0.8}
              onPress={() => setIsShow((prev) => !prev)}
            >
              <ChevronRight stroke="#133E87" width={20} height={20} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
      {isShow && (
        <View className="px-2">
          {(attachments?.length > 0 || files?.length > 0) && (
            <View className="mt-2">
              {attachments.map((attachment) => (
                <TouchableOpacity
                  key={attachment.id}
                  className="w-full items-center bg-[#DADADA] relative my-1 p-2 rounded"
                  activeOpacity={0.8}
                  onPress={() => {
                    // Handle file download
                    attachment.url &&
                      Linking.openURL(BASE_URL + attachment.url);
                  }}
                >
                  <Text className="text-[#133E87]">{attachment.name}</Text>
                </TouchableOpacity>
              ))}
              {files.map((file) => (
                <TouchableOpacity
                  key={file.uri}
                  className="w-full items-center bg-[#DADADA] relative my-1 p-2 rounded"
                  activeOpacity={0.8}
                >
                  <TouchableOpacity
                    onPress={() => handleDeleteFile(file)}
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      backgroundColor: "crimson",
                      borderRadius: 10,
                      width: 20,
                      height: 20,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 12,
                      }}
                    >
                      X
                    </Text>
                  </TouchableOpacity>
                  <Text className="text-[#133E87]">{file.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {isEditAble && (
            <>
              <View className="flex-row justify-between mt-2">
                <MainButton
                  title="Tải file"
                  onPress={() => {
                    pickFile();
                  }}
                  rippleColor="#ffd16f"
                  style={{
                    height: 36,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "white",
                    backgroundColor: "#E89F02",
                    marginRight: 8,
                    flex: 1,
                  }}
                  isDisabled={isSubmitting}
                />
                <MainButton
                  title="Xác nhận"
                  onPress={() => {
                    uploadDocument &&
                      uploadDocument({
                        documents: files,
                        documentId: document_id,
                      });
                  }}
                  isLoading={isSubmitting}
                  rippleColor="#ffd16f"
                  style={{
                    height: 36,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: "white",
                    backgroundColor: "#E89F02",
                    flex: 1,
                  }}
                />
              </View>
            </>
          )}
        </View>
      )}
    </>
  );
};

const CostList = ({
  data,
  id,
  onSubmitSuccess,
  onShowCamera,
  cameraUpdateData,
  onUpdateCostListStatus,
  isUpdateCostListStatus,
}: CostListPropsType) => {
  const [isShow, setIsShow] = useState(false);
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const [updateDataList, setUpdateDataList] = useState<UpdateDataType[]>([]);
  const { showAlert } = useAlert();
  const [totalCost, setTotalCost] = useState(() => {
    if (data.length === 0) return "";
    return data
      .reduce((acc, item) => acc + (item.amount_approve || 0), 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  });
  const billCost = data.filter((item) => item.type_cost === "bill");
  const noBillCost = data.filter((item) => item.type_cost === "no_bill");

  const [isUpdating, setIsUpdating] = useState(false);
  const updateCostList = async () => {
    if (updateDataList.length === 0) {
      showAlert({
        message: "Chi phí chưa có sự thay đổi",
        type: AlertType.warning,
      });
      return;
    }
    const noNoteItems = updateDataList.filter(
      (item) => item.costType === "no_bill" && !item.note
    );
    if (noNoteItems?.length > 0) {
      showAlert({
        message: `Vui lòng nhập ghi chú cho ${noNoteItems
          .map((item) => item.name)
          .join(", ")}`,
        type: AlertType.warning,
      });
      return;
    }
    setIsUpdating(true);
    const formData: any = new FormData();
    formData.append("dispatch_id", id.toString());
    console.log("updateDataList", updateDataList);

    updateDataList.forEach((item, index) => {
      formData.append(`costs[${index}][cost_id]`, item.id.toString());
      formData.append(
        `costs[${index}][amount]`,
        item.amount.toString().replace(".", "")
      );
      if (item?.note) formData.append(`costs[${index}][note]`, item.note);
      formData.append(`costs[${index}][type_cost]`, item.costType);
      formData.append(`costs[${index}][type_employee]`, item.employeeType);
      if (item?.invoice_number)
        formData.append(`costs[${index}][invoice_number]`, item.invoice_number);
      if (item?.images && item?.images?.length > 0) {
        (item.images || []).forEach((imageData: any) => {
          const uri = typeof imageData === "string" ? imageData : imageData.url;
          typeof imageData === "string" &&
            formData.append(`costs[${index}][files]`, {
              name: uri.split("/").pop(),
              type: "image/jpeg",
              uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
            });
        });
      }
      console.log("item?.files", item?.files);
      if (item?.files && item?.files?.length > 0) {
        (item.files || []).forEach((d: any) => {
          (formData as any).append(`costs[${index}][files]`, {
            name: d?.name || d?.fileName,
            type: d?.mimeType || d?.type,
            uri:
              Platform.OS === "android" ? d.uri : d.uri.replace("file://", ""),
          });
        });
      }
    });
    console.log("formData", formData);
    try {
      const response = await postUploadCostApi(formData);
      if (response?.status == "success") {
        setIsUpdating(false);
        console.log("update cost response", JSON.stringify(response));
        showAlert({
          message: "Cập nhật chi phí thành công",
          type: AlertType.success,
        });
        setUpdateDataList([]);
        onSubmitSuccess && onSubmitSuccess();
      } else if (response?.status == "error") {
        showAlert({
          message: response.message || "Cập nhật chi phí không thành công",
          type: AlertType.danger,
        });
        setIsUpdating(false);
      }
    } catch (error:any) {
      showAlert({
        message: error?.message || "Cập nhật chi phí không thành công",
        type: AlertType.danger,
      });
      console.log("updateCostList error", error);
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    if (data.length === 0) setTotalCost((0).toString());
    const total = data
      .reduce((acc, item) => acc + (item.amount_approve || 0), 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setTotalCost(total);
  }, [data]);

  const [isShowBillCost, setIsShowBillCost] = useState(false);
  const [isShowNoBillCost, setIsShowNoBillCost] = useState(false);

  return (
    <View className="rounded-[10px] bg-white ">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">Chi phí</Text>
        <View className="flex-row items-center">
          {role === Role.OPS && (
            <TouchableOpacity
              onPress={() => {
                onUpdateCostListStatus && onUpdateCostListStatus();
              }}
              className="px-2"
              style={{
                backgroundColor: "#13874D",
                height: 32,
                marginRight: 8,
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                minWidth: 86,
              }}
              activeOpacity={0.8}
            >
              {isUpdateCostListStatus ? (
                <LoadingIndicator />
              ) : (
                <Text className="text-white">Hoàn thành</Text>
              )}
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => {
              updateCostList();
            }}
            style={{
              backgroundColor: "#133E87",
              height: 32,
              marginRight: 8,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 6,
            }}
            activeOpacity={0.8}
          >
            {isUpdating ? (
              <LoadingIndicator />
            ) : (
              <Text className="text-white">Cập nhật chi phí</Text>
            )}
          </TouchableOpacity>
          {totalCost ? <Text className="font-bold">{totalCost}</Text> : null}
        </View>
      </TouchableOpacity>
      <View className="px-2 mt-2">
        <View className="rounded-[10px] bg-white border-[#E4E4E4] relative border ">
          <LinearGradient
            colors={["#FFFFFF", "#E4E4E4"]}
            className="absolute bottom-0 left-0 right-0 top-0 "
            style={{ borderRadius: 10 }}
          />
          <TouchableOpacity
            className="flex-row justify-between items-center px-4 h-[52px]"
            activeOpacity={0.9}
            onPress={() => {
              setIsShowBillCost((prev) => !prev);
            }}
          >
            <Text className="text-sm text-[#133E87] font-bold">Hóa Đơn</Text>
            <View className="flex-row justify-end h-[52px] items-center px-4 -mr-4 ">
              <View
                style={{
                  transform: [{ rotate: isShowBillCost ? "90deg" : "0deg" }],
                }}
              >
                <ChevronRight stroke="#133E87" width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>
          {isShowBillCost && (
            <View className="px-2 pb-2">
              {billCost.map((cost) => (
                <CostItem
                  onShowCamera={() => onShowCamera(cost.id)}
                  key={cost.id}
                  data={cost}
                  id={cost.id}
                  name={cost.name}
                  isUpdating={isUpdating}
                  onUpdate={(updatedData) =>
                    setUpdateDataList((prev) => {
                      const existingItemIndex = prev.findIndex(
                        (item) => item.id === updatedData.id
                      );
                      if (existingItemIndex !== -1) {
                        const updatedList = [...prev];
                        updatedList[existingItemIndex] = updatedData;
                        return updatedList;
                      } else {
                        return [...prev, updatedData];
                      }
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      </View>
      <View className="px-2 mt-2 mb-2">
        <View className="rounded-[10px] bg-white border-[#E4E4E4] relative border ">
          <LinearGradient
            colors={["#FFFFFF", "#E4E4E4"]}
            className="absolute bottom-0 left-0 right-0 top-0 "
            style={{ borderRadius: 10 }}
          />
          <TouchableOpacity
            className="flex-row justify-between items-center px-4 h-[52px]"
            activeOpacity={0.9}
            onPress={() => {
              setIsShowNoBillCost((prev) => !prev);
            }}
          >
            <Text className="text-sm text-[#133E87] font-bold">
              Không Hóa Đơn
            </Text>
            <View className="flex-row justify-end h-[52px] items-center px-4 -mr-4 ">
              <View
                style={{
                  transform: [{ rotate: isShowNoBillCost ? "90deg" : "0deg" }],
                }}
              >
                <ChevronRight stroke="#133E87" width={20} height={20} />
              </View>
            </View>
          </TouchableOpacity>
          {isShowNoBillCost && (
            <View className="px-2 pb-2">
              {noBillCost.map((cost) => (
                <CostItem
                  onShowCamera={() => onShowCamera(cost.id)}
                  key={cost.id}
                  data={cost}
                  id={cost.id}
                  name={cost.name}
                  onUpdate={(updatedData) =>
                    setUpdateDataList((prev) => {
                      const existingItemIndex = prev.findIndex(
                        (item) => item.id === updatedData.id
                      );
                      if (existingItemIndex !== -1) {
                        const updatedList = [...prev];
                        updatedList[existingItemIndex] = updatedData;
                        return updatedList;
                      } else {
                        return [...prev, updatedData];
                      }
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

type UpdateDataType = {
  id: number;
  name: string;
  images?: any[];
  files?: any[];
  amount: number;
  note?: string;
  costType: "bill" | "no_bill";
  employeeType: "drv" | "ops";
  invoice_number?: string;
};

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
});

type TimeSelectorProps = {
  onPress: () => void;
  name: string;
  control: any;
  disabled?: boolean;
};

export const formatDateTime = (input: string) => {
  const date: Date = new Date(input);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

const TimeSelector = ({
  onPress,
  name,
  control,
  disabled = false,
}: TimeSelectorProps) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
  });
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      activeOpacity={disabled ? 1 : 0.8}
      disabled={disabled}
    >
      <View
        className={`bg-white h-[28px] flex justify-center px-2 rounded-[8px] border border-[#ccc] ${
          disabled ? "bg-gray-200" : ""
        }`}
      >
        <Text className={disabled ? "text-gray-400" : ""}>
          {field.value ? formatDateTime(field.value) : ""}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

type SalaryInfoPropsType = { data: PlanDetailType };

const SalaryInfo = ({ data }: SalaryInfoPropsType) => {
  const [isShow, setIsShow] = useState(false);
  const {
    driver_salary,
    fuel_income,
    total_driver_salary,
    business_fee,
    etc_fee,
    total_cost_no_bill,
  } = data;

  return (
    <View className="rounded-[10px] bg-white mt-2">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">
          Thu nhập lái xe
        </Text>
        <View className="flex-row items-center ">
          <View className="flex-row rounded-xl bg-[#E2E2E2] px-2 py-1 border border-[#C4C4C4]">
            <Text className="text-[#00000066]">Tổng: </Text>
            <Text className="font-bold">
              {total_driver_salary ? formatPrice(total_driver_salary) : ""}
            </Text>
          </View>
          <View style={{ transform: [{ rotate: isShow ? "90deg" : "0deg" }] }}>
            <ChevronRight stroke="#133E87" width={20} height={20} />
          </View>
        </View>
      </TouchableOpacity>
      {isShow && (
        <View className="px-2 pb-2">
          <HeightProvider>
            <View className="flex-row">
              <View className="px-3.5 py-2 ">
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Công tác phí
                </Title>
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Vé giao thông
                </Title>
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Lương chuyến
                </Title>
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Tiền dầu
                </Title>
                <Title styles={{ textStyle: { fontWeight: "normal" } }}>
                  Chi phí không hóa đơn
                </Title>
              </View>

              <View className="pr-3.5 py-2 flex-1">
                <FieldValue>
                  <Text className="font-bold">
                    {business_fee ? formatPrice(business_fee) : ""}
                  </Text>
                </FieldValue>
                <FieldValue>
                  <Text className="font-bold">
                    {etc_fee ? formatPrice(etc_fee) : ""}
                  </Text>
                </FieldValue>

                <FieldValue>
                  <Text className="font-bold">
                    {driver_salary ? formatPrice(driver_salary) : ""}
                  </Text>
                </FieldValue>

                <FieldValue>
                  <Text className="font-bold">
                    {fuel_income ? formatPrice(fuel_income) : ""}
                  </Text>
                </FieldValue>

                <FieldValue>
                  <Text className="font-bold">
                    {total_cost_no_bill ? formatPrice(total_cost_no_bill) : ""}
                  </Text>
                </FieldValue>
              </View>
            </View>
          </HeightProvider>
        </View>
      )}
    </View>
  );
};

type NoteProps = {
  data?: string;
};

const Note = ({ data }: NoteProps) => {
  const [isShow, setIsShow] = useState(false);

  return (
    <>
      <View className="py-2 ">
        <View className="rounded-[10px]" style={{ backgroundColor: "white" }}>
          <TouchableOpacity
            className="h-[52px] flex-row justify-between items-center px-5"
            activeOpacity={0.8}
            onPress={() => setIsShow((prev) => !prev)}
          >
            <Text className="font-bold text-base text-[#133E87] ">Ghi chú</Text>
            <View
              style={{
                transform: [{ rotate: isShow ? "90deg" : "0deg" }],
                marginLeft: 6,
              }}
            >
              <ChevronRight width={20} height={20} stroke="#133E87" />
            </View>
          </TouchableOpacity>

          {isShow && (
            <View className="pb-3 w-full px-3">
              <TextInput
                className="text-[#18181B] bg-[#FAFAFA] h-[30px] flex items-center justify-center border border-[#e4e4e4] rounded-xl px-4"
                defaultValue={data}
                editable={false}
              />
            </View>
          )}
        </View>
      </View>
    </>
  );
};
