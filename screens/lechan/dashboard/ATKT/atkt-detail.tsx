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

type CostType = {
  id: number;
  name: string;
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
};

export const getInspectionListApi = async () => {
  const response = await axiosInstance.post("inspection/item");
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

export const postGetInspectionDetailApi = async (inspection_date: any) => {
  const response = await axiosInstance.post(`/inspection/detail`, {
    params: { inspection_date },
  });
  return response.data;
};

export const postUpdatePlanInfo = async (id: number, params: any) => {
  const response = await axiosInstance.put(`dispatch/${id}`, { params });
  return response.data;
};

type InspectionType = {
  inspection_id: number;
  name: string;
  parent_id: null;
  type: "category" | "item";
  child: { [key: string]: InspectionType };
  status?: InspectionStatusType;
};

type InspectionListType = {
  [key: string]: InspectionType;
};

enum InspectionStatusType {
  NotInspected = "-1",
  NotQualified = "0",
  CanFixed = "1",
  Qualified = "2",
}

const InspectionTypeConfig: Record<
  InspectionStatusType,
  { title: string; color: string }
> = {
  2: { title: "Đạt yêu cầu", color: "#4CAF50" },
  0: { title: "Không đạt yêu cầu", color: "#F44336" },
  1: { title: "Có thể sửa chữa", color: "#FF9800" },
  [-1]: { title: "Chưa kiểm tra", color: "#9E9E9E" },
};

const InspectionStatusTypeList = Object.entries(InspectionStatusType).map(
  ([key, value]) => ({
    name: InspectionTypeConfig[value as InspectionStatusType].title,
    id: value as InspectionStatusType,
    color: InspectionTypeConfig[value as InspectionStatusType].color,
  })
);

type ATKTDetailType = {
  [key: string]: {
    inspection_id: number;
    status: InspectionStatusType;
  };
};

const ATKTDetail = ({ navigation, route }: ScreenProps) => {
  const { showAlert } = useAlert();

  const { date, isEditable } = route.params;

  console.log("date", date);

  const [ATKTDetail, setATKTDetail] = useState<ATKTDetailType>();

  const [isLoading, setIsLoading] = useState(true);

  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response: any = await postGetInspectionDetailApi(date);

      if (response?.status === "SUCCESS") {
        console.log(
          '"getInspection detail response", response)',
          JSON.stringify(response?.data)
        );
        setATKTDetail(response?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy thông tin danh sách ATKT không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getInspectionDetailApi", error);
    } finally {
      setIsLoading(false);
    }
  };

  const [isLoadingInspectionList, setIsLoadingInspectionList] = useState(true);
  const [inspectionList, setInspectionList] = useState<InspectionListType>();
  const getInspectionList = async () => {
    try {
      setIsLoadingInspectionList(true);
      const response = await getInspectionListApi();
      console.log("inspectionList response", JSON.stringify(response));
      if (response?.status === "SUCCESS") {
        setInspectionList(response?.data);
      } else if (response?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (err) {
      console.log("get costlist err", err);
    } finally {
      setIsLoadingInspectionList(false);
    }
  };

  const onSubmitCostSuccess = () => {
    fetchData();
  };

  useEffect(() => {
    fetchData();
    getInspectionList();
  }, []);

  const [processedInspectionList, setProcessedInspectionList] =
    useState<InspectionListType>({});

  const processInspectionList = (
    inspectionList: InspectionListType = {},
    ATKTDetail: ATKTDetailType = {}
  ) => {
    if (inspectionList && ATKTDetail) {
      const processedInspectionList = Object.entries(inspectionList).reduce(
        (acc, [key, item]) => {
          const detail = ATKTDetail?.[key];
          acc[key] = {
            ...item,
            ...(detail ? detail : {}),
            ...(item.child
              ? {
                  child: Object.entries(item.child).reduce(
                    (childAcc, [childKey, childItem]) => {
                      const childDetail = ATKTDetail?.[childKey];
                      childAcc[childKey] = {
                        ...childItem,
                        ...(childDetail ? childDetail : {}),
                      };
                      return childAcc;
                    },
                    {} as InspectionListType
                  ),
                }
              : {}),
          };
          return acc;
        },
        {} as InspectionListType
      );
      return processedInspectionList;
    }
    return {};
  };

  useEffect(() => {
    if (!isLoading && !isLoadingInspectionList)
      setProcessedInspectionList(
        processInspectionList(inspectionList, ATKTDetail)
      );
  }, [isLoading, isLoadingInspectionList]);

  const [isShowConfirmModal, setIsShowConfirmModal] = useState(false);

  const [isUpdateInspectionListStatus, setIsUpdateInspectionListStatus] =
    useState(false);

  const form = useForm();
  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitted },
    getValues,
    setValue,
  } = form;

  return (
    <KeyboardAvoidingView
      className="flex-1 w-full "
      behavior="padding"
      style={{ paddingTop: Constants.statusBarHeight }}
    >
      <View
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Image
          source={require("../../../../assets/images/lechan/bg.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
      </View>

      <View className="w-full px-4 h-[56px] relative z-50">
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

      {isLoading || isLoadingInspectionList ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        ATKTDetail && (
          <View className="flex-1">
            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 100 + Constants.statusBarHeight - 10,
              }}
            >
              <InspectionList
                data={processedInspectionList}
                onSubmitSuccess={onSubmitCostSuccess}
                onUpdateInspectionList={() => {}}
                isUpdateInspectionList={isUpdateInspectionListStatus}
                date={date}
              />
            </ScrollView>
          </View>
        )
      )}
    </KeyboardAvoidingView>
  );
};

export default ATKTDetail;

