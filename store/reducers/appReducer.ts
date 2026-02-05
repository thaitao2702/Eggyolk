import {
  PromotionItemType,
  PromotionListType,
} from "@/features/Promotion/types";
import {
  AddressDataType,
  AlertDataType,
  OrderDataType,
  OrderStatusType,
  OrderType,
  PaymentMethodsType,
  PaymentType,
  ProductListType,
  SelectedProductItemType,
  SelectedProductsType,
  SelectedProductType,
  StoreType,
  UserInfo,
} from "@/interface";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AppState {
  isFirstUse: boolean;
  isShowModal: boolean;
  selectedStore?: StoreType;
  selectedProducts: SelectedProductItemType[];
  selectedOrderType?: OrderType;
  name: string;
  phone: string;
  selectedPaymentType?: PaymentMethodsType;
  registerPhoneNumber?: string;
  isLogined?: boolean;
  userData?: UserInfo;
  activeAlerts?: AlertDataType[];
  orderList?: OrderDataType[];
  guestAddressList?: AddressDataType[];
  redirectLink?: string;
  showLoading?: boolean;
  productList?: ProductListType;
  homeProductList?: ProductListType;
  isKeyboardVisible?: boolean;
  storeList?: StoreType[];
  log?: string[];
  devMode: boolean;
  isAppActive: boolean;
  lastFetchTime?: string;
  newPromotionList?: PromotionListType;
  expiredPromotionList?: PromotionListType;
  selectedPromotion?: PromotionItemType;
  paymentMethods?: PaymentMethodsType[];
  lechanProfile?: any;
  pushToken?: string;
  authInfo?: {
    userName: string;
    password: string;
  };
}

const initialState: AppState = {
  isFirstUse: true,
  isShowModal: false,
  selectedProducts: [],
  name: "",
  phone: "",
  isLogined: false,
  showLoading: false,
  isKeyboardVisible: false,
  activeAlerts: [],
  devMode: false,
  isAppActive: false,
};

