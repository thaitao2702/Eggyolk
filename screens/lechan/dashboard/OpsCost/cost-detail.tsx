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
import { Check, Check2, ChevronRight, Warning } from "@/components/SVGIcons";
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
import Permission from "@/components/lechan/Permission";
import { Role } from "@/interface/lechan";
import { SafeAreaView } from "react-native-safe-area-context";
import LoadingText from "@/components/lechan/LoadingText";
import {
  getInternationalDepotApi,
  getNationalDepotApi,
  getShippingLineApi,
  useSelection,
} from "@/providers/SelectionContext";
import Title from "@/components/lechan/Title";
import FieldValue from "@/components/lechan/FieldValue";
import DropdownSelection from "@/components/lechan/DropdownSelection";
import { useForm } from "react-hook-form";
import AsyncDropdownSelection from "@/components/lechan/AsyncDropdownSelection";
import { mockDropdownApi } from "@/mock/mockDropdownApi";
import NotificationIcon from "@/components/lechan/NotificationIcon";
import { BASE_URL } from "@/constants/Lechan";
import { HeightProvider } from "@/components/HeightContextProvider";
import DocumentList, { DocumentType } from "@/features/OPS/DocumentList";

enum PaymentStatus {
  Done = "done_payment",
  WaitingPayment = "not_payment",
}

enum RemainingStatus {
  WaitingProceed = "not_remaining",
  Done = "done_remaining",
}

type DispatchInfoType = {
  name: string;
  total_ops_cost_spent: number | string;
  is_done_cost: boolean;
};
type CostDetailDataType = {
  ID: number;
  code_lc: string;
  bill_booking_number: string;
  booking_number: string;
  bill_number: string;
  ops: string;
  partner: string;
  shipping_lines: string;
  advance_payment: number;
  price_paid: number;
  residual: number;
  deposit_amount: number;
  status_payment: PaymentStatus;
  status_remaining: RemainingStatus;
  consignment_type: "export" | "import";
  cargo_owner: string;
  route_lines: {
    route_data: {
      container_id: string;
      quantity: number;
      contact_customer: string;
    }[];
    dispatch_info: DispatchInfoType[];
  };
  document: DocumentType[];
};

type CostDetailApiResponseType = {
  jsonrpc: string;
  id: null | number;
  result: {
    status: string;
    code: string;
    message: string;
    data: CostDetailDataType;
  };
};

type PlanDetailType = {
  ID: number;
  code_lc: string;
  bill_booking_number: string;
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
  cost: {
    cost_data: CostItemType[];
  };
};

type PlanApiResponse = {
  status: string;
  code: string;
  message: string;
  data: PlanDetailType;
};

type UploadImageChangeStatusApiParams = {
  dispatch_id: number;
  image_data: any;
};

type CostType = {
  id: number;
  name: string;
};

export const getResidual = async () => {
  const response = await axiosInstance.get("ops/residual-total");
  return response.data;
};

export const getCostDetailApi = async (costId: any) => {
  const response = await axiosInstance.post(`/ops/detail`, {
    params: { code: costId },
  });
  //return costDetailMockData;
  return response.data;
};

export const consignmentDoneApi = async (params: any) => {
  const response = await axiosInstance.post("ops/consignment-done", {
    params,
  });
  return response.data;
};

export const consignmentRepayApi = async (params: any) => {
  const response = await axiosInstance.post("ops/consignment-remaining", {
    params,
  });
  return response.data;
};

export const postUpdateCostInfo = async (params: any) => {
  const response = await axiosInstance.post(`ops/update-consignment`, {
    params,
  });
  return response.data;
};

