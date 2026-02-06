import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../hooks/useStore";
import {
  setSelectedProducts as setSelectedProductsAction,
  setProductList,
  setSelectedStoreId,
  setSelectedOrderType,
  setTable,
  setRedirectLink,
  setIsFirstUse,
  setStoreList,
  setPaymentMethods,
  setSelectedPaymentType,
} from "../store/reducers/appReducer";
import { formatPrice, debounce } from "../utils/helpers";
import { handleApiCall } from "../utils/api";
import { fetchProduct } from "../api";
import axiosInstance from "../lib/api";
import { useCalculatePrice } from "../hooks/useCalculatePrice";
import { useShowLoading } from "../hooks/useShowLoading";
import { useAlert } from "../hooks/useAlert";
import ProductDetailModal from "../components/ProductDetailModal";
import ChangeQuantityModal from "../components/ChangeQuantityModal";
import ImageWithFallback from "../components/ImageWithFallback";
import { getCategoryIcon } from "../components/CategoryIcons";
import {
  OrderType,
  ProductItemType,
  ProductListType,
  ProductsByCategoryType,
  SelectedProductItemType,
  SelectedProductsQuantityType,
  StoreType,
  SameSelectedProducts,
  PlaceOrderType,
  PaymentMethodsType,
  PaymentType,
} from "../types";

// Mock focus hook - simulates React Navigation useFocusEffect
const useFocus = (callback: () => void) => {
  useEffect(() => {
    callback();
  }, []);
};

// API fetch functions like in original index.tsx
const fetchStoreList = async () => {
  const response = await axiosInstance.get("store/list");
  return response.data;
};

const fetchPaymentMethods = async (storeId: number) => {
  const response = await axiosInstance.post("payment/list", {
    params: { storeId },
  });
  return response.data;
};

// Process payment methods to filter available ones
const processPaymentMethods = (data: PaymentMethodsType[]) => {
  const AvailablePaymentMethods = Object.values(PaymentType) as string[];
  return data.filter(
    (paymentMethod) => AvailablePaymentMethods.indexOf(paymentMethod.code) > -1
  );
};

// Order Options for order type display
const OrderOptions = {
  [OrderType.Delivery]: { name: "Giao hàng" },
  [OrderType.Pickup]: { name: "Lấy về" },
  [OrderType.DineIn]: { name: "Tại quán" },
};

// Fallback mock data - used only when API data is not available
const mockProductCategories: ProductsByCategoryType[] = [
  {
    id: 1,
    categoryName: "Món chính",
    productList: [
      {
        id: 1,
        name: "Bánh mì thịt nướng",
        description: "Bánh mì thơm ngon với thịt nướng và rau sống",
        image_256: "", // Empty to test fallback
        image_1024: "",
        attributes: [],
        basePrice: 25000,
      },
      {
        id: 2,
        name: "Phở bò tái",
        description: "Phở bò tái truyền thống Hà Nội",
        image_256: "https://invalid-url.com/image.jpg", // Invalid URL to test fallback
        image_1024: "https://invalid-url.com/image.jpg",
        attributes: [],
        basePrice: 55000,
      },
    ],
  },
  {
    id: 2,
    categoryName: "Đồ uống",
    productList: [
      {
        id: 4,
        name: "Cà phê đen",
        description: "Cà phê đen truyền thống",
        image_256: "/assets/images/icon.png", // Valid fallback image
        image_1024: "/assets/images/icon.png",
        attributes: [],
        basePrice: 15000,
      },
    ],
  },
];