export const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    toggleModal: (state) => {
      state.isShowModal = !state.isShowModal;
    },
    setSelectedStore: (state, PayloadAction) => {
      state.selectedStore = PayloadAction.payload;
    },
    setSelectedProducts: (
      state,
      action: PayloadAction<SelectedProductItemType[]>
    ) => {
      state.selectedProducts = action.payload;
    },
    setName: (state, PayloadAction) => {
      state.name = PayloadAction.payload;
    },
    setPhone: (state, PayloadAction) => {
      state.phone = PayloadAction.payload;
    },
    setSelectedPaymentType: (state, PayloadAction) => {
      state.selectedPaymentType = PayloadAction.payload;
    },
    setRegisterPhoneNumber: (state, PayloadAction) => {
      state.registerPhoneNumber = PayloadAction.payload;
    },
    setUserData: (state, PayloadAction) => {
      if (PayloadAction) state.isLogined = true;
      state.userData = {
        ...PayloadAction.payload,
        avatar: PayloadAction.payload.avatar_512,
      };
    },
    setUserAddress: (state, PayloadAction) => {
      state.userData = {
        ...state.userData,
        addressList: PayloadAction.payload,
      };
    },
    addAlert: (state, PayloadAction) => {
      state.activeAlerts = [
        ...(state.activeAlerts || []),
        PayloadAction.payload,
      ];
    },
    removeAlert: (state, PayloadAction) => {
      state.activeAlerts = state.activeAlerts?.filter(
        (alert) => alert.id !== PayloadAction.payload
      );
    },
    resetAlert: (state) => {
      state.activeAlerts = [];
    },
    setIsFirstUse: (state, PayloadAction) => {
      state.isFirstUse = PayloadAction.payload;
    },
    logout: (state) => {
      return {
        ...initialState,
        homeProductList: state.homeProductList,
        productList: state.productList,
        storeList: state.storeList,
        selectedStore: state.selectedStore,
        paymentMethods: state.paymentMethods,
        selectedPaymentType: state.selectedPaymentType,
        selectedOrderType: undefined,
        guestAddressList: [],
        isFirstUse: false,
        log: state.log || [],
      };
    },
    submitOrder: (state, PayloadAction) => {
      state.orderList = [
        ...(state.orderList || []),
        {
          ...PayloadAction.payload,
          orderStatus: OrderStatusType.Ordered,
          orderTime: new Date().toLocaleDateString(),
        },
      ];
      state.selectedProducts = [];
    },
    addGuestAddressList: (state, PayloadAction) => {
      const isDefault = PayloadAction.payload.isDefault;
      const addressList = isDefault
        ? (state.guestAddressList || []).map((address) => ({
            ...address,
            isDefault: false,
          }))
        : state.guestAddressList || [];
      state.guestAddressList = [...addressList, PayloadAction.payload];
    },
    removeGuestAddress: (state, PayloadAction) => {
      const id = PayloadAction.payload.id;
      const addressList = state.guestAddressList?.filter(
        (address) => address.id !== id
      );
      state.guestAddressList = addressList ? [...addressList] : [];
    },
    setSelectedOrderType: (state, PayloadAction) => {
      state.selectedOrderType = PayloadAction.payload;
    },
    setRedirectLink: (state, PayloadAction) => {
      state.redirectLink = PayloadAction.payload;
    },
    setShowLoading: (state, PayloadAction) => {
      state.showLoading = PayloadAction.payload;
    },
    setProductList: (state, PayloadAction) => {
      state.productList = PayloadAction.payload;
      state.lastFetchTime = new Date().getTime();
    },
    setHomeProductList: (state, PayloadAction) => {
      state.homeProductList = PayloadAction.payload;
      state.lastFetchTime = new Date().getTime();
    },
    setIsKeyboardVisible: (state, PayloadAction) => {
      state.isKeyboardVisible = PayloadAction.payload;
    },
    setStoreList: (state, PayloadAction) => {
      state.storeList = PayloadAction.payload;
    },
    setLog: (state, PayloadAction) => {
      const prevLog = [...(state.log || [])];
      const newLog =
        prevLog.length < 6
          ? [...prevLog, PayloadAction.payload as string]
          : [...prevLog.slice(1), PayloadAction.payload as string];
      state.log = newLog;
    },
    toggleDevMode: (state) => {
      state.devMode = !state.devMode;
    },
    setIsAppActive: (state, PayloadAction) => {
      state.isAppActive = PayloadAction.payload;
    },
    setNewPromotionList: (state, PayloadAction) => {
      state.newPromotionList = PayloadAction.payload;
    },
    setExpiredPromotionList: (state, PayloadAction) => {
      state.expiredPromotionList = PayloadAction.payload;
    },
    setSelectedPromotion: (state, PayloadAction) => {
      state.selectedPromotion = PayloadAction.payload;
    },
    setMembershipPoints: (state, PayloadAction) => {
      if (state.userData)
        state.userData.membershipPoints = PayloadAction.payload;
    },
    setPaymentMethods: (state, PayloadAction) => {
      if (state.userData) state.paymentMethods = PayloadAction.payload;
    },
    setLechanProfile: (state, PayloadAction) => {
      state.lechanProfile = PayloadAction.payload;
    },
    setPushToken: (state, PayloadAction) => {
      state.pushToken = PayloadAction.payload;
    },
    setAuthInfo: (state, PayloadAction) => {
      state.authInfo = PayloadAction.payload;
    },
    setLastFetchTime: (state, PayloadAction) => {
      state.lastFetchTime = PayloadAction.payload;
    },
  },
});

export const {
  toggleModal,
  setSelectedStore,
  setSelectedProducts,
  setName,
  setPhone,
  setSelectedPaymentType,
  setRegisterPhoneNumber,
  setUserData,
  setUserAddress,
  setNewPromotionList,
  setExpiredPromotionList,
  setSelectedPromotion,
  addAlert,
  removeAlert,
  setIsFirstUse,
  logout,
  submitOrder,
  addGuestAddressList,
  removeGuestAddress,
  setSelectedOrderType,
  setRedirectLink,
  setShowLoading,
  setProductList,
  setHomeProductList,
  setIsKeyboardVisible,
  setStoreList,
  setLog,
  toggleDevMode,
  setIsAppActive,
  setMembershipPoints,
  setPaymentMethods,
  setLechanProfile,
  setPushToken,
  resetAlert,
  setAuthInfo,
  setLastFetchTime,
} = appSlice.actions;

// The function below is called a selector and allows us to select a value from
// the state. Selectors can also be defined inline where they're used instead of
// in the slice file. For example: `useSelector((state: RootState) => state.counter.value)`
export const isShowModal = (state: AppState) => state.isShowModal;

export default appSlice.reducer;