export const formatDateTime = (input: string) => {
  const date: Date = new Date(input);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

const CostDetail = ({ navigation, route }: ScreenProps) => {
  const { showAlert } = useAlert();

  const { id } = route.params;

  console.log("id", id);

  const { internationalDepot, nationalDepot, shippingLineList } =
    useSelection();

  const [costDetail, setCostDetail] = useState<CostDetailDataType>();
  const [isLoading, setIsLoading] = useState(true);

  const contText = (costDetail?.route_lines?.route_data || [])
    .map(({ container_id, quantity }) => [quantity, container_id].join("x"))
    .join(", ");

  const [residual, setResidual] = useState<number>(0);
  const [isLoadingResidual, setIsLoadingResidual] = useState(true);
  const fetchResidual = async () => {
    try {
      setIsLoadingResidual(true);
      const response = await getResidual();

      console.log("get residual res", response);
      if (response?.status === 200) {
        setResidual(response?.data?.total_residual);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    } catch (error) {
      console.log("get residual", error);
    } finally {
      setIsLoadingResidual(false);
    }
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await getCostDetailApi(id);

      if (response?.result?.status === "SUCCESS") {
        console.log(
          '"getPlanApi response", response)',
          JSON.stringify(response?.result?.data)
        );
        setCostDetail(response?.result?.data);
        mapPlanInfo(response?.result?.data);
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Lấy thông tin lô hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("getPlanApi", error);
    } finally {
      setIsLoading(false);
    }
  };
  const isExport = costDetail?.consignment_type === "export";

  const isAllCostDone = costDetail?.route_lines?.dispatch_info.every(
    (item) => item.is_done_cost
  );
  const isRequirePayment =
    costDetail?.status_payment === PaymentStatus.WaitingPayment;
  const isRequirePayback =
    costDetail?.status_remaining === RemainingStatus.WaitingProceed;
  const isDone = !isRequirePayment && !isRequirePayback;

  const [isSubmiting, setIsSubmiting] = useState(false);
  const onConsignmentDone = async () => {
    try {
      setIsSubmiting(true);
      const res = await consignmentDoneApi({ code: costDetail?.code_lc });
      if (res?.result?.status === "SUCCESS") {
        showAlert({
          message: "Lô hàng đã hoàn thành",
          type: AlertType.success,
        });
        fetchData();
      }
    } catch (error) {
      console.log("error", error);
      showAlert({
        message: "Cập nhật không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  const onPayRemaining = async () => {
    try {
      setIsSubmiting(true);
      const res = await consignmentRepayApi({ code: costDetail?.code_lc });
      if (res?.result?.status === "SUCCESS") {
        showAlert({
          message: "Cập nhật hoàn ứng thành công",
          type: AlertType.success,
        });
        fetchData();
      }
    } catch (error) {
      console.log("error", error);
      showAlert({
        message: "Cập nhật không thành công",
        type: AlertType.danger,
      });
    } finally {
      setIsSubmiting(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchResidual();
  }, []);

  const [isShowPlanInfo, setIsShowPlanInfo] = useState(true);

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
        name: data?.shipping_lines,
      });
    if (data?.port_of_loading_id)
      setSelectedUpDepot({
        id: data?.port_of_loading_id,
        name: data?.port_of_loading,
      });
    if (data?.port_of_discharge_id)
      setSelectedDownDepot({
        id: data?.port_of_discharge_id,
        name: data?.port_of_discharge,
      });
  };

  const [isUpdatingPlanInfo, setIsUpdatingPlanInfo] = useState(false);
  const updatePlanInfo = async (data: any) => {
    let updateData: any = { code: costDetail?.code_lc };
    if (selectedUpDepot) updateData.port_of_loading = selectedUpDepot?.id;
    if (selectedDownDepot) updateData.port_of_discharge = selectedDownDepot?.id;
    if (selectedShippingLine)
      updateData.shipping_lines = selectedShippingLine?.id;
    try {
      setIsUpdatingPlanInfo(true);
      const response = await postUpdateCostInfo(updateData);
      console.log("update plan info response", response);
      if (response?.result?.status === "SUCCESS") {
        //setImageUris([]);
        showAlert({
          message: "Cập nhật thông tin lô hàng thành công",
          type: AlertType.success,
        });
        fetchData();
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
        showAlert({
          message:
            response?.result?.message ||
            "Cập nhật thông tin lô hàng không thành công",
          type: AlertType.danger,
        });
      }
    } catch (error) {
      console.log("update cost information error", error);
    } finally {
      setIsUpdatingPlanInfo(false);
    }
  };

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

      <View className="w-full px-4 h-[56px] relative z-50">
        <View className="absolute top-0 left-0 h-[56px] items-center justify-center ml-4 z-50 ">
          <BackButton
            onPress={() => {
              console.log("navigation back");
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
        costDetail && (
          <View className="flex-1 ">
            <View className="flex-row justify-between items-center px-2 py-2">
              <View className="bg-white px-2.5 rounded-[8px] h-[34px] justify-center">
                <Text className="text-[#133E87] text-lg font-bold">
                  {costDetail?.bill_booking_number}
                </Text>
              </View>
              <TouchableOpacity
                className="bg-[#133E87] h-[34px] justify-center px-3 rounded-[10px]"
                activeOpacity={0.8}
                onPress={() => {}}
              >
                <Text className="text-white">
                  {costDetail.consignment_type === PlanType.Import
                    ? "Nhập"
                    : "Xuất"}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              className="flex-1 p-2.5 "
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
            >
              <View className="py-2 ">
                <View
                  className="rounded-[10px]"
                  style={{ backgroundColor: "#ffffffdb" }}
                >
                  <TouchableOpacity
                    className="h-[52px] flex-row justify-between items-center px-4"
                    activeOpacity={0.8}
                    onPress={() => setIsShowPlanInfo((prev) => !prev)}
                  >
                    <Text className="font-bold text-lg text-[#133E87] ">
                      Thông tin
                    </Text>
                    <View className="flex-row items-center justify-end ">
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
                              fieldName="partner"
                              styles={{
                                ctnStyle: { justifyContent: "flex-start" },
                              }}
                            >
                              Khách hàng
                            </Title>
                            <Title>Hãng tàu</Title>
                            <Title>{isExport ? "Số Booking" : "Số Bill"}</Title>
                            <Title>Tiền cược</Title>
                            <Title>Số lượng cont</Title>
                            <Title>Cảng xuất khẩu</Title>
                            <Title>Cảng nhập khẩu</Title>
                          </View>
                          <View className="pr-3.5 py-2 flex-1">
                            <FieldValue
                              style={{
                                height: "auto",
                                flexWrap: "wrap",
                                flex: 1,
                              }}
                              fieldName="partner"
                            >
                              <Text className="w-full">
                                {costDetail?.partner}
                              </Text>
                            </FieldValue>
                            <FieldValue>
                              <AsyncDropdownSelection
                                fetchItems={getShippingLineApi}
                                onSelect={(shippingLine) =>
                                  setSelectedShippingLine(shippingLine)
                                }
                                selectedItem={selectedShippingLine}
                              />
                            </FieldValue>
                            <FieldValue>
                              <Text>
                                {isExport
                                  ? costDetail?.booking_number
                                  : costDetail?.bill_number}
                              </Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>{costDetail?.advance_payment}</Text>
                            </FieldValue>
                            <FieldValue>
                              <Text>{contText}</Text>
                            </FieldValue>
                            <FieldValue>
                              <AsyncDropdownSelection
                                fetchItems={getNationalDepotApi}
                                apiParams={{
                                  type: !isExport ? "export" : "import",
                                }}
                                onSelect={(depot) => setSelectedUpDepot(depot)}
                                selectedItem={selectedUpDepot}
                              />
                            </FieldValue>
                            <FieldValue>
                              <AsyncDropdownSelection
                                fetchItems={getNationalDepotApi}
                                onSelect={(depot) =>
                                  setSelectedDownDepot(depot)
                                }
                                apiParams={{
                                  type: isExport ? "export" : "import",
                                }}
                                selectedItem={selectedDownDepot}
                              />
                            </FieldValue>
                          </View>
                        </View>
                      </HeightProvider>
                    </>
                  )}
                </View>
              </View>
              {/* <PlanList
                data={costDetail?.route_lines?.dispatch_info}
                advance_payment={costDetail.advance_payment}
                price_paid={costDetail.price_paid}
                residual={costDetail.residual}
              /> */}
              <DocumentList
                data={costDetail?.document}
                id={id}
                type={costDetail.consignment_type}
              />
            </ScrollView>
            {/* {isAllCostDone && (isRequirePayment || isRequirePayback) && (
              <View className="px-4 mb-[80px] mt-2">
                {isRequirePayment ? (
                  <MainButton
                    title="Hoàn thành"
                    onPress={onConsignmentDone}
                    isLoading={isSubmiting}
                    isDisabled={isSubmiting}
                    className="bg-[#40813F]"
                    textStyle={{ fontSize: 18 }}
                    rippleColor="#28A745"
                  />
                ) : (
                  <MainButton
                    title="Hoàn ứng"
                    onPress={onPayRemaining}
                    isLoading={isSubmiting}
                    isDisabled={isSubmiting}
                    textStyle={{ fontSize: 18 }}
                  />
                )}
              </View>
            )}
            {isDone && (
              <MainButton
                className="bg-[#596059]"
                title="Đã hoàn ứng"
                onPress={() => {}}
                isDisabled={true}
                textStyle={{ fontSize: 18 }}
              />
            )} */}
          </View>
        )
      )}
    </SafeAreaView>
  );
};

