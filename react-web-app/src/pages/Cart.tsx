import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../hooks/useStore";
import {
  setSelectedProducts,
  setOrderId,
  setStartTime,
  setUserAddress,
  setOrderResult,
} from "../store/reducers/appReducer";
import { formatPrice } from "../utils/helpers";
import { useCalculatePrice } from "../hooks/useCalculatePrice";
import ProductDetailModal from "../components/ProductDetailModal";
import ImageWithFallback from "../components/ImageWithFallback";
import {
  AddressType,
  OrderType,
  SelectedProductItemType,
  ProductItemType,
  PlaceOrderType,
} from "../types";

// API functions for calculate price
const calcCartTotal = async (orderData: PlaceOrderType) => {
  // Transform the order data to match the expected API format
  const transformedOrderValue = {
    orderType: orderData.orderType,
    storeId: orderData.storeId,
    id: Math.floor(Math.random() * 10000), // Generate a temporary ID
    tableID: orderData.tableNumber
      ? parseInt(orderData.tableNumber)
      : undefined,
    contactInfo: orderData.contactInfo || {},
    note: orderData.note || "",
    products: (orderData.selectedProducts || []).map((product) => ({
      id: product.id,
      quantity: product.quantity || 1,
      note: product.note || "",
      selectedAttributes:
        product.selectedAttributes && Array.isArray(product.selectedAttributes)
          ? product.selectedAttributes.map((attr: any) => ({
              id: attr.id,
              amount: 1, // Default amount
            }))
          : [],
    })),
    orderID: Math.floor(Math.random() * 10000), // Generate a temporary order ID
  };

  const response = await fetch(
    "https://stg-eggyolk.bnw.ventures/promotions/calculate-price",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        params: {
          autoCalculate: false,
          selectedVouchers: [],
          orderValue: transformedOrderValue,
        },
      }),
    }
  );
  return response.json();
};

