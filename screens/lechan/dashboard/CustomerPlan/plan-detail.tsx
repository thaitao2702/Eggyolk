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
import CheckBox from "expo-checkbox";
import React, { useEffect, useState } from "react";
import { ArrowRight, Bell, Warning } from "@/components/lechan/SVGIcons";
import { RootState, store } from "@/store";
import axiosInstance from "@/lib/api";
import { useAlert } from "@/hooks/useAlert";
import { AlertType, ScreenProps } from "@/interface";

import { pick, keepLocalCopy } from "@react-native-documents/picker";
import { PlanStatusConfig, PlanType } from "@/features/LeChan/Plan/const";
import {
  CostItemType,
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
  getBrokerageServiceApi,
  getCargoOwnerApi,
  getContainerTypeApi,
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
import AsyncDropdownSelection, {
  AsyncDropdownSelectionField,
} from "@/components/lechan/AsyncDropdownSelection";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import { DevMode } from "@/App";
import { HeightProvider } from "@/components/HeightContextProvider";
import TimeSelector, { formatDateTime } from "@/components/lechan/TimeSelector";
import {
  CustomerDetailType,
  DocumentType,
} from "@/features/LeChan/Customer/type";
import RouteList from "@/features/LeChan/Customer/RouteList";
import { AsyncMultiDropdownSelectionField } from "@/components/lechan/AsyncMultiDropdownSelection";
import RetailProductList from "@/features/LeChan/Customer/RetailProductList";
import ContainerList from "@/features/LeChan/Customer/ContainerList";
import Note from "@/features/LeChan/Customer/Note";
import DocumentList from "@/features/LeChan/Customer/DocumentList";
import Chat from "@/features/LeChan/Customer/Chat";
import { useKeyboardState } from "@/hooks/useKeyboardState";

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

export const postCancelPlan = async (params: any) => {
  const response = await axiosInstance.post("consignment/customer/cancel", {
    params,
  });
  return response.data;
};

export const postRecreatePlan = async (params: any) => {
  const response = await axiosInstance.post("consignment/customer/renew", {
    params,
  });
  return response.data;
};

export const postDeletePlan = async (params: any) => {
  const response = await axiosInstance.post(
    "consignment/customer/delete_data",
    {
      params,
    }
  );
  return response.data;
};

export const postCreatePlan = async (params: any) => {
  const response = await axiosInstance.post("consignment/customer/save", {
    params,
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

export const getPlanDetailApi = async (params: any) => {
  console.log("get plan detail params", params);
  const response = await axiosInstance.post(`/consignment/customer/detail`, {
    params,
  });
  console.log("get plan detail response", response.data);
  return response.data;
};

export const postUpdatePlanInfo = async (params: any) => {
  console.log("params", params);
  const response = await axiosInstance.post(
    `/consignment/customer/update_data`,
    { params }
  );
  return response.data;
};

type CameraUpdateDataType = {
  uris: string[];
  type: "cost" | "step";
  id: string;
};

type SeriviceType = {
  id: number;
  name: string;
  document: DocumentType[];
  exportDocument: DocumentType[];
};

const convertToMonthDateYear = (input: string): string => {
  // Expect input as "DD/MM/YYYY HH:mm:ss"
  const [datePart, timePart] = input.split(" ");
  const [day, month, year] = datePart.split("/").map(Number);

  // Create a Date object safely
  const date = new Date(
    year,
    month - 1,
    day,
    ...timePart.split(":").map(Number)
  );

  // Return ISO string
  return date.toISOString();
};

const PlanDetail = ({ navigation, route }: ScreenProps) => {
  const { showAlert } = useAlert();
  const { isKeyboardVisible } = useKeyboardState();

  const { id, type, importType: importTypeParam } = route.params;

  const [isCreatePage, setIsCreatePage] = useState(type === "create");
  console.log("isCreatePage", isCreatePage);
  const [isEditPage, setIsEditPage] = useState(type === "edit");
  const isImport = importTypeParam === "import";
  const isExport = importTypeParam === "export";

  const [importType, setImportType] = useState(
    type === "create"
      ? importTypeParam === "import"
        ? "Nhập"
        : importTypeParam === "export"
        ? "Xuất"
        : ""
      : ""
  );

  console.log("id", id);
  console.log("type", type);

  const [planDetail, setPlanDetail] = useState<CustomerDetailType>();
  const { status, number, date } = planDetail || {};
  const isMainInfoEditable =
    isCreatePage || !["0", "1", "2", "3"].includes(status || "");
  const isDisabledFee =
    !isCreatePage && ["0", "1", "2", "3"].includes(planDetail?.status || "");
  const isDisabledPort =
    !isCreatePage && !["0", "4", "5"].includes(planDetail?.status || "");

  const [selectedContainerType, setSelectedContainerType] = useState("");
  const [isContainerTypeOdd, setIsContainerTypeOdd] = useState(
    planDetail?.bLe === true
  );

  const [documentTypes, setDocumentTypes] = useState<
    {
      id: number;
      name: string;
    }[]
  >([]);

  const [initialDocuments, setInitialDocuments] = useState<DocumentType[]>([]);

  const onSelectService = (services: SeriviceType[]) => {
    console.log("onselect service", JSON.stringify(services));
    let prevDocumentTypes = isCreatePage
      ? []
      : documentTypes.map((doc) => ({
          ...doc,
          updateType: "delete",
        }));
    console.log("prevDocumentTypes", prevDocumentTypes);
    const newDocumentTypes = services.reduce((prev, curr) => {
      if (isImport)
        (curr?.document || []).forEach((doc) => {
          const existDocumentIndex = prev.findIndex(
            (i) => i.documentId === doc.id
          );
          if (existDocumentIndex === -1)
            prev.push({
              ...doc,
              updateType: "create",
              documentId: doc.documentId || doc.id,
            });
          else {
            const { updateType, ...data } = prev[existDocumentIndex];
            prev[existDocumentIndex] = data;
          }
        });
      else
        (curr?.exportDocument || []).forEach((doc) => {
          const existDocumentIndex = prev.findIndex(
            (i) => i.documentId === doc.id
          );
          if (existDocumentIndex === -1)
            prev.push({
              ...doc,
              updateType: "create",
              documentId: doc.documentId || doc.id,
            });
          else {
            const { updateType, ...data } = prev[existDocumentIndex];
            prev[existDocumentIndex] = data;
          }
        });
      return prev;
    }, prevDocumentTypes as any[]);
    console.log("set newDocumentTypes", newDocumentTypes);

    setDocumentTypes(newDocumentTypes);
    setValue("documentAttachment", newDocumentTypes);
    // if (isCreatePage) setValue("documentAttachment", newDocumentTypes);
    // else {
    //   const currentDocuments = [...(getValues("documentAttachment") || [])];
    //   const newDocument = newDocumentTypes.map((newDoc) => {
    //     const existedDocument = currentDocuments.find(
    //       (d) => d.documentId === newDoc.id
    //     );
    //     if (existedDocument) return existedDocument;
    //     else return newDoc;
    //   });
    //   setValue("documentAttachment", [...newDocument]);
    // }
  };

  console.log("newDocumentTypes", JSON.stringify(documentTypes));

  const [isLoading, setIsLoading] = useState(isEditPage ? true : false);

  const hideCargoOwner = (store.getState() as RootState).app.lechanProfile
    ?.hideCargoOwner;

  const isImportPlan = type === PlanType.Import;

  const { nationalDepot, shippingLineList } = useSelection();

  const fetchData = async (params?: {
    planId?: string | number;
    backgroundFetch?: boolean;
  }) => {
    const { planId, backgroundFetch = false } = params || {};
    if (backgroundFetch) console.log("Background fetch");
    try {
      if (!backgroundFetch) setIsLoading(true);
      const params = {
        id: planId || id,
        type: importTypeParam,
      };
      const response = await getPlanDetailApi(params);

      console.log("get plan api RES", JSON.stringify(response));

      if (response?.result?.status === "SUCCESS") {
        setPlanDetail(response?.result?.data);
        mapPlanInfo(response?.result?.data);
        const planType = response?.data?.plan_type;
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

  const [isSubmiting, setIsSubmiting] = useState(false);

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
    if (id) fetchData();
    initPushNotificationEvent();
  }, []);

  const [isShowPlanInfo, setIsShowPlanInfo] = useState(true);

  const [cameraUpdateData, setCameraUpdateData] =
    useState<CameraUpdateDataType>();

  const [isShowConfirmModal, setIsShowConfirmModal] = useState(false);

  const [isUpdateCostListStatus, setIsUpdateCostListStatus] = useState(false);

  const form = useForm();
  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitted },
    getValues,
    setValue,
    watch,
  } = form;

  const [isSecondaryRoute, setIsSecondaryRoute] = useState(false);

  const [isVisibleDatePicker, setIsVisibleDatePicker] = useState(false);
  const [selectedDateField, setSelectedDateField] = useState("");

  const onChangeContainerType = (val: any) => {
    console.log("onChangeContainerType", JSON.stringify(val));
    const newCode = val?.code;
    const newName = val?.name;
    setSelectedContainerType((prev) =>
      prev.includes(newName) ? prev : prev + (prev ? ", " : "") + newName
    );
    if (newCode === "odd") setIsContainerTypeOdd(true);
    else {
      const routeLine = getValues("routeLine");
      const selectedOddContainerType = (routeLine || []).some(
        (item: any) => item?.container?.code === "odd"
      );
      if (!selectedOddContainerType) setIsContainerTypeOdd(false);
      else setIsContainerTypeOdd(true);
    }
  };

  const setFormValues = (data: any, fields: string[]) => {
    fields.forEach((field) => {
      console.log("setFormValues", field, data[field]);
      if (data[field] !== undefined) {
        setValue(field, data[field]);
      }
    });
  };

  const mapPlanInfo = (data: any) => {
    if (data?.documentAttachment) {
      console.log(
        "data?.documentAttachment1",
        JSON.stringify(data?.documentAttachment)
      );
      setDocumentTypes(data?.documentAttachment);
      setInitialDocuments(data?.documentAttachment || []);
      setValue(
        "documentAttachment",
        data?.documentAttachment.map((doc: any) => ({
          ...doc,
          attachments: (doc.attachments || []).map((att: any) => ({
            ...att,
            isSaved: true,
          })),
        }))
      );
      console.log(
        "documentAttachement after set",
        JSON.stringify(getValues("documentAttachment"))
      );
    }
    setImportType(data.type);
    setFormValues(data, ["number", "note", "containerCode"]);
    if (data?.brokerageServiceIds)
      setValue(
        "brokerageService",
        data?.brokerageServiceIds.map((item: any) => ({ id: item }))
      );
    if (data?.isSecondaryRoute !== undefined) {
      setValue("isSecondaryRoute", data?.isSecondaryRoute);
      setIsSecondaryRoute(data?.isSecondaryRoute);
    }
    if (data?.routeLine) {
      const _selectedContainerType = (data?.routeLine || [])
        .reduce((prev: string[], cur: any) => {
          if (!prev.includes(cur.container)) prev.push(cur.container);
          return prev;
        }, [] as string[])
        .join(", ");
      setSelectedContainerType(_selectedContainerType);
    }
    if (data?.shippingLines) {
      setValue("shippingLines", {
        id: data?.shippingLinesId,
        name: data?.shippingLines,
      });
    }
    if (data?.cargoOwner)
      setValue("cargoOwner", {
        id: data?.cargoOwnerId,
        name: data?.cargoOwner,
      });
    if (data?.portLoadingId)
      setValue("portLoading", {
        id: data?.portLoadingId,
        name: data?.portLoading,
      });
    if (data?.portDischarge)
      setValue("portDischarge", {
        id: data?.portDischargeId,
        name: data?.portDischarge,
      });
    if (data?.storageLimit)
      setValue(
        "storageLimit",
        new Date(convertToMonthDateYear(data?.storageLimit))
      );
    if (data?.warehouseLimit)
      setValue(
        "warehouseLimit",
        new Date(convertToMonthDateYear(data?.warehouseLimit))
      );
    if (data?.dem) setValue("dem", new Date(convertToMonthDateYear(data?.dem)));
    if (data?.det) setValue("det", new Date(convertToMonthDateYear(data?.det)));
    if (data?.doc) setValue("doc", new Date(convertToMonthDateYear(data?.doc)));
    if (data?.cy) setValue("cy", new Date(convertToMonthDateYear(data?.cy)));
    if (data?.cfs) setValue("cfs", new Date(convertToMonthDateYear(data?.cfs)));

    if (data?.retailPlan) {
      const _retailPlan = (data?.retailPlan || []).map((item: any) => {
        const _newItem = { ...item };
        if (item?.warehouseId)
          _newItem["warehouse"] = {
            id: item.warehouseId,
            ...(item.warehouse ? { name: item.warehouse } : {}),
          };
        if (item?.truckTypeId)
          _newItem["truckType"] = {
            id: item.truckTypeId,
            ...(item.truckType ? { name: item.truckType } : {}),
          };
        return _newItem;
      });
      setValue("retailPlan", _retailPlan);
      if (data?.routeLine)
        setValue(
          "routeLine",
          data?.routeLine.map((item: any) => ({
            ...item,
            ...(item?.routeId
              ? { route: { id: item.routeId, name: item?.route } }
              : {}),
            ...(item?.containerId
              ? { container: { id: item.containerId, name: item?.container } }
              : {}),
            ...(item?.packageTime
              ? {
                  packageTime: new Date(
                    convertToMonthDateYear(item.packageTime)
                  ),
                }
              : {}),
          }))
        );
      if (data?.bLe) setIsContainerTypeOdd(true);
    }
  };

  const processRouteLine = (routeLine: any[]) => {
    return routeLine.map((data) => {
      const { updateType, container, packageTime, route, ...rest } = data;
      return {
        ...rest,
        ...(container ? { containerId: container.id } : {}),
        ...(route ? { routeId: route.id } : {}),
        updateType: updateType ? updateType : "update",
        ...(packageTime ? { packageTime: formatDateTime(packageTime) } : {}),
      };
    });
  };
  const processRetailPlan = (retailPlans: any[]) => {
    return retailPlans.map(({ warehouse, ...plan }) => ({
      ...plan,
      ...(plan.truckType
        ? { truckType: plan.truckType?.id || plan.truckTypeId }
        : {}),
      ...(warehouse ? { warehouseId: warehouse?.id || plan.warehouseId } : {}),
      updateType: plan?.updateType ? plan.updateType : "update",
    }));
  };

  const processContainer = (containers: any[]) => {
    return containers.map(({ updateType, ...container }) => ({
      ...container,
      updateType: updateType ? updateType : "update",
    }));
  };

  const [isUpdatingPlanInfo, setIsUpdatingPlanInfo] = useState(false);
  const updatePlanInfo = async (data: any) => {
    console.log("onsubmit", JSON.stringify(data));

    const {
      shippingLines,
      cargoOwner,
      portDischarge,
      brokerageService,
      portLoading,
      storageLimit,
      warehouseLimit,
      dem,
      det,
      routeLine,
      retailPlan,
      containerCode,
      number,
      note,
      documentAttachment,
      cy,
      doc,
      cfs,
    } = data;

    let updateData = {
      ...planDetail,
      type: importTypeParam,
      ...(shippingLines ? { shippingLinesId: shippingLines.id } : {}),
      ...(cargoOwner ? { cargoOwnerId: cargoOwner.id } : {}),
      ...(brokerageService
        ? {
            brokerageServiceIds: brokerageService.map((item: any) =>
              item.id?.toString()
            ),
          }
        : {}),
      ...(portLoading ? { portLoadingId: portLoading.id } : {}),
      ...(portDischarge ? { portDischargeId: portDischarge.id } : {}),
      ...(storageLimit ? { storageLimit: formatDateTime(storageLimit) } : {}),
      ...(warehouseLimit
        ? { warehouseLimit: formatDateTime(warehouseLimit) }
        : {}),
      ...(dem ? { dem: formatDateTime(dem) } : {}),
      ...(det ? { det: formatDateTime(det) } : {}),
      ...(cfs ? { cfs: formatDateTime(cfs) } : {}),
      ...(cy ? { cy: formatDateTime(cy) } : {}),
      ...(doc ? { doc: formatDateTime(doc) } : {}),
      ...(routeLine ? { routeLine: processRouteLine(routeLine) } : {}),
      ...(retailPlan ? { retailPlan: processRetailPlan(retailPlan) } : {}),
      ...(containerCode
        ? { containerCode: processContainer(containerCode) }
        : {}),
      ...(note ? { note } : {}),
      hideCargoOwner,
      number,
      bLe: isContainerTypeOdd,
      isSecondaryRoute,
      documentAttachment:
        (isCreatePage
          ? documentTypes.map((document: any) => document?.id)
          : documentAttachment) || [],
    };
    console.log("updateData", JSON.stringify(updateData));
    try {
      setIsUpdatingPlanInfo(true);
      const response = await postUpdatePlanInfo(updateData);
      console.log("update plan info response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: isCreatePage
            ? "Tạo đơn hàng thành công"
            : "Cập nhật thông tin đơn hàng thành công",
          type: AlertType.success,
        });
        const newPlanId = response?.result?.data?.id;
        fetchData({ planId: newPlanId });
        if (isCreatePage) {
          setIsCreatePage(false);
          setIsEditPage(true);
        }
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            (isCreatePage
              ? "Tạo đơn hàng không thành công"
              : "Cập nhật thông tin đơn hàng không thành công"),
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsUpdatingPlanInfo(false);
    }
  };

  const cancelPlan = async () => {
    setIsSubmiting(true);
    try {
      const response = await postCancelPlan({
        id: planDetail?.id,
        type: importTypeParam,
        reason: "hủy",
      });
      console.log("cancel plan response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Hủy đơn hàng thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.result?.message || "Hủy đơn hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (err) {
      console.log("cancel plan err", err);
      showAlert({
        message: "Hủy đơn hàng không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  const recreatePlan = async () => {
    setIsSubmiting(true);
    try {
      const response = await postRecreatePlan({
        id: planDetail?.id,
        type: importTypeParam,
      });
      console.log("cancel plan response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Tạo lại đơn hàng thành công",
          type: AlertType.success,
        });
        navigation.goBack();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message || "Tạo lại đơn hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (err) {
      console.log("cancel plan err", err);
      showAlert({
        message: "Tạo lại đơn hàng không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  const [isDeletingPlan, setIsDeletingPlan] = useState(false);
  const deletePlan = async () => {
    setIsDeletingPlan(true);
    try {
      const response = await postDeletePlan({
        id: planDetail?.id,
        type: importTypeParam,
      });
      console.log("delete plan response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Xóa đơn hàng thành công",
          type: AlertType.success,
        });
        navigation.goBack();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message: response?.result?.message || "Xóa đơn hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (err) {
      console.log("delete plan err", err);
      showAlert({
        message: "Xóa đơn hàng không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsDeletingPlan(false);
    }
  };

  const createPlan = async () => {
    setIsSubmiting(true);
    try {
      console.log("create plan params", {
        id: planDetail?.id,
        type: importTypeParam,
      });
      const response = await postCreatePlan({
        id: planDetail?.id,
        type: importTypeParam,
      });
      console.log("cancel plan response", JSON.stringify(response));
      if (response?.result?.status === "SUCCESS") {
        showAlert({
          message: "Tạo đơn hàng nhập thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message || "Tạo đơn hàng nhập không thành công",
          type: AlertType.danger,
        });
      }
    } catch (err) {
      console.log("cancel plan err", err);
      showAlert({
        message: "Tạo đơn hàng nhập không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 w-full relative"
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

      {isLoading ? (
        <View className="w-full h-full flex justify-center">
          <ActivityIndicator size={"large"} color="white" className="z-10" />
        </View>
      ) : (
        <View
          className="flex-1 "
          style={{
            paddingBottom: isKeyboardVisible
              ? 0
              : Platform.OS === "android"
              ? 80
              : 120,
          }}
        >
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
          <View className="flex-row justify-between items-center px-2.5 py-2">
            <View className="bg-white px-2.5 rounded-[8px] h-[34px] justify-center">
              <Text className="text-[#133E87] text-lg font-bold">
                {isCreatePage ? "Tạo kế hoạch" : number}
              </Text>
            </View>
            <TouchableOpacity
              className="bg-[#133E87] h-[34px] justify-center px-3 rounded-[10px]"
              activeOpacity={0.8}
              onPress={() => {}}
            >
              <Text className="text-white">
                {importTypeParam === PlanType.Import ? "Nhập" : "Xuất"}
              </Text>
            </TouchableOpacity>
          </View>

          <FormProvider {...form}>
            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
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
                  {isShowPlanInfo && (
                    <>
                      <HeightProvider>
                        <View className="flex-row">
                          <View className="px-3.5 py-2 ">
                            <Title
                              styles={{ textStyle: { fontWeight: "normal" } }}
                            >
                              Loại
                            </Title>
                            {isMainInfoEditable && (
                              <Title
                                styles={{ textStyle: { fontWeight: "normal" } }}
                              >
                                Số bill(*)
                              </Title>
                            )}
                            {isMainInfoEditable && (
                              <Title
                                styles={{ textStyle: { fontWeight: "normal" } }}
                              >
                                Hãng tàu
                              </Title>
                            )}
                            {!hideCargoOwner && isMainInfoEditable && (
                              <Title
                                styles={{ textStyle: { fontWeight: "normal" } }}
                              >
                                Chủ hàng
                              </Title>
                            )}
                            <Title
                              styles={{ textStyle: { fontWeight: "normal" } }}
                            >
                              Loại container
                            </Title>
                            {isEditPage && (
                              <Title
                                styles={{ textStyle: { fontWeight: "normal" } }}
                              >
                                Ngày trả hàng
                              </Title>
                            )}
                          </View>

                          <View className="pr-3.5 py-2 flex-1">
                            <FieldValue>
                              <Text className="w-full">{importType}</Text>
                            </FieldValue>
                            {isMainInfoEditable && (
                              <FieldValue style={{ width: "100%" }}>
                                <FormTextInput
                                  control={control}
                                  name="number"
                                  placeholderTextColor="#A0A0AB"
                                  className={`rounded-[8px] border-[#ccc] text-xs h-[28px] w-full ${
                                    isMainInfoEditable
                                      ? "bg-white"
                                      : "bg-[#e5e7eb]"
                                  }`}
                                  editable={isMainInfoEditable}
                                  ctnClassName="mt-0 w-full"
                                  style={{
                                    height: 26,
                                    borderWidth: 2,
                                    paddingLeft: 8,
                                    color: "black",
                                    fontWeight: 400,
                                    fontSize: 14,
                                  }}
                                />
                              </FieldValue>
                            )}
                            {isMainInfoEditable && (
                              <FieldValue>
                                <AsyncDropdownSelectionField
                                  name={"shippingLines"}
                                  control={control}
                                  fetchItems={getShippingLineApi}
                                  onSelect={() => {}}
                                />
                              </FieldValue>
                            )}
                            {!hideCargoOwner && isMainInfoEditable && (
                              <FieldValue>
                                <AsyncDropdownSelectionField
                                  name={"cargoOwner"}
                                  control={control}
                                  fetchItems={getCargoOwnerApi}
                                  onSelect={() => {}}
                                />
                              </FieldValue>
                            )}
                            <FieldValue>
                              <Text>{selectedContainerType}</Text>
                            </FieldValue>
                            {isEditPage && (
                              <FieldValue>
                                <Text>{date}</Text>
                              </FieldValue>
                            )}
                          </View>
                        </View>

                        <View className="px-3.5">
                          <Text className="text-black font-bold">
                            Chi phí dịch vụ
                          </Text>
                        </View>
                        <View className="flex-row">
                          <View className="px-3.5 py-2 ">
                            <Title
                              fieldName="secondaryRoute"
                              styles={{
                                textStyle: { fontWeight: "normal" },
                              }}
                            >
                              Lạch Huyện
                            </Title>
                            <Title
                              styles={{ textStyle: { fontWeight: "normal" } }}
                            >
                              Loại dịch vụ
                            </Title>
                          </View>
                          <View className="pr-3.5 py-2 flex-1">
                            <FieldValue fieldName="secondaryRoute">
                              <CheckBox
                                value={isSecondaryRoute}
                                onValueChange={(e) => {
                                  setIsSecondaryRoute(e);
                                }}
                                color="grey"
                                disabled={isDisabledFee}
                              />
                            </FieldValue>
                            <FieldValue>
                              <AsyncMultiDropdownSelectionField
                                fetchItems={getBrokerageServiceApi}
                                control={control}
                                onSelect={onSelectService as any}
                                name="brokerageService"
                                //disabled={isDisabledFee}
                              />
                            </FieldValue>
                          </View>
                        </View>

                        <View className="px-3.5">
                          <Text className="text-black font-bold">Cảng</Text>
                        </View>
                        <View className="flex-row">
                          <View className="px-3.5 py-2">
                            <Title
                              styles={{ textStyle: { fontWeight: "normal" } }}
                            >
                              Cảng xuất khẩu
                            </Title>
                            <Title
                              styles={{ textStyle: { fontWeight: "normal" } }}
                            >
                              Cảng nhập khẩu
                            </Title>
                            <Title
                              styles={{
                                textStyle: {
                                  fontWeight: "bold",
                                  color: "black",
                                },
                              }}
                            >
                              Hạn
                            </Title>
                            {isImport && (
                              <>
                                {isContainerTypeOdd && (
                                  <Title
                                    styles={{
                                      textStyle: { fontWeight: "normal" },
                                    }}
                                  >
                                    Hạn lưu kho
                                  </Title>
                                )}
                                {!isContainerTypeOdd && (
                                  <>
                                    <Title
                                      styles={{
                                        textStyle: { fontWeight: "normal" },
                                      }}
                                    >
                                      Hạn lưu bãi
                                    </Title>

                                    <Title
                                      styles={{
                                        textStyle: { fontWeight: "normal" },
                                      }}
                                    >
                                      Hạn DEM
                                    </Title>
                                    <Title
                                      styles={{
                                        textStyle: { fontWeight: "normal" },
                                      }}
                                    >
                                      Hạn DET
                                    </Title>
                                  </>
                                )}
                              </>
                            )}
                            {!isImport && (
                              <>
                                <Title
                                  styles={{
                                    textStyle: { fontWeight: "normal" },
                                  }}
                                >
                                  Hạn cut-off DOC
                                </Title>
                                {!isContainerTypeOdd && (
                                  <Title
                                    styles={{
                                      textStyle: { fontWeight: "normal" },
                                    }}
                                  >
                                    Hạn cut-off CY
                                  </Title>
                                )}

                                {isContainerTypeOdd && (
                                  <Title
                                    styles={{
                                      textStyle: { fontWeight: "normal" },
                                    }}
                                  >
                                    Hạn CFS
                                  </Title>
                                )}
                              </>
                            )}
                          </View>
                          <View className="pr-3.5 py-2 flex-1">
                            <FieldValue>
                              <AsyncDropdownSelectionField
                                name={"portLoading"}
                                control={control}
                                fetchItems={getInternationalDepotApi}
                                apiParams={{
                                  type: isImport ? "import" : "export",
                                }}
                                onSelect={() => {}}
                                disabled={isDisabledPort}
                              />
                            </FieldValue>
                            <FieldValue>
                              <AsyncDropdownSelectionField
                                name={"portDischarge"}
                                control={control}
                                fetchItems={getInternationalDepotApi}
                                apiParams={{
                                  type: !isImport ? "import" : "export",
                                }}
                                onSelect={() => {}}
                                disabled={isDisabledPort}
                              />
                            </FieldValue>
                            <FieldValue>
                              <View></View>
                            </FieldValue>
                            {isImport && (
                              <>
                                {isContainerTypeOdd && (
                                  <FieldValue>
                                    <TimeSelector
                                      name="warehouseLimit"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("warehouseLimit");
                                      }}
                                      control={control}
                                      disabled={isDisabledPort}
                                      ctnStyle={{ width: "100%" }}
                                    />
                                  </FieldValue>
                                )}
                                {!isContainerTypeOdd && (
                                  <>
                                    {isImport && (
                                      <>
                                        <FieldValue>
                                          <TimeSelector
                                            name="storageLimit"
                                            onPress={() => {
                                              setIsVisibleDatePicker(true);
                                              setSelectedDateField(
                                                "storageLimit"
                                              );
                                            }}
                                            control={control}
                                            disabled={isDisabledPort}
                                            ctnStyle={{ width: "100%" }}
                                          />
                                        </FieldValue>
                                        <FieldValue>
                                          <TimeSelector
                                            name="dem"
                                            onPress={() => {
                                              setIsVisibleDatePicker(true);
                                              setSelectedDateField("dem");
                                            }}
                                            control={control}
                                            disabled={isDisabledPort}
                                            ctnStyle={{ width: "100%" }}
                                          />
                                        </FieldValue>
                                      </>
                                    )}
                                    <FieldValue>
                                      <TimeSelector
                                        name="det"
                                        onPress={() => {
                                          setIsVisibleDatePicker(true);
                                          setSelectedDateField("det");
                                        }}
                                        control={control}
                                        disabled={isDisabledPort}
                                        ctnStyle={{ width: "100%" }}
                                      />
                                    </FieldValue>
                                  </>
                                )}
                              </>
                            )}

                            {!isImport && (
                              <>
                                <FieldValue >
                                  <TimeSelector
                                    name="doc"
                                    onPress={() => {
                                      setIsVisibleDatePicker(true);
                                      setSelectedDateField("doc");
                                    }}
                                    control={control}
                                    disabled={isDisabledPort}
                                    ctnStyle={{ width: "100%" }}
                                  />
                                </FieldValue>
                                {!isContainerTypeOdd && (
                                  <FieldValue>
                                    <TimeSelector
                                      name="cy"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("cy");
                                      }}
                                      control={control}
                                      disabled={isDisabledPort}
                                      ctnStyle={{ width: "100%" }}
                                    />
                                  </FieldValue>
                                )}

                                {isContainerTypeOdd && (
                                  <FieldValue>
                                    <TimeSelector
                                      name="cfs"
                                      onPress={() => {
                                        setIsVisibleDatePicker(true);
                                        setSelectedDateField("cfs");
                                      }}
                                      control={control}
                                      disabled={isDisabledPort}
                                      ctnStyle={{ width: "100%" }}
                                    />
                                  </FieldValue>
                                )}
                              </>
                            )}
                          </View>
                        </View>
                      </HeightProvider>
                    </>
                  )}
                </View>
              </View>
              <RouteList
                fieldName="routeLine"
                control={control}
                status={status}
                onChangeContainerType={onChangeContainerType}
                importType={importTypeParam}
              />
              {isContainerTypeOdd && (
                <RetailProductList
                  fieldName="retailPlan"
                  control={control}
                  status={status}
                />
              )}
              <ContainerList
                fieldName="containerCode"
                control={control}
                status={status}
              />
              <Note fieldName="note" control={control} />
              {isEditPage && (
                <DocumentList
                  fieldName="documentAttachment"
                  control={control}
                  planType={importTypeParam}
                  onUploadSuccess={() => fetchData({ backgroundFetch: true })}
                />
              )}
            </ScrollView>
            <View className="px-2.5 py-2">
              <View className="flex-row justify-between">
                {status === "5" && (
                  <TouchableOpacity
                    onPress={() => createPlan()}
                    style={{
                      backgroundColor: "#40813F",
                      height: 48,
                      marginRight: 8,
                      marginTop: 16,
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      flex: 1,
                    }}
                    activeOpacity={0.8}
                  >
                    {isSubmiting ? (
                      <LoadingIndicator />
                    ) : (
                      <Text className="text-white">Tạo đơn hàng nhập</Text>
                    )}
                  </TouchableOpacity>
                )}
                {status === "0" && (
                  <TouchableOpacity
                    onPress={() => cancelPlan()}
                    style={{
                      backgroundColor: "#BA1A1A",
                      height: 48,
                      marginRight: 8,
                      marginTop: 16,
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      flex: 1,
                    }}
                    activeOpacity={0.8}
                  >
                    {isSubmiting ? (
                      <LoadingIndicator />
                    ) : (
                      <Text className="text-white">Hủy</Text>
                    )}
                  </TouchableOpacity>
                )}
                {status === "4" && (
                  <TouchableOpacity
                    onPress={() => recreatePlan()}
                    style={{
                      backgroundColor: "#E89F02",
                      height: 48,
                      marginRight: 8,
                      marginTop: 16,
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      flex: 1,
                    }}
                    activeOpacity={0.8}
                  >
                    {isSubmiting ? (
                      <LoadingIndicator />
                    ) : (
                      <Text className="text-white">Tạo lại</Text>
                    )}
                  </TouchableOpacity>
                )}
                {isEditPage && (
                  <TouchableOpacity
                    onPress={() => deletePlan()}
                    style={{
                      backgroundColor: "#BA1A1A",
                      height: 48,
                      marginRight: 8,
                      marginTop: 16,
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      flex: 1,
                    }}
                    activeOpacity={0.8}
                  >
                    {isDeletingPlan ? (
                      <LoadingIndicator />
                    ) : (
                      <Text className="text-white">Xóa</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity
                onPress={handleSubmit(updatePlanInfo)}
                style={{
                  backgroundColor: "#40813F",
                  height: 48,
                  marginRight: 8,
                  marginTop: 16,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                }}
                activeOpacity={0.8}
              >
                {isUpdatingPlanInfo ? (
                  <LoadingIndicator />
                ) : (
                  <Text className="text-white">
                    {isCreatePage ? "Thêm mới" : "Cập nhật"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </FormProvider>
        </View>
      )}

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
            mode="datetime"
            theme="light"
            locale="vi-VN"
          />
        </View>
      </ModalComponent>
    </KeyboardAvoidingView>
  );
};

export default PlanDetail;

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