export default CostDetail;

export const postUploadCostApi = async (data: FormData) => {
  const response = await axiosInstance.post("/dispatch/upload_cost", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

type PlanListPropsType = {
  data: DispatchInfoType[];
  onSubmitSuccess?: () => void;
  advance_payment?: number;
  price_paid?: number;
  residual?: number;
};

const PlanList = ({
  data,
  onSubmitSuccess,
  advance_payment,
  price_paid,
  residual,
}: PlanListPropsType) => {
  const [isShow, setIsShow] = useState(false);

  return (
    <View className="rounded-[10px] bg-white">
      <TouchableOpacity
        className="flex-row justify-between h-[52px] items-center px-5"
        activeOpacity={0.9}
        onPress={() => {
          setIsShow((prev) => !prev);
        }}
      >
        <Text className="text-base text-[#133E87] font-bold">Tiền tạm ứng</Text>
        <View className="flex-row items-center">
          <View className="px-2 border border-[#c9c9c9] rounded-[10px] h-[30px] justify-center bg-[#e2e2e2] mr-2">
            <Text className="text-[#00000066]">
              Tổng ứng:{" "}
              <Text className="font-bold text-black">
                {advance_payment?.toLocaleString("vi-VN")}
              </Text>
            </Text>
          </View>
          <View
            style={{
              transform: [{ rotate: isShow ? "90deg" : "0deg" }],
            }}
          >
            <ChevronRight stroke="#133E87" width={20} height={20} />
          </View>
        </View>
      </TouchableOpacity>
      <View className="px-2">
        <View className="rounded-[10px] bg-white relative ">
          {isShow && (
            <>
              <View className="px-2 pb-2">
                {data.map((plan) => (
                  <PlanItem key={plan.name} {...plan} />
                ))}
              </View>

              <View className="flex-row justify-end px-2 pb-2">
                <View className="flex-col">
                  <Text className=" text-base">Tổng chi: </Text>
                  <Text className=" text-base">Tồn ứng: </Text>
                </View>
                <View className="flex-col">
                  <Text className="font-bold text-base">
                    {price_paid?.toLocaleString("vi-Vn")}
                  </Text>
                  <Text className="font-bold text-base">
                    {residual?.toLocaleString("vi-Vn")}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

type PlanItemsPropsType = DispatchInfoType;

const PlanItem = ({
  name,
  total_ops_cost_spent,
  is_done_cost,
}: PlanItemsPropsType) => {
  const amount = (
    isNaN(total_ops_cost_spent as any) ? 0 : total_ops_cost_spent
  ).toLocaleString("vi-VN");
  return (
    <View className="flex items-start justify-between border-[#E4E4E4] border rounded-[10px] relative px-2 py-2 mb-2">
      <LinearGradient
        colors={["#FFFFFF", "#E4E4E4"]}
        className="absolute bottom-0 left-0 right-0 top-0 "
        style={{ borderRadius: 10 }}
      />
      <View className="flex-start items-start">
        <Text className="font-bold text-[#133E87] items-start">{name}</Text>
      </View>
      <View className="flex-row items-center border border-[#c9c9c9] rounded-[10px] h-[30px] justify-center bg-[#e2e2e2] flex-1 mt-2 px-2">
        <Text className="text-[#00000066] flex-1">
          Đã chi: <Text className="font-bold text-black">{amount}</Text>
        </Text>
        {is_done_cost ? <Check fill="#40813F" /> : <Warning />}
      </View>
    </View>
  );
};

type UpdateDataType = {
  id: number;
  name: string;
  images?: any[];
  amount: number;
  note?: string;
  costType: "bill" | "no_bill";
  employeeType: "drv" | "ops";
};

type CostItemType = {
  id: number;
  cost_name: string;
  name: string;
  amount_propose: number;
  amount_approve: number;
  type_employee: "drv" | "ops";
  type_cost: "bill" | "no_bill";
  state: "waiting" | "approved";
  images: {
    id?: number;
    name?: string;
    url: string;
  }[];
};

type CostItemPropsType = {
  data: CostItemType;
  onUpdate: (props: UpdateDataType) => void;
} & CostType;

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
