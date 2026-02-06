import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useStore } from 'react-redux';
import { RootState } from '../store';
import { useAppSelector } from '../hooks/useStore';
import {
  setHomeProductList,
  setIsFirstUse,
  setOrderId,
  setPaymentMethods,
  setProductList,
  setSelectedPaymentType,
  setSelectedProducts,
  setSelectedStoreId,
  setStartTime,
  setStoreList,
  setTable,
} from '../store/reducers/appReducer';
import { PaymentMethodsType, PaymentType, ProductListType, StoreType } from '../types';

// Mock API functions (replace with your actual API calls)
const fetchStoreList = async () => {
  // Mock data - replace with actual API call
  return {
    result: {
      status: "SUCCESS",
      data: [
        {
          id: 1,
          name: "Store Downtown",
          address: "123 Main St",
          isOpen: true,
        },
        {
          id: 2,
          name: "Store Uptown",
          address: "456 Oak Ave",
          isOpen: true,
        }
      ]
    }
  };
};

const fetchPaymentMethods = async (storeId: number) => {
  // Mock data - replace with actual API call
  return {
    result: {
      status: "SUCCESS",
      data: [
        { id: 1, name: "Tiền mặt", code: PaymentType.Cash },
        { id: 2, name: "Thẻ", code: PaymentType.Card },
        { id: 3, name: "Online", code: PaymentType.Online },
      ]
    }
  };
};

const fetchProduct = async (storeId: number) => {
  // Mock data - replace with actual API call
  return {
    result: {
      status: "SUCCESS",
      data: [
        {
          id: 1,
          name: "Món chính",
          productList: [
            {
              id: 1,
              name: "Bánh mì thịt nướng",
              description: "Bánh mì thơm ngon với thịt nướng",
              image_256: "/api/placeholder/256/256",
              image_1024: "/api/placeholder/1024/1024",
              attributes: [],
              basePrice: 25000,
            },
            {
              id: 2,
              name: "Phở bò tái",
              description: "Phở bò tái truyền thống",
              image_256: "/api/placeholder/256/256",
              image_1024: "/api/placeholder/1024/1024",
              attributes: [],
              basePrice: 55000,
            }
          ]
        },
        {
          id: 2,
          name: "Đồ uống",
          productList: [
            {
              id: 3,
              name: "Cà phê đen",
              description: "Cà phê đen truyền thống",
              image_256: "/api/placeholder/256/256",
              image_1024: "/api/placeholder/1024/1024",
              attributes: [],
              basePrice: 15000,
            }
          ]
        }
      ]
    }
  };
};

// Onboarding Component (web version)
const Onboarding: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
    {
      title: "Chào mừng đến với EggYolk",
      description: "Ứng dụng đặt món ăn yêu thích của bạn",
      image: "/api/placeholder/400/300"
    },
    {
      title: "Đặt món dễ dàng",
      description: "Chọn món, thanh toán và nhận hàng nhanh chóng",
      image: "/api/placeholder/400/300"
    },
    {
      title: "Khuyến mãi hấp dẫn",
      description: "Nhiều ưu đãi dành riêng cho thành viên",
      image: "/api/placeholder/400/300"
    }
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
      <div className="max-w-md mx-auto text-center">
        <img 
          src={steps[currentStep].image} 
          alt="Onboarding" 
          className="w-80 h-60 object-cover rounded-lg mb-8"
        />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {steps[currentStep].title}
        </h2>
        <p className="text-gray-600 mb-8">
          {steps[currentStep].description}
        </p>
        
        {/* Step indicators */}
        <div className="flex justify-center space-x-2 mb-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index === currentStep ? 'bg-orange-500' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between">
          {currentStep > 0 ? (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Quay lại
            </button>
          ) : <div />}
          
          <button
            onClick={() => {
              if (currentStep === steps.length - 1) {
                onDone();
              } else {
                setCurrentStep(currentStep + 1);
              }
            }}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            {currentStep === steps.length - 1 ? 'Bắt đầu' : 'Tiếp tục'}
          </button>
        </div>
      </div>
    </div>
  );
};

// SplashScreen Component (web version)
const SplashScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-white text-2xl font-bold">EY</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">EggYolk</h1>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
      </div>
    </div>
  );
};

