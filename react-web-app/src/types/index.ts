// Interface types matching your React Native project

export interface VariantType {
  id: number;
  name: string;
  variantName: string;
  price: number;
  originalPrice: number;
  description: string;
  image: string;
}

export interface ToppingType {
  id: number;
  name: string;
  price: number;
  isDefault?: boolean;
}

export interface SizeType {
  id: number;
  name: string;
  price: number;
  isDefault?: boolean;
}

export interface ProductType {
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
}

export interface AttributeOptionType {
  id: number;
  name: string;
  variantType: string;
  price: number;
  originalPrice: number;
  description: string;
  image: string;
}

// New types for menu component
export interface SelectedProductsQuantityType {
  [productId: number]: number;
}

export type SameSelectedProducts = Array<{
  data: SelectedProductItemType;
  index: number;
}>;

export interface AttributeType {
  id: number;
  name: string;
  variantType: string;
  required: boolean;
  multi: boolean;
  data: AttributeOptionType[];
}

export interface ProductItemType {
  id: number;
  name: string;
  description: string | false;
  image_256: string;
  image_1024: string;
  attributes: AttributeType[];
  basePrice: number;
  isReward?: boolean;
  quantity?: number;
}

export interface SelectedAttributeOption extends AttributeOptionType {
  variantType: string;
}

export interface SelectedAttributesGroup {
  [optionId: number]: SelectedAttributeOption;
}

export interface SelectedAttributesType {
  [attributeId: number]: SelectedAttributesGroup;
}

export interface SelectedProductItemType extends ProductItemType {
  selectedAttributes?: SelectedAttributesType;
  listId?: string;
  note?: string;
  totalPrice?: number;
  quantity?: number;
}

export interface SelectedProductsQuantityType {
  [key: string]: number;
}

export interface ProductsByCategoryType {
  id: number;
  categoryName: string;
  productList: ProductItemType[];
}

export type ProductListType = ProductsByCategoryType[];

export enum OrderType {
  Delivery = 1,
  Pickup = 2,
  DineIn = 3,
}

export interface StoreType {
  id: number;
  name: string;
  address: string;
  isOpen: boolean;
}

export enum PaymentType {
  Cash = 'cash',
  Card = 'card',
  Online = 'online',
}

export enum OrderStatusType {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Preparing = 'preparing',
  Ready = 'ready',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
}

export interface OrderDetailProductType {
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
}

export interface OrderDetailType {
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
}

export interface PaymentMethodsType {
  id: number;
  name: string;
  code: PaymentType;
}

export interface SelectedProductType extends Omit<ProductType, 'note'> {
  selectedSize?: SizeType;
  selectedToppings?: ToppingType[];
  listId?: string;
  note?: string;
  totalPrice?: number;
}

// Navigation and Screen types
export interface ScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
    goBack: () => void;
    setParams: (params: any) => void;
  };
  route?: {
    params?: any;
  };
}

// Utility types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AddressType {
  id: number;
  name: string;
  phone: string;
  isDefault: boolean;
  addressInfo: {
    provinceName: string;
    districtName: string;
    addressDetail: string;
  };
}

export interface UserDataType {
  id: number;
  name: string;
  email: string;
  phone: string;
  addressList: AddressType[];
}

// Alert types
export enum AlertType {
  success = "success",
  error = "error",
  warning = "warning",
  info = "info",
}

// Place order type for API
export interface PlaceOrderType {
  storeId?: number;
  orderType?: OrderType;
  tableNumber?: string;
  selectedProducts?: SelectedProductItemType[];
  contactInfo?: {
    name: string;
    phone: string;
    email?: string;
  };
  address?: AddressType;
  note?: string;
  paymentMethod?: string;
}

// Payment types
export enum PaymentType {
  CASH = "CASH",
  BANK_TRANSFER = "BANK_TRANSFER", 
  MOMO = "MOMO",
  ZALO_PAY = "ZALO_PAY",
  VNPAY = "VNPAY",
}

export interface PaymentMethodsType {
  id: number;
  name: string;
  code: PaymentType;
}
