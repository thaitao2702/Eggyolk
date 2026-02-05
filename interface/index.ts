export type VariantType = {
  id: number;
  name: string;
  variantName: string;
  price: number;
  originalPrice: number;
  description: string;
  image: string;
};

export type ToppingType = {
  id: number;
  name: string;
  price: number;
  isDefault?: boolean;
};

export type SizeType = {
  id: number;
  name: string;
  price: number;
  isDefault?: boolean;
};

export type ProductType = {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  description: string;
  sizes?: SizeType[];
  variants?: VariantType[];
  toppings?: ToppingType[];
  quantity: number;
  note: string;
};

export type PaymentMethodsType = {
  id: number,
  name: string,
  code: string
}

export type SelectedProductType = ProductType & {
  selectedSize?: SizeType;
  selectedToppings?: ToppingType[];
  listId?: string;
  note?: string;
  totalPrice?: number;
};

export type OrderDetailProductType = {
  id: number;
  name: string;
  attribute: {
    name: string;
    value: string[];
    values: string[];
  }[];
  quantity: number;
  price: number;
  image: string;
  note?: string;
  isReward?: boolean;
};

export type OrderDetailType = {
  id: number;
  store: string;
  timeCreated: string;
  orderStatus: OrderStatusType;
  orderType: OrderType;
  paymentType: PaymentType;
  contactInfo: {
    name: string;
    phone: string;
    address: {
      city: string;
      street: string;
      street2: string;
    };
  };
  total_product: number;
  list_product: OrderDetailProductType[];
  note: string;
};

export type SelectedProductsQuantityType = {
  [key: string]: number;
};

export type SameNoteProductType = {
  listId: string;
  products: SelectedProductType[];
};

export type SelectedProductsType = (
  | SelectedProductType
  | SameNoteProductType
)[];

export enum OrderType {
  Delivery = 1,
  TakeAway = 2,
  Order = 3,
}

export enum OrderStatusType {
  All = "0",
  Ordered = "1",
  OnProgress = "2",
  Success = "3",
  Canceled = "4",
}

export type StoreType = {
  id: number;
  name: string;
  address: string;
  distance: string;
  imageUrl: string;
  storeImage: string;
  phone: string;
  image_256: string;
  image_1024: string;
  isOpen?: boolean;
};

export enum PaymentType {
  Cash = "CASH",
  Momo = "MOMO",
}

export type PaymentOption = {
  name: string;
  icon: any;
};

export enum AddressType {
  Home = "1",
  Work = "2",
  Other = "3",
}

export enum GenderType {
  Male = "male",
  Female = "female",
  Other = "other",
}

type AddressInfoType = {
  provinceName: string;
  districtName: string;
  wardName: string;
  addressDetail: string;
};

export type AddressDataType = {
  name: string;
  phone: string;
  addressType: AddressType;
  addressInfo: AddressInfoType;
  note?: string;
  isDefault?: boolean;
  id: number;
};

export type MemberShipRankType = "Bronze" | "Silver" | "Gold" | "Diamond";

export type UserInfo = {
  name: string;
  phone: string;
  address?: string;
  dob: string;
  email: string;
  addressList: AddressDataType[];
  avatar?: string;
  date: string;
  membershipPoints: number;
  membershipRank?: MemberShipRankType;
  gender?: GenderType
};

export enum AlertType {
  success,
  danger,
  warning,
}

export type AlertDataType = {
  type: AlertType;
  message: string;
  id: string;
  countdown?: number;
};

export type ProductListResponseType = {
  [key: string]: {
    title: string;
    items: ProductType[];
  };
};

export type ContactInfoType =
  | {
      name: string;
      phone: string;
    }
  | { addressId: number };

export type OrderDataType = {
  id: string;
  contactInfo: ContactInfoType;
  products: SelectedProductType[];
  paymentType: PaymentType;
  address?: AddressDataType;
  store?: StoreType;
  orderType: OrderType;
  note?: string;
  orderStatus: OrderStatusType;
  orderTime: string;
};

export type AttributeOptionType = {
  id: number;
  name: string;
  display_name: string;
  extraPrice: number;
  variantType: AttributeVariantType;
};

export const enum AttributeVariantType {
  Variant = 1,
  Attribute = 2,
}

export type AttributeType = {
  id: number;
  name: string;
  type: string;
  variantType: AttributeVariantType;
  data: AttributeOptionType[];
};

export type ProductItemType = {
  id: number;
  name: string;
  description: string | false;
  image_256: string;
  image_1024: string;
  attributes: AttributeType[];
  basePrice: number;
  isReward?: boolean;
};

export type SelectedAttributes = {
  [attributeId: number]: AttributeOptionType;
};

export type SelectedAttributesType = {
  [attributeTypeId: number]: SelectedAttributes;
};

export type SelectedProductItemType = ProductItemType & {
  selectedAttributes?: SelectedAttributesType;
  listId?: string;
  note?: string;
  totalPrice?: number;
  quantity?: number;
};

export type OrderSubmitProductType = {
  id: number;
  quantity: number;
  note: string;
  selectedAttributes: SelectedAttributes[];
};

export type PlaceOrderProductType = {
  id: number;
  quantity: number;
  selectedAttributes?: SelectedAttributes[];
};

export type PlaceOrderType = {
  orderType: OrderType;
  paymentType: PaymentType;
  storeId?: number;
  contactInfo: ContactInfoType;
  note: string;
  products: PlaceOrderProductType[];
};

export type ProductsByCategoryType = {
  id: number;
  categoryName: string;
  productList: ProductItemType[];
};

export type ProductListType = ProductsByCategoryType[];

export type RequestParamsType<T extends object> = {
  params: T;
};

export type ScreenProps = {
  navigation: any;
  route: any;
};

export type PaginationProps = {
  page: number;
  pageSize: number;
};

export interface APIResponse<Result> {
  jsonrpc: string;
  id: number | null;
  result: Result;
}

export interface Result<Data> {
  status: string;
  code: string;
  message: string;
  data: Data;
}