// Address Selection Modal Component
const AddressModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  addresses: AddressType[];
  selectedAddress: AddressType | null;
  onSelectAddress: (address: AddressType) => void;
}> = ({ isOpen, onClose, addresses, selectedAddress, onSelectAddress }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Chọn địa chỉ giao hàng</h3>
            <button
              onClick={onClose}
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
          {addresses.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Chưa có địa chỉ nào</p>
              <button className="mt-4 bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
                Thêm địa chỉ mới
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  onClick={() => {
                    onSelectAddress(address);
                    onClose();
                  }}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedAddress?.id === address.id
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="font-medium text-gray-900">
                    {address.addressInfo.addressDetail}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {address.addressInfo.districtName},{" "}
                    {address.addressInfo.provinceName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Confirm Order Modal Component
const ConfirmOrderModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  selectedProducts: SelectedProductItemType[];
  totalPrice: number;
}> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  selectedProducts,
  totalPrice,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Xác nhận đơn hàng</h3>
            <button
              onClick={onClose}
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

        {/* Warning Message */}
        <div className="p-4 bg-orange-50 border-b border-gray-200">
          <p className="text-sm text-orange-800 text-center font-medium">
            Vui lòng kiểm tra kỹ đơn hàng trước khi đặt – Đơn đã đặt không thể
            hủy hoặc đổi chỗ ngồi
          </p>
        </div>

        {/* Products List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          <div className="p-4 space-y-4">
            {selectedProducts.map((product, index) => {
              const attributePrice =
                product.selectedAttributes &&
                Array.isArray(product.selectedAttributes)
                  ? product.selectedAttributes.reduce(
                      (sum: number, attr: any) => sum + (attr.price || 0),
                      0
                    )
                  : 0;
              const productPrice = (product.basePrice || 0) + attributePrice;

              return (
                <div
                  key={product.listId || product.id}
                  className="flex items-start space-x-3 py-2 border-b border-gray-100 last:border-b-0"
                >
                  {/* Product Image */}
                  <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                    <ImageWithFallback
                      src={product.image_256}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 mb-1">
                      {product.name}
                    </h4>

                    {/* Attributes */}
                    {product.selectedAttributes &&
                      Array.isArray(product.selectedAttributes) &&
                      product.selectedAttributes.length > 0 && (
                        <div className="text-xs text-gray-600 mb-1">
                          {(product.selectedAttributes as any[]).map(
                            (attr: any, index: number) => (
                              <span key={index}>
                                {attr.name}
                                {index <
                                  (product.selectedAttributes as any[]).length -
                                    1 && ", "}
                              </span>
                            )
                          )}
                        </div>
                      )}

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-orange-600">
                        {formatPrice(productPrice)}
                      </span>
                      <span className="text-sm text-gray-600">
                        x{product.quantity || 1}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Total */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-semibold text-gray-900">
              Tổng cộng:
            </span>
            <span className="text-lg font-bold text-orange-600">
              {formatPrice(totalPrice)}
            </span>
          </div>

          {/* Confirm Button */}
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              "Đồng ý"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Cart Component
const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const {
    selectedProducts,
    selectedStoreId,
    selectedPaymentType,
    selectedOrderType,
    table,
    userAddress,
    addressList,
  } = useAppSelector((state) => state.app);

  // Local state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressType | null>(
    userAddress || (addressList.length > 0 ? addressList[0] : null)
  );

  // Product edit modal state
  const [isProductDetailVisible, setIsProductDetailVisible] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<SelectedProductItemType | null>(null);
  const [editingProductIndex, setEditingProductIndex] = useState(-1);

  // Calculate total price
  const calculateTotalPrice = useCallback(() => {
    return selectedProducts.reduce((total, product) => {
      let productPrice = product.basePrice || 0;

      // Add attribute prices (selectedAttributes should be AttributeOptionType[])
      if (
        product.selectedAttributes &&
        Array.isArray(product.selectedAttributes)
      ) {
        product.selectedAttributes.forEach((attribute: any) => {
          productPrice += attribute.price || 0;
        });
      }

      return total + productPrice * (product.quantity || 1);
    }, 0);
  }, [selectedProducts]);

  const totalPrice = calculateTotalPrice();

  // Update product quantity
  const updateProductQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      // Remove product if quantity is 0
      const updatedProducts = selectedProducts.filter(
        (p) => p.id !== productId
      );
      dispatch(setSelectedProducts(updatedProducts));
    } else {
      const updatedProducts = selectedProducts.map((product) =>
        product.id === productId
          ? { ...product, quantity: newQuantity }
          : product
      );
      dispatch(setSelectedProducts(updatedProducts));
    }
  };

  // Remove product from cart
  const removeProduct = (productId: number) => {
    const updatedProducts = selectedProducts.filter((p) => p.id !== productId);
    dispatch(setSelectedProducts(updatedProducts));
  };

  // Product edit handlers
  const handleEditProduct = useCallback(
    (product: SelectedProductItemType, index: number) => {
      setEditingProduct(product);
      setEditingProductIndex(index);
      setIsProductDetailVisible(true);
    },
    []
  );

  const handleCloseProductDetail = useCallback(() => {
    setIsProductDetailVisible(false);
    setEditingProduct(null);
    setEditingProductIndex(-1);
  }, []);

  const handleEditProductFromDetail = useCallback(
    (updatedProduct: SelectedProductItemType, index: number) => {
      const newSelectedProducts = [...selectedProducts];
      newSelectedProducts[index] = updatedProduct;
      dispatch(setSelectedProducts(newSelectedProducts));
    },
    [selectedProducts, dispatch]
  );

  // Get selected store info
  const storeList = useAppSelector((state) => state.app.storeList);
  const selectedStore = storeList.find((store) => store.id === selectedStoreId);

  // Get order data following original RN logic
  const getOrderData = useCallback((): PlaceOrderType => {
    return {
      storeId: selectedStoreId,
      orderType: selectedOrderType,
      tableNumber: table ? String(table) : undefined,
      selectedProducts: selectedProducts,
      contactInfo:
        selectedOrderType !== OrderType.Delivery
          ? {
              name: "Guest User", // You can add user form later
              phone: "0000000000",
            }
          : undefined,
      address:
        selectedOrderType === OrderType.Delivery
          ? selectedAddress || undefined
          : undefined,
      note: "",
      //paymentMethod: selectedPaymentType?.code,
    };
  }, [
    selectedStoreId,
    selectedOrderType,
    table,
    selectedProducts,
    selectedAddress,
    selectedPaymentType,
  ]);

  // Handle create order - following original RN logic with calculate-price first
  const handleCreateOrder = async () => {
    try {
      setIsCreatingOrder(true);

      const orderData = getOrderData();

      // First call calculate-price API like in original
      const calcResponse = await calcCartTotal(orderData);

      if (calcResponse?.result?.status === "SUCCESS") {
        // Set start time for QR expiration tracking
        dispatch(setStartTime(Date.now()));

        if (selectedOrderType === OrderType.Delivery && selectedAddress) {
          dispatch(setUserAddress(selectedAddress));
        }

        const navigationState = {
          orderId: Math.floor(Math.random() * 1000000), // Generate a temporary order ID
          store: selectedStore?.name,
          total: calcResponse.result.data.totalPrice,
          calculatedPrice: calcResponse.result.data,
          ...orderData,
        };

        // Navigate to order payment page with calculated price data
        navigate("/order-payment", {
          state: navigationState,
        });

        // Clear cart after navigation
        setTimeout(() => {
          dispatch(setSelectedProducts([]));
        }, 100);
      } else {
        throw new Error(
          calcResponse?.result?.message || "Failed to calculate price"
        );
      }
    } catch (error) {
      console.error("Error calculating price:", error);
      alert("Có lỗi xảy ra khi tính toán giá. Vui lòng thử lại.");
    } finally {
      setIsCreatingOrder(false);
      setIsConfirmModalOpen(false);
    }
  };

  // Navigation handlers
  const goBack = () => {
    navigate(-1);
  };

  const continueOrdering = () => {
    navigate("/menu");
  };

  // Check if cart is empty
  if (selectedProducts.length === 0) {
    return (
      <div className="desktop-container py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-12 h-12 text-gray-400"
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
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Giỏ hàng trống
            </h2>
            <p className="text-gray-600 mb-8">
              Bạn chưa có món nào trong giỏ hàng
            </p>
            <button
              onClick={continueOrdering}
              className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Đặt món ngay
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="desktop-container py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={goBack}
            className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            Giỏ hàng ({selectedProducts.length} món)
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Món đã chọn
                </h2>
              </div>

              <div className="divide-y divide-gray-200">
                {selectedProducts.map((product, index) => {
                  const attributePrice =
                    product.selectedAttributes &&
                    Array.isArray(product.selectedAttributes)
                      ? product.selectedAttributes.reduce(
                          (sum: number, attr: any) => sum + (attr.price || 0),
                          0
                        )
                      : 0;
                  const productPrice =
                    (product.basePrice || 0) + attributePrice;

                  return (
                    <div key={product.listId || product.id} className="p-6">
                      <div className="flex items-start space-x-4">
                        {/* Product Image */}
                        <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                          <ImageWithFallback
                            src={product.image_256}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-medium text-gray-900 mb-1">
                            {product.name}
                          </h3>

                          {/* Attributes */}
                          {product.selectedAttributes &&
                            Array.isArray(product.selectedAttributes) &&
                            product.selectedAttributes.length > 0 && (
                              <div className="text-sm text-gray-600 mb-2">
                                {(product.selectedAttributes as any[]).map(
                                  (attr: any, index: number) => (
                                    <span key={index}>
                                      {attr.name}
                                      {index <
                                        (product.selectedAttributes as any[])
                                          .length -
                                          1 && ", "}
                                    </span>
                                  )
                                )}
                              </div>
                            )}

                          {/* Note */}
                          {product.note && (
                            <div className="text-sm text-gray-600 mb-2">
                              Ghi chú: {product.note}
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-lg font-semibold text-orange-600">
                                {formatPrice(productPrice)}
                              </span>
                              {/* Edit button */}
                              {product.attributes &&
                                product.attributes.length > 0 && (
                                  <button
                                    onClick={() =>
                                      handleEditProduct(product, index)
                                    }
                                    className="text-orange-500 text-sm font-medium hover:text-orange-600 mt-1 text-left"
                                  >
                                    Chỉnh sửa
                                  </button>
                                )}
                            </div>

                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-3">
                              <button
                                onClick={() =>
                                  updateProductQuantity(
                                    product.id,
                                    (product.quantity || 1) - 1
                                  )
                                }
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M20 12H4"
                                  />
                                </svg>
                              </button>

                              <span className="text-lg font-medium w-8 text-center">
                                {product.quantity || 1}
                              </span>

                              <button
                                onClick={() =>
                                  updateProductQuantity(
                                    product.id,
                                    (product.quantity || 1) + 1
                                  )
                                }
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                  />
                                </svg>
                              </button>

                              <button
                                onClick={() => removeProduct(product.id)}
                                className="ml-4 text-red-500 hover:text-red-700"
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
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={continueOrdering}
              className="mt-4 w-full lg:w-auto bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors"
            >
              + Thêm món
            </button>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-8">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Thông tin đơn hàng
                </h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Order Type */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Loại đơn hàng
                  </label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-900">
                      {selectedOrderType === OrderType.Delivery
                        ? "Giao hàng"
                        : selectedOrderType === OrderType.Pickup
                        ? "Lấy về"
                        : "Tại quán"}
                    </span>
                  </div>
                </div>

                {/* Table (for dine-in) */}
                {selectedOrderType === OrderType.DineIn && table && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Bàn số
                    </label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-900">{table}</span>
                    </div>
                  </div>
                )}

                {/* Address (for delivery) */}
                {selectedOrderType === OrderType.Delivery && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Địa chỉ giao hàng
                    </label>
                    <div
                      onClick={() => setIsAddressModalOpen(true)}
                      className="mt-1 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      {selectedAddress ? (
                        <div>
                          <div className="text-gray-900">
                            {selectedAddress.addressInfo.addressDetail}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {selectedAddress.addressInfo.districtName},{" "}
                            {selectedAddress.addressInfo.provinceName}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-500">
                          Chọn địa chỉ giao hàng
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Payment Method */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Phương thức thanh toán
                  </label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-900">
                      {selectedPaymentType?.name || "Chưa chọn"}
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">
                      Tổng cộng
                    </span>
                    <span className="text-xl font-bold text-orange-600">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Order Button */}
                <button
                  onClick={() => setIsConfirmModalOpen(true)}
                  disabled={
                    selectedProducts.length === 0
                  }
                  className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Đặt hàng
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Address Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        addresses={addressList}
        selectedAddress={selectedAddress}
        onSelectAddress={setSelectedAddress}
      />

      {/* Confirm Order Modal */}
      <ConfirmOrderModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleCreateOrder}
        isLoading={isCreatingOrder}
        selectedProducts={selectedProducts}
        totalPrice={totalPrice}
      />

      {/* Product Detail Modal for editing */}
      <ProductDetailModal
        isVisible={isProductDetailVisible}
        product={editingProduct as ProductItemType}
        selectedProduct={editingProduct || undefined}
        isEdit={true}
        productIndex={editingProductIndex}
        onClose={handleCloseProductDetail}
        onAddProduct={() => {}} // Not used in edit mode
        onEditProduct={handleEditProductFromDetail}
      />
    </div>
  );
};

export default CartPage;
