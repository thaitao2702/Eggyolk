import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { 
  AddressType, 
  OrderType, 
  PaymentMethodsType, 
  StoreType, 
  ProductItemType,
  ProductListType,
  ProductsByCategoryType
} from '../../types';

interface SelectedProductItemType extends ProductItemType {
  selectedAttributes?: any;
  listId?: string;
  note?: string;
  totalPrice?: number;
  quantity?: number;
}

interface AppState {
  isFirstUse: boolean;
  isKeyboardVisible: boolean;
  orderId?: number;
  pushNotificationId?: string;
  selectedProducts: SelectedProductItemType[];
  selectedStoreId?: number;
  startTime: number;
  table?: number;
  devMode: boolean;
  alerts: any[];
  log: string[];
  redirectLink?: string;
  user?: any;
  isAuthenticated: boolean;
  isLogined: boolean; // Alias for compatibility
  productList: ProductListType;
  userAddress?: AddressType;
  addressList: AddressType[];
  selectedOrderType: OrderType;
  selectedPaymentType?: PaymentMethodsType;
  storeList: StoreType[];
  paymentMethods: PaymentMethodsType[];
  homeProductList: ProductItemType[];
  orderResult?: any;
}

const initialState: AppState = {
  isFirstUse: true,
  isKeyboardVisible: false,
  selectedProducts: [],
  startTime: Date.now(),
  devMode: false,
  alerts: [],
  log: [],
  isAuthenticated: false,
  isLogined: false,
  productList: [],
  userAddress: undefined,
  addressList: [],
  selectedOrderType: OrderType.DineIn,
  selectedPaymentType: undefined,
  storeList: [],
  paymentMethods: [],
  homeProductList: [],
  orderResult: undefined,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setIsFirstUse: (state, action: PayloadAction<boolean>) => {
      state.isFirstUse = action.payload;
    },
    setIsKeyboardVisible: (state, action: PayloadAction<boolean>) => {
      state.isKeyboardVisible = action.payload;
    },
    setOrderId: (state, action: PayloadAction<number | undefined>) => {
      state.orderId = action.payload;
    },
    setPushNotificationId: (state, action: PayloadAction<string | undefined>) => {
      state.pushNotificationId = action.payload;
    },
    setSelectedProducts: (state, action: PayloadAction<SelectedProductItemType[]>) => {
      state.selectedProducts = action.payload;
    },
    setSelectedStoreId: (state, action: PayloadAction<number | undefined>) => {
      state.selectedStoreId = action.payload;
    },
    setStartTime: (state, action: PayloadAction<number>) => {
      state.startTime = action.payload;
    },
    setTable: (state, action: PayloadAction<number | undefined>) => {
      state.table = action.payload;
    },
    toggleDevMode: (state) => {
      state.devMode = !state.devMode;
    },
    resetAlerts: (state) => {
      state.alerts = [];
    },
    resetStore: (state) => {
      return initialState;
    },
    setRedirectLink: (state, action: PayloadAction<string | undefined>) => {
      state.redirectLink = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.isLogined = false;
      state.user = undefined;
    },
    setProductList: (state, action: PayloadAction<ProductListType>) => {
      state.productList = action.payload;
    },
    login: (state, action: PayloadAction<any>) => {
      state.isAuthenticated = true;
      state.isLogined = true;
      state.user = action.payload;
    },
    setUserAddress: (state, action: PayloadAction<AddressType | undefined>) => {
      state.userAddress = action.payload;
    },
    setAddressList: (state, action: PayloadAction<AddressType[]>) => {
      state.addressList = action.payload;
    },
    setSelectedOrderType: (state, action: PayloadAction<OrderType>) => {
      state.selectedOrderType = action.payload;
    },
    setSelectedPaymentType: (state, action: PayloadAction<PaymentMethodsType | undefined>) => {
      state.selectedPaymentType = action.payload;
    },
    setStoreList: (state, action: PayloadAction<StoreType[]>) => {
      state.storeList = action.payload;
    },
    setPaymentMethods: (state, action: PayloadAction<PaymentMethodsType[]>) => {
      state.paymentMethods = action.payload;
    },
    setHomeProductList: (state, action: PayloadAction<ProductItemType[]>) => {
      state.homeProductList = action.payload;
    },
    setOrderResult: (state, action: PayloadAction<any>) => {
      state.orderResult = action.payload;
    },
    clearCart: (state) => {
      state.selectedProducts = [];
      state.orderResult = undefined;
    },
  },
});

export const {
  setIsFirstUse,
  setIsKeyboardVisible,
  setOrderId,
  setPushNotificationId,
  setSelectedProducts,
  setSelectedStoreId,
  setStartTime,
  setTable,
  toggleDevMode,
  resetAlerts,
  resetStore,
  setRedirectLink,
  logout,
  setProductList,
  login,
  setUserAddress,
  setAddressList,
  setSelectedOrderType,
  setSelectedPaymentType,
  setStoreList,
  setPaymentMethods,
  setHomeProductList,
  setOrderResult,
  clearCart,
} = appSlice.actions;

export default appSlice.reducer;
