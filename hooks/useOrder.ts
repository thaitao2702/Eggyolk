import { useStore } from "react-redux";
import { useAlert } from "./useAlert";
import { useAppDispatch, useAppSelector } from "./useStore";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertType, OrderSubmitProductType, OrderType, PlaceOrderType, ProductItemType, SelectedAttributes, SelectedProductItemType, SelectedProductsQuantityType, StoreType } from "@/interface";
import { RootState } from "@/store";

import {
  setSelectedStore,
  setRedirectLink,
  setProductList,
  setSelectedProducts as setSelectedProductsAction,
  setSelectedPromotion,
} from "@/store/reducers/appReducer";
import { useFocusEffect } from "expo-router";
import { setSelectedProducts } from "@/store/reducers/appReducer";
import { debounce, handleApiCall } from "@/utils";
import { fetchProduct } from "@/api";
import { useShowLoading } from "./useShowLoading";
import { ApiCalculatePriceResponse, CalculatePriceResponseData } from "@/features/Cart/type";
import { calcCartTotal } from "@/features/Cart/api";
import ErrorMessage from "@/constants/ErrorMessage";
import { useFocus } from "./useFocus";

type UseOrderPropsType = {
  onSelectedItemsChange?: (selectedItems: SelectedProductItemType[]) => void;
}

