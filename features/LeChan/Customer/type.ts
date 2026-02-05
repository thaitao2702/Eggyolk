import { ChatDataType } from "./Chat";

export type CustomerPlanType = {
  id: number;
  number: string;
  shippingLines: string;
  linesContainer: string;
  date: string;
  type: "Nhập" | "Xuất";
  brokerageService: string;
};

export type UserType = {
  id: number;
  name: string;
  position: string;
  phone: string;
  email: string;
  image: string;
  type: string;
};

export type CustomerDetailType = {
  id: number;
  type: "Nhập" | "Xuất";
  shippingLines: string;
  cargoOwner: string | null;
  hideCargoOwner: boolean;
  linesContainer: string;
  isSecondaryRoute: boolean;
  brokerageService: string;
  portLoading: string;
  portDischarge: string;
  bLe: boolean;
  hideDocument: boolean;
  note: string | null;
  routeLine: Array<{
    id: number;
    quantity: number;
    container: string;
    route: string;
    packageTime: string | null;
    contact: string | null;
    note: string | null;
  }>;
  retailPlan: any[]; // Adjust type if you have structure
  containerCode: any[]; // Adjust type if you have structure
  documentAttachment: Array<{
    id: number;
    name: string;
    documentType: string;
    attachments: any[]; // Adjust type if you have structure
  }>;
  number: string;
  date: string | null;
  storageLimit: string | null;
  warehouseLimit: string | null;
  dem: string | null;
  det: string | null;
  status: string;
  chatter: ChatDataType[];
  mentionUser: UserType[];
};

export type RouteType = {
  id: number;
  quantity: number;
  container: string;
  route: string;
  packageTime: string;
  contact: string;
  note: string | null;
};

export type AttachmentType = {
  id: number;
  name: string;
  type: string;
  fileSize: number;
  url: string;
};

export type DocumentType = {
  id: number;
  name: string;
  documentType: string;
  attachments: AttachmentType[];
};