// Main Menu Component - Following exact RN logic
export default function Menu() {
  const navigate = useNavigate();
  const isWeb = true; // We're always on web
  const { showLoading } = useShowLoading();
  const { showAlert } = useAlert();

  const dispatch = useDispatch();
  const isLogined = useAppSelector((state) => state.app.isLogined);
  const storeList = useAppSelector((state) => state.app.storeList);
  const selectedProducts = useAppSelector(
    (state) => state.app.selectedProducts
  );

  // Get product list from Redux state - will be populated by API
  const productList = useAppSelector((state) => state.app.productList) || [];

  const selectedStoreId = useAppSelector((state) => state.app.selectedStoreId);
  // Get selected store from storeList
  const selectedStore = storeList.find((store) => store.id === selectedStoreId);
  const selectedStoreRef = useRef(selectedStoreId);

  const selectedTable = useAppSelector((state) => state.app.table);
  const selectedTableName = selectedTable ? `Bàn ${selectedTable}` : undefined;

  const selectedOrderType = useAppSelector(
    (state) => state.app.selectedOrderType
  );

  // Loading states
  const [isLoadingStoreList, setIsLoadingStoreList] = useState(false);
  const [isLoadingPaymentMethod, setIsLoadingPaymentMethod] = useState(false);
  const [isLoadingProductList, setIsLoadingProductList] = useState(false);

  // Cache management for product list
  const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes in milliseconds
  const CACHE_KEY = 'menuProductFetchTimes';

  // Get cache times from localStorage
  const getLastProductFetchTimes = useCallback((): {[storeId: number]: number} => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      return cached ? JSON.parse(cached) : {};
    } catch (error) {
      console.warn('Failed to parse cache from localStorage:', error);
      return {};
    }
  }, [CACHE_KEY]);

  // Set cache time for a store in localStorage
  const setLastProductFetchTime = useCallback((storeId: number, time: number) => {
    try {
      const currentTimes = getLastProductFetchTimes();
      const updatedTimes = { ...currentTimes, [storeId]: time };
      localStorage.setItem(CACHE_KEY, JSON.stringify(updatedTimes));
    } catch (error) {
      console.warn('Failed to save cache to localStorage:', error);
    }
  }, [CACHE_KEY, getLastProductFetchTimes]);

  // Clean up expired cache entries
  const cleanExpiredCache = useCallback(() => {
    try {
      const currentTimes = getLastProductFetchTimes();
      const now = Date.now();
      const validTimes: {[storeId: number]: number} = {};
      
      Object.entries(currentTimes).forEach(([storeId, time]) => {
        if ((now - time) <= CACHE_DURATION) {
          validTimes[parseInt(storeId)] = time;
        }
      });
      
      localStorage.setItem(CACHE_KEY, JSON.stringify(validTimes));
    } catch (error) {
      console.warn('Failed to clean expired cache:', error);
    }
  }, [CACHE_KEY, getLastProductFetchTimes, CACHE_DURATION]);

  // API handlers like in original index.tsx
  const getStoreList = useCallback(async () => {
    try {
      setIsLoadingStoreList(true);
      const response = await fetchStoreList();

      if (response?.result?.status === "SUCCESS") {
        const currentSelectedStoreId = selectedStoreId;
        const storeListData = response.result?.data || [];
        const defaultOpenStore = (storeListData as StoreType[]).find(
          (store) => store.isOpen
        );
        const defaultStore = (storeListData as StoreType[]).find(
          (store) => store.id === currentSelectedStoreId
        );
        const selectedStoreData = defaultStore ?? defaultOpenStore;

        if (selectedStoreData) {
          dispatch(setSelectedStoreId(selectedStoreData.id));
        }
        dispatch(setStoreList(storeListData));

        // Fetch payment methods and products for selected store
        if (selectedStoreData?.id) {
          getPaymentMethods(selectedStoreData.id);
          getProductList(selectedStoreData.id, false); // Use cache by default
        }
      } else if (response?.result?.status === "ERROR") {
        console.log("error", response);
      }
    } catch (error) {
      console.log("error", JSON.stringify(error));
    } finally {
      setIsLoadingStoreList(false);
    }
  }, [selectedStoreId, dispatch]);

  const getPaymentMethods = useCallback(
    async (storeId: number) => {
      try {
        setIsLoadingPaymentMethod(true);
        const response = await fetchPaymentMethods(storeId);

        if (response?.result?.status === "SUCCESS") {
          const availablePaymentMethods = processPaymentMethods(
            response?.result?.data || []
          );
          console.log("payment method list", response?.result?.data);
          console.log("availablePaymentMethods", availablePaymentMethods);
          dispatch(setPaymentMethods(availablePaymentMethods));
          if (availablePaymentMethods?.[0])
            dispatch(setSelectedPaymentType(availablePaymentMethods[0]));
        } else if (response?.result?.status === "ERROR") {
          console.log("error", response);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoadingPaymentMethod(false);
      }
    },
    [dispatch]
  );

  const getProductList = useCallback(
    async (storeId?: number, forceRefresh: boolean = false) => {
      if (!storeId) return;

      // Check if we need to refetch based on cache
      const now = Date.now();
      const lastFetchTimes = getLastProductFetchTimes();
      const lastFetchTime = lastFetchTimes[storeId];
      const shouldRefetch = forceRefresh || !lastFetchTime || (now - lastFetchTime) > CACHE_DURATION;

      if (!shouldRefetch) {
        console.log(`Product list for store ${storeId} is still fresh, skipping fetch`);
        return;
      }

      try {
        setIsLoadingProductList(true);
        const response = await fetchProduct(storeId);

        if (response?.result?.status === "SUCCESS") {
          dispatch(setProductList(response.result?.data));
          setLastProductFetchTime(storeId, now);
          console.log(
            "refetch products",
            JSON.stringify(response.result?.data)
          );
        } else if (response?.result?.status === "ERROR") {
          console.log("error", response);
        }
      } catch (error) {
        console.log("error", error);
      } finally {
        setIsLoadingProductList(false);
      }
    },
    [dispatch, getLastProductFetchTimes, setLastProductFetchTime, CACHE_DURATION]
  );

  // Initialize data on component mount
  useEffect(() => {
    // Clean up expired cache entries on component mount
    cleanExpiredCache();
    getStoreList();
  }, [cleanExpiredCache, getStoreList]);

  const [currentCategoryKey, setCurrentCategoryKey] = useState<any>({
    index: 0,
  });

  const [currentSection, setCurrentSection] = useState(0);

  // Using ref for selectedItems like in RN
  const selectedItemsRef = useRef<SelectedProductItemType[]>([]);

  // Exact function from RN
  const getSelectedItemsQuantity = useCallback(
    (selectedProduct: SelectedProductItemType[]) => {
      return selectedProduct.reduce((acc, item) => {
        if (acc[item.id]) acc[item.id] += item.quantity || 0;
        else acc[item.id] = item.quantity || 0;
        return acc;
      }, {} as SelectedProductsQuantityType);
    },
    []
  );

  const selectedItemsQuantityRef = useRef<SelectedProductsQuantityType>({});

  const [selectedItemsQuantity, setSelectedItemsQuantity] =
    useState<SelectedProductsQuantityType>({});

  const [selectedItem, setSelectedItem] = useState<ProductItemType>();
  const [refreshImgQueryParam, setRefreshImgQueryParam] = useState(Date.now());

  // Initialize from Redux state
  useEffect(() => {
    selectedItemsRef.current = selectedProducts;
    updateSelectedItemsQuantity(selectedProducts);
  }, [selectedProducts]);

  // Focus effect callback exactly like RN
  const focusEffectCb = useCallback(() => {
    selectedItemsRef.current = selectedProducts;
    updateSelectedItemsQuantity(selectedProducts);
    setRefreshImgQueryParam(Date.now());
    console.log("focus effect");
  }, [selectedProducts]);

  // Simulating focus effect
  useEffect(() => {
    focusEffectCb();
  }, [focusEffectCb]);

  // Exact onAddProduct logic from RN
  const onAddProduct = useCallback(
    ({
      product,
      quantity,
    }: {
      product: SelectedProductItemType;
      quantity: number;
    }) => {
      if (!product.listId) return;
      if (!selectedStoreId) {
        setIsVisibleRequiredStoreAlert(true);
        return;
      }

      const newSelectedItems = [...selectedItemsRef.current];
      const sameProductIndex = newSelectedItems.findIndex(
        (selectedProduct) => selectedProduct?.listId === product.listId
      );
      const sameProduct =
        sameProductIndex > -1 ? newSelectedItems[sameProductIndex] : null;

      if (sameProduct)
        newSelectedItems[sameProductIndex] = {
          ...newSelectedItems[sameProductIndex],
          quantity: (sameProduct.quantity || 0) + quantity,
        };
      else newSelectedItems.push({ ...product, quantity });

      dispatch(setSelectedProductsAction(newSelectedItems));
      selectedItemsRef.current = newSelectedItems;
      updateSelectedItemsQuantity(newSelectedItems);

      calcCartPrice();
    },
    [selectedStoreId]
  );

  const updateSelectedItemsQuantity = (
    selectedItems: SelectedProductItemType[]
  ) => {
    const _selectedItemsQuantity = getSelectedItemsQuantity(selectedItems);
    setSelectedItemsQuantity(_selectedItemsQuantity);
    selectedItemsQuantityRef.current = _selectedItemsQuantity;
  };

  // Exact selectedItemsCount calculation from RN
  const selectedItemsCount = selectedItemsRef.current.reduce((acc, item) => {
    if (Array.isArray(item)) {
      return (
        acc +
        item.reduce((acc, item) => {
          return acc + item.quantity;
        }, 0)
      );
    }
    return acc + (item.quantity || 0);
  }, 0);

  // Exact totalPrice calculation from RN
  const totalPrice = selectedItemsRef.current.reduce((acc, item) => {
    if (Array.isArray(item)) {
      return (
        acc +
        item.reduce((acc, item) => {
          return acc + item.quantity * (item.totalPrice || 0);
        }, 0)
      );
    }
    return (
      acc +
      (item.quantity || 0) * ((item as SelectedProductItemType).totalPrice || 0)
    );
  }, 0);

  // Updated onAddItem logic to use ProductDetailModal
  const onAddItem = useCallback(
    (product: ProductItemType) => {
      const hasOptions = product.attributes && product.attributes.length > 0;
      if (hasOptions) {
        setSelectedProductForDetail(product);
        setEditingProduct(null);
        setEditingProductIndex(-1);
        setIsProductDetailVisible(true);
      } else {
        onAddProduct({
          product: {
            ...product,
            listId: "" + product.id,
            totalPrice: product.basePrice,
          },
          quantity: 1,
        });
      }
    },
    [onAddProduct]
  );

  const [isVisibleLoginModal, setIsVisibleLoginModal] = useState(false);
  const [isVisibleRequiredStoreAlert, setIsVisibleRequiredStoreAlert] =
    useState(false);
  const [changeQuantityProduct, setChangeQuantityProduct] =
    useState<SelectedProductItemType>();
  const [isVisibleChangeQuantityModal, setIsVisibleChangeQuantityModal] =
    useState(false);

  // Product detail modal state
  const [isProductDetailVisible, setIsProductDetailVisible] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] =
    useState<ProductItemType | null>(null);
  const [editingProduct, setEditingProduct] =
    useState<SelectedProductItemType | null>(null);
  const [editingProductIndex, setEditingProductIndex] = useState(-1);

  // Exact getSameSelectedItems logic from RN
  const getSameSelectedItems = useCallback(
    (product: SelectedProductItemType) => {
      const selectedItems = selectedItemsRef.current;
      let _sameSelectedItems = [];
      for (let i = 0; i < selectedItems.length; i++) {
        if (selectedItems[i].id === product.id) {
          _sameSelectedItems.push({ data: selectedItems[i], index: i });
        }
      }
      return _sameSelectedItems;
    },
    []
  );

  const [sameSelectedItems, setSameSelectedItems] =
    useState<SameSelectedProducts>([]);

  useEffect(() => {
    if (isVisibleChangeQuantityModal && changeQuantityProduct) {
      const _sameSelectedItems = getSameSelectedItems(changeQuantityProduct);
      setSameSelectedItems(_sameSelectedItems);
    }
  }, [
    isVisibleChangeQuantityModal,
    changeQuantityProduct,
    selectedItemsQuantity,
  ]);

  // Exact onChangeProductQuantity logic from RN
  const onChangeProductQuantity = useCallback(
    (productIndex: number, newQuantity: number) => {
      const newSelectedProducts = [...selectedItemsRef.current];
      const selectedProduct = newSelectedProducts[productIndex];

      if (newQuantity === 0) newSelectedProducts.splice(productIndex, 1);
      else
        newSelectedProducts[productIndex] = {
          ...selectedProduct,
          quantity: newQuantity,
        };
      dispatch(setSelectedProductsAction(newSelectedProducts));
      selectedItemsRef.current = newSelectedProducts;
      updateSelectedItemsQuantity(newSelectedProducts);
      calcCartPrice();
    },
    []
  );

  const onChangeSameProductQuantity = useCallback(
    (
      productIndex: number,
      newQuantity: number,
      product: SelectedProductItemType
    ) => {
      onChangeProductQuantity(productIndex, newQuantity);
      const sameSelectedItems = getSameSelectedItems(product);
      setSameSelectedItems(sameSelectedItems);
      if (!sameSelectedItems || sameSelectedItems.length === 0)
        setTimeout(() => setIsVisibleChangeQuantityModal(false), 200);
    },
    []
  );

  // Original onRemoveItem logic from RN - opens change quantity modal
  const onRemoveItem = useCallback(
    (product: ProductItemType) => {
      // Convert ProductItemType to SelectedProductItemType for getSameSelectedItems
      const selectedProductForModal = selectedProducts.find(
        (p) => p.id === product.id
      );
      if (selectedProductForModal) {
        const _sameSelectedItems = getSameSelectedItems(
          selectedProductForModal
        );
        setSameSelectedItems(_sameSelectedItems);
        setIsVisibleChangeQuantityModal(true);
        setChangeQuantityProduct(selectedProductForModal);
      }
    },
    [selectedProducts, getSameSelectedItems]
  );

  // Product detail modal handlers
  const handleCloseProductDetail = useCallback(() => {
    setIsProductDetailVisible(false);
    setSelectedProductForDetail(null);
    setEditingProduct(null);
    setEditingProductIndex(-1);
  }, []);

  const handleAddProductFromDetail = useCallback(
    ({
      product,
      quantity,
    }: {
      product: SelectedProductItemType;
      quantity: number;
    }) => {
      onAddProduct({ product, quantity });
    },
    [onAddProduct]
  );

  const handleEditProductFromDetail = useCallback(
    (product: SelectedProductItemType, index: number) => {
      const newSelectedProducts = [...selectedProducts];
      newSelectedProducts[index] = product;
      dispatch(setSelectedProductsAction(newSelectedProducts));
    },
    [selectedProducts, dispatch]
  );

  const [isVisibleStoreSelectModal, setIsVisibleStoreSelectModal] =
    useState(false);

  const onSelectStore = useCallback(
    (store: StoreType) => {
      // Clear cart and reset store-specific state when changing store
      dispatch(setSelectedProductsAction([]));
      dispatch(setSelectedPaymentType(undefined));
      selectedItemsRef.current = [];
      
      dispatch(setSelectedStoreId(store.id));
      selectedStoreRef.current = store.id;
      getPaymentMethods(store.id);
      getProductList(store.id, true); // Force refresh when selecting different store
    },
    [dispatch, getPaymentMethods, getProductList]
  );

  const onPressItem = useCallback((item: ProductItemType) => {
    setSelectedProductForDetail(item);
    setEditingProduct(null);
    setEditingProductIndex(-1);
    setIsProductDetailVisible(true);
  }, []);

  const [refreshing, setRefreshing] = useState(false);

  // Handle product fetching when store changes
  const handleFetchProductSuccess = useCallback(
    (response: any) => {
      if (response?.result?.status === "SUCCESS") {
        dispatch(setProductList(response.result?.data));
        console.log("refetch products", JSON.stringify(response.result?.data));
      } else if (response?.result?.status === "ERROR" || response?.error) {
        console.log("error", response);
      }
    },
    [dispatch]
  );

  const handleFetchProductError = useCallback((error: any) => {
    console.log("error", error);
  }, []);

  const onFetchNewStoreProductList = useCallback(
    (storeId: number) => {
      getProductList(storeId, false); // Use cache by default
    },
    [getProductList]
  );

  const onRefreshProductList = useCallback(() => {
    if (selectedStoreId) {
      getProductList(selectedStoreId, true); // Force refresh
    }
  }, [selectedStoreId, getProductList]);

  const [isShowSelectOrderType, setIsShowSelectOrderType] = useState(false);

  // Real calculate price implementation
  const getOrderData = useCallback((): PlaceOrderType => {
    return {
      storeId: selectedStoreId,
      orderType: selectedOrderType,
      tableNumber: selectedTable ? String(selectedTable) : undefined,
      selectedProducts: selectedItemsRef.current,
      contactInfo: undefined, // Will be set when user logs in
      address: undefined,
      note: "",
      paymentMethod: undefined,
    };
  }, [selectedStoreId, selectedOrderType, selectedTable]);

  const { calcCartPrice, calcCartPriceDebounce: calculatedPrice } =
    useCalculatePrice({
      getSelectedItems: () => selectedItemsRef.current,
      getOrderData,
    });

  useFocus(calcCartPrice);

  useEffect(() => {
    if (selectedItemsCount) calcCartPrice();
    if (!selectedOrderType) {
      setIsShowSelectOrderType(true);
    }
  }, []);

  // Update product list initialization to only trigger when we have a selected store
  useEffect(() => {
    if (selectedStoreId && selectedStoreRef.current !== selectedStoreId) {
      selectedStoreRef.current = selectedStoreId;
      getProductList(selectedStoreId, false); // Use cache by default
    }
  }, [selectedStoreId, getProductList]);

  const isFirstUse = useAppSelector((state) => state.app.isFirstUse);
  const [showGuide, setShowGuide] = useState(false);

  // Search state
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isFirstUse) return;
    //setShowGuide(true);
    dispatch(setIsFirstUse(false));
  }, []);

  // Filter products with basePrice and use fallback mock data if needed
  const filteredProductList = (productList || []).map((category) => ({
    ...category,
    productList: category.productList.filter((product) => !!product.basePrice),
  }));

  // Use filtered product list or mock data as fallback
  const categories =
    filteredProductList.length > 0
      ? filteredProductList
      : mockProductCategories;

  // Search functionality
  const getFilteredProductsBySearch = useCallback((query: string) => {
    if (!query.trim()) return categories;
    
    return categories.reduce((acc, category) => {
      const filteredProducts = category.productList.filter((product) =>
        (product.name && product.name.toLowerCase().includes(query.toLowerCase())) ||
        (product.description && product.description.toString().toLowerCase().includes(query.toLowerCase()))
      );
      
      if (filteredProducts.length > 0) {
        acc.push({
          ...category,
          productList: filteredProducts,
        });
      }
      
      return acc;
    }, [] as typeof categories);
  }, [categories]);

  const searchResults = getFilteredProductsBySearch(searchQuery);
  const displayCategories = isSearching ? searchResults : categories;

  // Search handlers
  const handleSearchToggle = useCallback(() => {
    setIsSearching(!isSearching);
    if (!isSearching) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery("");
    }
  }, [isSearching]);

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setSearchQuery(value);
    }, 300),
    []
  );

  return (
    <div className="desktop-container min-h-screen bg-gray-50">
      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full max-h-[86vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                  Hướng dẫn bật thông báo
                </h3>
                <button
                  onClick={() => setShowGuide(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Đối với điện thoại Android, để nhận được thông báo khi thanh
                toán đơn hàng thành công, quý khách vui lòng làm theo các bước
                sau:
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                    1
                  </div>
                  <p className="text-sm text-gray-700">
                    Khi popup hiện lên, chọn đăng ký
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                    2
                  </div>
                  <p className="text-sm text-gray-700">Chọn cho phép</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Type Modal */}
      {isShowSelectOrderType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Chọn loại đơn hàng</h3>
            </div>
            <div className="p-6 space-y-3">
              <button
                onClick={() => {
                  dispatch(setSelectedOrderType(OrderType.DineIn));
                  setIsShowSelectOrderType(false);
                }}
                className="w-full p-4 border rounded-lg text-left hover:bg-gray-50"
              >
                <div className="font-medium">Tại quán</div>
                <div className="text-sm text-gray-600">
                  Dùng bữa tại nhà hàng
                </div>
              </button>
              <button
                onClick={() => {
                  dispatch(setSelectedOrderType(OrderType.Pickup));
                  setIsShowSelectOrderType(false);
                }}
                className="w-full p-4 border rounded-lg text-left hover:bg-gray-50"
              >
                <div className="font-medium">Lấy về</div>
                <div className="text-sm text-gray-600">Đến lấy tại quán</div>
              </button>
              <button
                onClick={() => {
                  dispatch(setSelectedOrderType(OrderType.Delivery));
                  setIsShowSelectOrderType(false);
                }}
                className="w-full p-4 border rounded-lg text-left hover:bg-gray-50"
              >
                <div className="font-medium">Giao hàng</div>
                <div className="text-sm text-gray-600">Giao hàng tận nơi</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Required Store Alert */}
      {isVisibleRequiredStoreAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-orange-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Yêu cầu chọn cửa hàng
            </h3>
            <p className="text-gray-600 mb-6">
              Vui lòng chọn cửa hàng trước khi thêm sản phẩm
            </p>
            <button
              onClick={() => setIsVisibleRequiredStoreAlert(false)}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600"
            >
              Đồng ý
            </button>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {isVisibleLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Yêu cầu đăng nhập
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn cần đăng nhập để có thể tiếp tục thực hiện chức năng này
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setIsVisibleLoginModal(false);
                  dispatch(setRedirectLink("/menu"));
                  navigate("/login");
                }}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600"
              >
                Đăng nhập/Đăng ký
              </button>
              <button
                onClick={() => {
                  setIsVisibleLoginModal(false);
                  navigate("/cart");
                }}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50"
              >
                Tiếp tục với khách
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Cart Button (shows when items > 0) */}
      {selectedItemsCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
          <div className="desktop-container">
            {calculatedPrice?.isApplicable && (
              <div className="flex items-center mb-2">
                <svg
                  className="w-5 h-5 text-orange-500 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
                <span className="text-sm">
                  {(() => {
                    const reward = calculatedPrice?.rewardList?.[0];
                    const rewardType =
                      reward && "rewardType" in reward
                        ? (reward as any).rewardType
                        : "";
                    return rewardType?.toLowerCase() === "chiết khấu"
                      ? `Bạn đã được giảm giá ${formatPrice(
                          calculatedPrice?.discount || 0
                        )}`
                      : `Bạn đã nhận được ${rewardType?.toLowerCase()}`;
                  })()}
                </span>
              </div>
            )}
            <button
              onClick={() => {
                if (isLogined || isWeb) navigate("/cart");
                else setIsVisibleLoginModal(true);
              }}
              className="w-full bg-orange-500 text-white py-4 rounded-full font-semibold hover:bg-orange-600 transition-colors flex items-center justify-between px-6"
            >
              <div className="flex items-center">
                <svg
                  className="w-6 h-6 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h10M14 18a2 2 0 01-2 2 2 2 0 01-2-2 2 2 0 012-2 2 2 0 012 2zm-2-2a2 2 0 012 2M19 18a2 2 0 01-2 2 2 2 0 01-2-2 2 2 0 012-2 2 2 0 012 2zm-2-2a2 2 0 012 2"
                  />
                </svg>
                <span>{selectedItemsCount} món</span>
                <div className="w-1 h-1 rounded-full bg-white mx-2"></div>
              </div>
              <span className="font-semibold">{formatPrice(totalPrice)}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white">
        {/* Header */}
        <div className="flex items-center justify-between h-14 px-6 border-b border-gray-200">
          {!isSearching ? (
            <>
              <div>
                <button
                  className="flex items-center"
                  onClick={() => setIsVisibleStoreSelectModal(true)}
                >
                  <div className="flex items-center">
                    {selectedOrderType && OrderOptions[selectedOrderType] && (
                      <div>
                        <span className="text-orange-500 text-xs">
                          {OrderOptions[selectedOrderType].name}
                        </span>
                      </div>
                    )}
                    {selectedStore?.name && (
                      <div className="ml-2">
                        <span className="text-sm font-semibold">
                          {selectedStore.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <svg
                    className="w-4 h-4 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {isWeb && selectedTableName && (
                  <div className="flex items-center mt-1">
                    <span className="text-orange-500 text-xs">Bàn</span>
                    <span className="text-sm font-semibold ml-2">
                      {selectedTableName}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowGuide(true)}
                  className="w-10 h-10 flex items-center justify-center"
                >
                  <div className="border border-gray-800 rounded-full w-6 h-6 flex items-center justify-center">
                    <span className="text-sm font-medium">i</span>
                  </div>
                </button>
                <button
                  onClick={onRefreshProductList}
                  className="w-10 h-10 flex items-center justify-center"
                  disabled={isLoadingProductList}
                >
                  <svg
                    className={`w-5 h-5 ${isLoadingProductList ? 'animate-spin' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>
                <button
                  onClick={handleSearchToggle}
                  className="w-10 h-10 flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-3 flex-1">
                <button
                  onClick={handleSearchToggle}
                  className="w-8 h-8 flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <div className="flex-1 relative">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-orange-500"
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        if (searchInputRef.current) {
                          searchInputRef.current.value = "";
                        }
                      }}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Category Tabs */}
        {!isSearching && (
          <div className="py-2">
            <div className="flex flex-wrap gap-2 px-6">
              <button
                onClick={() => setCurrentCategoryKey({ index: 0 })}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  currentCategoryKey.index === 0
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Tất cả
              </button>
              {categories.map((category, index) => {
                const Icon = getCategoryIcon(category.categoryName);
                return (
                  <button
                    key={category.id}
                    onClick={() => setCurrentCategoryKey({ index: index + 1 })}
                    className={`px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2 ${
                      currentCategoryKey.index === index + 1
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {Icon && <Icon width={16} height={16} />}
                    <span>{category.categoryName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Products List */}
        <div className="px-6 pb-24">
          {/* Search Results Header */}
          {isSearching && searchQuery && (
            <div className="py-4">
              <p className="text-gray-600 text-sm">
                Kết quả tìm kiếm cho "{searchQuery}" ({displayCategories.reduce((acc, cat) => acc + cat.productList.length, 0)} sản phẩm)
              </p>
            </div>
          )}
          
          {isLoadingProductList ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">
                Đang tải danh sách sản phẩm...
              </p>
            </div>
          ) : displayCategories.length > 0 ? (
            displayCategories
              .filter(
                (_, index) =>
                  isSearching || currentCategoryKey.index === 0 ||
                  currentCategoryKey.index === index + 1
              )
              .map((category) => (
                <div key={category.id} className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {category.categoryName}
                  </h2>
                  <div className="space-y-4">
                    {category.productList.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                          <ImageWithFallback
                            src={product.image_256}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div
                          className="flex-1 min-w-0"
                          onClick={() => onPressItem(product)}
                        >
                          <h3 className="text-lg font-semibold text-gray-900 mb-1 cursor-pointer">
                            {product.name}
                          </h3>
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                            {product.description}
                          </p>
                          <div className="text-lg font-bold text-orange-600">
                            {formatPrice(product.basePrice)}
                          </div>
                        </div>
                        <div className="flex items-center">
                          {selectedItemsQuantity[product.id] > 0 ? (
                            <button
                              onClick={() => onRemoveItem(product)}
                              className="w-8 h-8 flex items-center justify-center"
                            >
                              <div className="w-5 h-5 flex items-center justify-center border border-orange-500 rounded-full">
                                <span className="text-orange-500 text-xs font-medium">
                                  {selectedItemsQuantity[product.id]}
                                </span>
                              </div>
                            </button>
                          ) : (
                            <button
                              onClick={() => onAddItem(product)}
                              className="w-8 h-8 flex items-center justify-center text-orange-500"
                            >
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
          ) : isSearching ? (
            searchQuery ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Không có sản phẩm phù hợp
                </h3>
                <p className="text-gray-600 text-center">
                  Chúng tôi không tìm thấy bất kỳ mục nào phù hợp với tìm kiếm của bạn
                </p>
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-gray-600">Nhập từ khóa để tìm kiếm sản phẩm</p>
              </div>
            )
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-600">Chưa có sản phẩm nào</p>
              <p className="text-sm text-gray-500 mt-2">
                Vui lòng chọn cửa hàng để xem danh sách sản phẩm
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Store Select Modal */}
      {isVisibleStoreSelectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[70vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Chọn cửa hàng</h3>
                <button
                  onClick={() => setIsVisibleStoreSelectModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 space-y-3">
              {isLoadingStoreList ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                  <p className="mt-2 text-gray-600">
                    Đang tải danh sách cửa hàng...
                  </p>
                </div>
              ) : storeList.length > 0 ? (
                storeList.map((store) => (
                  <button
                    key={store.id}
                    onClick={() => {
                      onSelectStore(store);
                      setIsVisibleStoreSelectModal(false);
                    }}
                    className={`w-full p-4 border rounded-lg text-left hover:bg-gray-50 ${
                      selectedStoreId === store.id
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200"
                    }`}
                  >
                    <div className="font-medium">{store.name}</div>
                    <div className="text-sm text-gray-600">{store.address}</div>
                    <div
                      className={`text-sm ${
                        store.isOpen ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {store.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600">Không có cửa hàng nào</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Change Quantity Modal */}
      <ChangeQuantityModal
        isVisible={isVisibleChangeQuantityModal}
        product={changeQuantityProduct || null}
        sameSelectedItems={sameSelectedItems}
        onClose={() => setIsVisibleChangeQuantityModal(false)}
        onChangeProductQuantity={onChangeProductQuantity}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        isVisible={isProductDetailVisible}
        product={selectedProductForDetail}
        selectedProduct={editingProduct || undefined}
        isEdit={!!editingProduct}
        productIndex={editingProductIndex}
        onClose={handleCloseProductDetail}
        onAddProduct={handleAddProductFromDetail}
        onEditProduct={handleEditProductFromDetail}
      />
    </div>
  );
}