const useOrder = ({onSelectedItemsChange}:UseOrderPropsType) => {
  const { showAlert } = useAlert();
  const {showLoading} = useShowLoading();

  const store = useStore();
  const dispatch = useAppDispatch();

  const isLogined = useAppSelector((state) => state.app.isLogined);
  const userData = useAppSelector((state) => state.app.userData);

  const storeList = useAppSelector((state) => state.app.storeList);

  const homeProductList = useAppSelector((state) => state.app.homeProductList);

  const selectedStore = useAppSelector((state) => state.app.selectedStore);
  const selectedStoreRef = useRef<StoreType | undefined>(
    (store.getState() as RootState).app.selectedStore
  );



  const selectedItemsRef = useRef<SelectedProductItemType[]>(
    (store.getState() as RootState).app.selectedProducts
  );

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

  const selectedItemsQuantityRef = useRef<SelectedProductsQuantityType>(
    getSelectedItemsQuantity(
      (store.getState() as RootState).app.selectedProducts
    )
  );
  const [selectedItemsQuantity, setSelectedItemsQuantity] =
    useState<SelectedProductsQuantityType>(() =>
      getSelectedItemsQuantity(
        (store.getState() as RootState).app.selectedProducts
      )
    );
  const [selectedItem, setSelectedItem] = useState<ProductItemType>();

  const [refreshImgQueryParam, setRefreshImgQueryParam] = useState(Date.now());
  const focusEffectCb = useCallback(() => {
    const selectedProducts = (store.getState() as RootState).app
      .selectedProducts;
    selectedItemsRef.current = selectedProducts;
    updateSelectedItemsQuantity(selectedProducts);

    setRefreshImgQueryParam(Date.now());
  }, []);

  useFocusEffect(focusEffectCb);

  const onAddProduct = useCallback(
    ({
      product,
      quantity,
    }: {
      product: SelectedProductItemType;
      quantity: number;
    }) => {
      if (!product.listId) return;
      if (!selectedStore) {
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

      dispatch(setSelectedProducts(newSelectedItems));
      selectedItemsRef.current = newSelectedItems;
      updateSelectedItemsQuantity(newSelectedItems);

      //calcCartPriceDebounce();
      onSelectedItemsChange && onSelectedItemsChange(newSelectedItems);

      setIsVisible(false);
    },
    [selectedStore]
  );

  const updateSelectedItemsQuantity = (
    selectedItems: SelectedProductItemType[]
  ) => {
    const _selectedItemsQuantity = getSelectedItemsQuantity(selectedItems);
    setSelectedItemsQuantity(_selectedItemsQuantity);
    selectedItemsQuantityRef.current = _selectedItemsQuantity;
  };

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

  const [isVisible, setIsVisible] = useState(false);
  const onModalClose = () => setIsVisible(false);

  const onAddItem = useCallback(
    (product: SelectedProductItemType) => {
      const hasOptions = product.attributes && product.attributes.length > 0;
      if (hasOptions) {
        setIsVisible(true);
        setSelectedItem(product);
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

  const isVisibleChangeQuantityModalRef = useRef(false);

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

  const [sameSelectedItems, setSameSelectedItems] = useState<
    { data: SelectedProductItemType; index: number }[]
  >([]);

  useEffect(() => {
    if (isVisibleChangeQuantityModal && changeQuantityProduct) {
      const _sameSelectedItems = getSameSelectedItems(changeQuantityProduct);
      setSameSelectedItems(_sameSelectedItems);
    }
  }, [isVisibleChangeQuantityModal, changeQuantityProduct]);

  const onChangeProductQuantity = useCallback(
    (productIndex: number, newQuantity: number) => {
      // const newSelectedProducts = [...selectedItems];
      // const selectedProduct = newSelectedProducts[productIndex];

      // if (newQuantity === 0) newSelectedProducts.splice(productIndex, 1);
      // else
      //   newSelectedProducts[productIndex] = {
      //     ...selectedProduct,
      //     quantity: newQuantity,
      //   };
      // dispatch(setSelectedProducts(newSelectedProducts));
      // setSelectedItems(newSelectedProducts);

      // setSelectedItems((prevSelectedItems) => {
      //   const newSelectedProducts = [...prevSelectedItems];
      //   const selectedProduct = newSelectedProducts[productIndex];

      //   if (newQuantity === 0) newSelectedProducts.splice(productIndex, 1);
      //   else
      //     newSelectedProducts[productIndex] = {
      //       ...selectedProduct,
      //       quantity: newQuantity,
      //     };
      //   dispatch(setSelectedProducts(newSelectedProducts));
      //   return newSelectedProducts;
      // });
      const newSelectedProducts = [...selectedItemsRef.current];
      const selectedProduct = newSelectedProducts[productIndex];

      if (newQuantity === 0) newSelectedProducts.splice(productIndex, 1);
      else
        newSelectedProducts[productIndex] = {
          ...selectedProduct,
          quantity: newQuantity,
        };
      dispatch(setSelectedProducts(newSelectedProducts));
      selectedItemsRef.current = newSelectedProducts;
      updateSelectedItemsQuantity(newSelectedProducts);
      onSelectedItemsChange && onSelectedItemsChange(newSelectedProducts);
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

  const onRemoveItem = useCallback((product: SelectedProductItemType) => {
    const hasOptions = product.attributes && product.attributes.length > 0;
    if (!hasOptions) {
      const itemIndex = selectedItemsRef.current.findIndex(
        (item) => item.id === product.id
      );
      onChangeProductQuantity(
        itemIndex,
        selectedItemsQuantityRef.current[product.id] - 1
      );
      return;
    }

    const _sameSelectedItems = getSameSelectedItems(product);
    setSameSelectedItems(_sameSelectedItems);
    setIsVisibleChangeQuantityModal(true);
    isVisibleChangeQuantityModalRef.current = true;
    setChangeQuantityProduct(product);
  }, []);




  const onEditProduct = useCallback(
    (product: SelectedProductItemType, productIndex: number) => {
      const newSelectedProducts = [...selectedItemsRef.current];
      if (!product.listId) return;
      const sameProductIndex = newSelectedProducts.findIndex(
        (selectedProduct) => selectedProduct.listId === product.listId
      );
      if (sameProductIndex > -1) {
        if (sameProductIndex !== productIndex) {
          newSelectedProducts[productIndex] = {
            ...product,
            quantity:
              (product.quantity || 0) +
              (newSelectedProducts?.[sameProductIndex]?.quantity || 0),
          };
          newSelectedProducts.splice(sameProductIndex, 1);
        } else {
          newSelectedProducts[productIndex] = { ...product };
        }
      } else {
        newSelectedProducts[productIndex] = { ...product };
      }
      //setIsVisibleEditProductModal(false);
      dispatch(setSelectedProductsAction(newSelectedProducts));
      updateSelectedItemsQuantity(newSelectedProducts);
      selectedItemsRef.current = newSelectedProducts;
      onSelectedItemsChange && onSelectedItemsChange(newSelectedProducts);
    },
    []
  );

  const [refreshing, setRefreshing] = useState(false);

  const handleFetchProductSuccess = useCallback((response: any) => {
    if (response?.result?.status === "SUCCESS") {
      dispatch(setProductList(response.result?.data));
    } else if (response?.result?.status === "ERROR" || response?.error) {
      console.log("error", response);
    }
  }, []);

  const handleFetchProductError = useCallback((error: any) => {
    console.log("error", error);
  }, []);

  const onFetchNewStoreProductList = useCallback(
    (storeId: number) =>
      handleApiCall({
        fn: () => fetchProduct(storeId),
        setStateFn: showLoading,
        onSuccess: handleFetchProductSuccess,
        onError: handleFetchProductError,
      }),
    []
  );

  const onRefreshProductList = useCallback(
    () =>
      handleApiCall({
        fn: () => fetchProduct(selectedStore?.id),
        setStateFn: setRefreshing,
        onSuccess: handleFetchProductSuccess,
        onError: handleFetchProductError,
      }),
    [selectedStore?.id]
  );

  const getOrderProducts: (
    products: SelectedProductItemType[]
  ) => OrderSubmitProductType[] = (products) => {
    return products.map((product) => ({
      id: product.id,
      quantity: product.quantity || 1,
      note: product.note || "",
      selectedAttributes: Object.values(
        product.selectedAttributes || {}
      ).reduce((prev, currAttributeType) => {
        return [
          ...prev,
          ...Object.values(currAttributeType).reduce(
            (prevSelectedAttribute, currAttributeOption) => {
              return [
                ...prevSelectedAttribute,
                {
                  id: currAttributeOption.id,
                  type: currAttributeOption.variantType,
                },
              ];
            },
            [] as SelectedAttributes[]
          ),
        ];
      }, [] as SelectedAttributes[]),
    }));
  };
  const getOrderData: () => PlaceOrderType = () => {
    const {
      selectedPaymentType,
      selectedStore,
      userData,
      guestAddressList,
      selectedOrderType,
    } = (store.getState() as RootState).app;
    const addressList = isLogined
      ? userData?.addressList || []
      : guestAddressList || [];
    const selectedAddress =
      addressList.find((address) => address.isDefault) || addressList[0];
    return {
      orderType: selectedOrderType as OrderType,
      paymentType: selectedPaymentType,
      storeId: selectedStore?.id,
      contactInfo: {
        ...(selectedAddress && selectedOrderType === OrderType.Delivery
          ? isLogined
            ? {
                addressId: selectedAddress.id,
              }
            : {
                name: "",
                phone: "",
                address: {
                  city: selectedAddress?.addressInfo?.provinceName || "",
                  street2: selectedAddress?.addressInfo?.districtName || "",
                  street: selectedAddress?.addressInfo?.addressDetail || "",
                },
              }
          : {
              name: "",
              phone: "",
            }),
      },
      note: "",
      products: getOrderProducts(selectedItemsRef.current),
    };
  };

  return {
    onChangeSameProductQuantity,
    setIsVisibleChangeQuantityModal,
    setChangeQuantityProduct,
    onEditProduct,
    onAddProduct,
    selectedItemsCount,
    selectedItemsQuantity,
    onAddItem,
    onRemoveItem,


  }

};
