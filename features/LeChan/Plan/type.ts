export type PlanType = "import" | "export";

// export type PlanStatusType =
//   | "received_order"
//   | "picked_up"
//   | "arrived_at_warehouse"
//   | "delivered"
//   | "unloaded";

export enum PlanStatus {
  received_order = 1,
  picked_up = 2,
  arrived_at_warehouse = 3,
  delivered = 4,
  unloaded = 5,
  done = 6,
}

export function getNextStatus(
  currentStatus: PlanStatusType
): PlanStatusType | undefined {
  const statusValues = Object.keys(PlanStatus).filter((key) =>
    isNaN(Number(key))
  ) as PlanStatusType[];
  const currentIndex = statusValues.indexOf(currentStatus);
  if (currentIndex === -1) {
    return undefined;
  }
  return statusValues[currentIndex + 1];
}

export type PlanStatusType = keyof typeof PlanStatus;

export type ImageDataType = {
  id: number;
  name: string;
  status: string;
  url: string;
};

export type Document = {
  id: number;
  name: string;
  document_type: string;
  attachments: any[];
};

export type EOrderDataType = {
  file_name: string;
  file_type: string;
  file_url: string;
  o_order_id: number;
};

export type PlanDataType = {
  ID: number;
  id: number;
  "Mã điều vận": string;
  "Tài xế": string;
  "Biển số xe": string;
  "Khách hàng": string;
  "Hãng tàu": string;
  OPS: string;
  "Loại đơn": string;
  code_container: string;
  code_lc: string;
  shipping_date: string;
  shipping_time: string;
  "Tải trọng": number;
  "Tuyến đường": string;
  "Tài liệu nhập": Document[];
  "Tài liệu xuất": Document[];
  "Tổng cước phí": number;
  "Hình ảnh nhập": any[];
  "Hình ảnh xuất": any[];
  status_dispatch_import: PlanStatusType;
  status_dispatch_export: PlanStatusType;
  plan_type: "import" | "export";
  e_order: EOrderDataType[];
  partner: string;
  cargo_owner: string;
  type_container: string;
  det: string;
  shipping_lines: string;
  route: string;
  bill_booking_number: string;
};

export type CostItemType = {
  id: number;
  cost_name: string;
  name: string;
  amount_propose: number;
  amount_approve: number;
  type_employee: "drv" | "ops";
  type_cost: "bill" | "no_bill";
  state: "waiting" | "approved";
  images: {
    id: number;
    name: string;
    url: string;
  }[];
};

export type AttachmentType = {
  id: number;
  name: string;
  type: string;
  file_size: number;
  url: string;
};

export type DocumentType = {
  id: number;
  name: string;
  document_type: string;
  attachments: AttachmentType[];
  isEditAble?: boolean;
  uploadDocument: (data: { documents: any[]; documentId: number }) => void;
  isSubmitting: boolean;
  document_id: number;
};

export type PlanDetailType = {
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
  shipping_time: string;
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
  payment: "drv" | "ops";
  etc_fee?: number;
  yard_up_depot?: string;
  status_dispatch_import?: PlanStatusType;
  bill_number?: number;
  booking_number?: number;
  status_dispatch_export?: PlanStatusType;
  documents: DocumentType[];
  type_container_code: string;
  image_import: Record<PlanStatusType, ImageDataType[]>;
  cost: {
    cost_data: CostItemType[];
  };
  e_order: EOrderDataType[];
  total_cost_no_bill?: number;
  fuel_allocation?: number;
  fuel_actual?: number;
  fuel_price?: number;
  fuel_income?: number;
  total_driver_salary?: number;
  driver_salary_approval?: number;
  customer_warehouse?: string;
  note?: string;
  cargo_owner?: string;
  cargo_address?: string;
  cargo_address_map?: string;
  cargo_long?: number;
  cargo_lat?: number;
  cargo_phone?: string;
};