type InspectionListPropsType = {
  data: InspectionListType;
  onSubmitSuccess?: () => void;
  onUpdateInspectionList?: (updateData: ATKTUpdateDataType[]) => void;
  isUpdateInspectionList?: boolean;
  date: string;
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

export const updateInspectionListApi = async (params: any) => {
  console.log("update params", JSON.stringify({ params }));
  const response = await axiosInstance.post("inspection/update", { params });
  return response.data;
};

const InspectionList = ({
  data,
  onSubmitSuccess,
  onUpdateInspectionList,
  isUpdateInspectionList,
  date,
}: InspectionListPropsType) => {
  const role = (store.getState() as RootState).app.lechanProfile?.role as Role;
  const [updateDataList, setUpdateDataList] = useState<UpdateDataType[]>([]);
  const { showAlert } = useAlert();

  const [isShow, setIsShow] = useState(true);

  const [isUpdating, setIsUpdating] = useState(false);
  const updateInspectionList = async () => {
    setIsUpdating(true);
    try {
      const response = await updateInspectionListApi({
        items: updateListRef.current.map((item) => ({
          ...item,
          inspection_date: date,
        })),
      });
      console.log("params", {
        items: updateListRef.current,
      });
      console.log("response", response);
      if (response?.status == "SUCCESS") {
        showAlert({
          message: "Cập nhật ATKT thành công",
          type: AlertType.success,
        });
        updateListRef.current = [];
      } else {
        console.log("updateCostList error", response);
      }
      setIsUpdating(false);
    } catch (error) {
      showAlert({
        message: "Cập nhật ATKT không thành công",
        type: AlertType.danger,
      });
      console.log("updateCostList error", error);
      setIsUpdating(false);
    }
  };

  const updateListRef = React.useRef<ATKTUpdateDataType[]>([]);

  return (
    <View className="rounded-[10px] bg-white ">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">
          An toàn kĩ thuật phương tiện
        </Text>
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => {
              updateInspectionList();
            }}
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
            {isUpdating ? (
              <LoadingIndicator />
            ) : (
              <Text className="text-white">Cập nhật</Text>
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
      <View className="px-2 mb-2">
        <View className="rounded-[10px] bg-white border-[#E4E4E4] relative border ">
          <View className="px-2 pt-2">
            {Object.values(data).map((category) => (
              <ATKTCategory
                data={category}
                onUpdate={(updateItem) => {
                  const existingIndex = updateListRef.current.findIndex(
                    (item) => item.inspection_id === updateItem.inspection_id
                  );
                  if (existingIndex !== -1) {
                    updateListRef.current[existingIndex] = {
                      ...updateListRef.current[existingIndex],
                      ...updateItem,
                    };
                  } else {
                    updateListRef.current.push({
                      ...updateItem,
                    });
                  }
                }}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

type ATKTUpdateDataType = {
  inspection_id: number;
  inspection_date?: string;
  status: InspectionStatusType;
};

type ATKTCategoryPropsType = {
  data: InspectionType;
  onUpdate: (props: ATKTUpdateDataType) => void;
  isUpdating?: boolean;
};

const ATKTCategory = ({ data, onUpdate }: ATKTCategoryPropsType) => {
  const [isShow, setIsShow] = useState(false);
  const { name, status = InspectionStatusType.NotInspected } = data;
  return (
    <View
      className=" relative justify-between items-center px-4 border border-[#E4E4E4] mb-2"
      style={{ borderRadius: 10 }}
    >
      <LinearGradient
        colors={["#FFFFFF", "#E4E4E4"]}
        className="absolute bottom-0 left-0 right-0 top-0 "
        style={{ borderRadius: 10 }}
      />
      <TouchableOpacity
        className="flex-row py-2  items-center"
        activeOpacity={0.8}
        onPress={() => setIsShow((prev) => !prev)}
      >
        <View className="flex-1 flex-wrap">
          <Text className="font-bold text-[#133E87] text-base w-full">
            {name}
          </Text>
        </View>
        <View className="flex-1 items-end">
          <View
            className=" px-2 h-[28px] rounded-lg justify-center items-center flex-wrap"
            style={{ backgroundColor: InspectionTypeConfig[status]?.color }}
          >
            <Text className="text-white w-full">
              {InspectionTypeConfig[status]?.title}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center justify-end  ">
          <View
            style={{
              transform: [{ rotate: isShow ? "90deg" : "0deg" }],
              marginLeft: 6,
            }}
          >
            <ChevronRight stroke="#133E87" width={20} height={20} />
          </View>
        </View>
      </TouchableOpacity>

      {isShow && (
        <>
          <View className="w-full py-1 ">
            {Object.values(data.child || {}).map((item) => {
              return (
                <View className="flex-row items-center justify-between px-2 py-1 rounded-lg bg-gray-200 mb-2 border border-[#d3d3d3]">
                  <View className="flex-wrap flex-1">
                    <Text className="w-full text-[#133E87] font-bold">
                      {item.name}
                    </Text>
                  </View>
                  <DropdownSelection
                    items={InspectionStatusTypeList}
                    boxStyle={{
                      width: 150,
                      marginLeft: 6,
                    }}
                    selectedItem={{
                      id:
                        item.status !== undefined
                          ? item.status
                          : InspectionStatusType.NotInspected,
                      name: InspectionTypeConfig[
                        item.status !== undefined
                          ? item.status
                          : InspectionStatusType.NotInspected
                      ].title,
                    }}
                    //itemStyle={(item) => ({ backgroundColor: item.color })}
                    //textStyle={{ color: "white" }}
                    onSelect={(selectedItem) => {
                      onUpdate &&
                        onUpdate({
                          inspection_id: item.inspection_id,
                          status: selectedItem.id as InspectionStatusType,
                        });
                    }}
                  />
                </View>
              );
            })}
          </View>
        </>
      )}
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