// Process payment methods utility
const processPaymentMethods = (data: PaymentMethodsType[]) => {
  const AvailablePaymentMethods = Object.values(PaymentType) as string[];
  return data.filter(
    (paymentMethod) =>
      AvailablePaymentMethods.indexOf(paymentMethod.code) > -1
  );
};

// Process product list utility (matching your RN code)
const processProductList = (data: any[]): ProductListType => {
  return data || [];
};

// Main App Component (Home/Index page)
const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const store = useStore();
  
  const [isFirstUse] = useState(
    () => (store.getState() as RootState).app.isFirstUse
  );
  
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingDone, setIsOnboardingDone] = useState(
    isFirstUse ? false : true
  );

  // Loading states
  const [isLoadingStoreList, setIsLoadingStoreList] = useState(false);
  const [isLoadingProductList, setIsLoadingProductList] = useState(false);
  const [isLoadingPaymentMethod, setIsLoadingPaymentMethod] = useState(false);

  // API calls (converted from useMutation to async/await for web)
  const getStoreList = async () => {
    setIsLoadingStoreList(true);
    try {
      const response = await fetchStoreList();
      if (response?.result?.status === "SUCCESS") {
        const selectedStoreId = (store.getState() as RootState).app?.selectedStoreId;
        const storeList = response.result?.data || [];
        const defaultOpenStore = (storeList as StoreType[]).find(
          (store) => store.isOpen
        );
        const defaultStore = (storeList as StoreType[]).find(
          (store) => store.id === selectedStoreId
        );
        const selectedStore = defaultStore ?? defaultOpenStore;
        
        dispatch(setStoreList(storeList));
        if (selectedStore) {
          dispatch(setSelectedStoreId(selectedStore.id));
          await getPaymentMethods(selectedStore.id);
          await getProductList(selectedStore.id);
        }
      }
    } catch (error) {
      console.error("Error fetching store list:", error);
    } finally {
      setIsLoadingStoreList(false);
    }
  };

  const getPaymentMethods = async (storeId: number) => {
    setIsLoadingPaymentMethod(true);
    try {
      const response = await fetchPaymentMethods(storeId);
      if (response?.result?.status === "SUCCESS") {
        const availablePaymentMethods = processPaymentMethods(
          response?.result?.data || []
        );
        dispatch(setPaymentMethods(availablePaymentMethods));
        if (availablePaymentMethods?.[0]) {
          dispatch(setSelectedPaymentType(availablePaymentMethods[0]));
        }
      }
    } catch (error) {
      console.error("Error fetching payment methods:", error);
    } finally {
      setIsLoadingPaymentMethod(false);
    }
  };

  const getProductList = async (storeId: number) => {
    setIsLoadingProductList(true);
    try {
      const response = await fetchProduct(storeId);
      if (response?.result?.status === "SUCCESS") {
        dispatch(setProductList(processProductList(response.result?.data)));
      }
    } catch (error) {
      console.error("Error fetching product list:", error);
    } finally {
      setIsLoadingProductList(false);
    }
  };

  // Initialize app
  useEffect(() => {
    getStoreList();
    setIsLoading(false);
  }, []);

  // Navigation logic (matching your RN code)
  useEffect(() => {
    if (
      !isFirstUse &&
      !isLoading &&
      !isLoadingProductList &&
      !isLoadingStoreList &&
      !isLoadingPaymentMethod
    ) {
      // Navigate to order page for web
      navigate('/menu');
    }
  }, [isLoadingProductList, isLoadingStoreList, isLoadingPaymentMethod, navigate]);

  useEffect(() => {
    if (
      isFirstUse &&
      isOnboardingDone &&
      !isLoadingProductList &&
      !isLoadingStoreList &&
      !isLoadingPaymentMethod
    ) {
      setTimeout(() => {
        if (isFirstUse) dispatch(setIsFirstUse(false));
        navigate('/menu');
      }, 300);
    }
  }, [
    isOnboardingDone,
    isLoadingProductList,
    isLoadingStoreList,
    isFirstUse,
    navigate,
    dispatch
  ]);

  // Render logic (matching your RN code)
  if (isFirstUse) {
    if (isOnboardingDone) {
      return <SplashScreen />;
    } else {
      return (
        <Onboarding
          onDone={() => {
            setIsOnboardingDone(true);
          }}
        />
      );
    }
  } else {
    return <SplashScreen />;
  }
};

export default HomePage;
