import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useStore';
import { useDispatch, useStore } from 'react-redux';
import { RootState } from '../store';
import { setSelectedProducts, setSelectedProducts as setSelectedProductsAction } from '../store/reducers/appReducer';
import { formatPrice, debounce } from '../utils/helpers';
import ImageWithFallback from '../components/ImageWithFallback';
import { 
  ProductItemType, 
  SelectedProductItemType, 
  SelectedProductsQuantityType 
} from '../types';

// SearchInput Component (web version)
interface SearchInputProps {
  inputRef?: React.RefObject<HTMLInputElement>;
  onChange?: (query: string) => void;
  onClear?: () => void;
  showClearIcon?: boolean;
  placeholder?: string;
  styles?: {
    container?: React.CSSProperties;
  };
}

const SearchInput: React.FC<SearchInputProps> = ({
  inputRef,
  onChange,
  onClear,
  showClearIcon = false,
  placeholder = "Tìm kiếm...",
  styles,
}) => {
  const [query, setQuery] = useState('');

  return (
    <div 
      className="flex flex-row items-center justify-center w-full h-12 px-4 bg-gray-50 border border-gray-200 rounded-xl shadow-sm"
      style={styles?.container}
    >
      <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        ref={inputRef}
        className="text-base text-gray-700 flex-1 bg-transparent outline-none placeholder-gray-400"
        value={query}
        placeholder={placeholder}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange && onChange(e.target.value);
        }}
      />
      {showClearIcon && query && (
        <button
          onClick={() => {
            setQuery("");
            onChange && onChange("");
            onClear && onClear();
          }}
          className="ml-2 p-1"
        >
          <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </button>
      )}
    </div>
  );
};

// SearchListItem Component (web version)
interface SearchListItemProps {
  item: ProductItemType;
  selectedItemsQuantity: number;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onPress?: (item: ProductItemType) => void;
}

const SearchListItem: React.FC<SearchListItemProps> = ({
  item,
  selectedItemsQuantity,
  onAddItem,
  onRemoveItem,
  onPress,
}) => {
  return (
    <div 
      className="w-full flex flex-row justify-between items-center cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
      onClick={() => onPress && onPress(item)}
    >
      <div className="flex flex-row flex-1">
        <div className="border border-gray-100 rounded-3xl">
          <ImageWithFallback
            src={item.image_256}
            alt={item.name}
            className="rounded-2xl w-24 h-24 object-cover"
          />
        </div>

        <div className="flex flex-row justify-between items-center flex-1">
          <div className="flex-1 ml-4">
            <h3 className="font-medium text-gray-900 mb-1">{item.name}</h3>
            <div className="flex flex-row justify-between items-center w-full">
              <span className="text-gray-500 text-xs">
                {formatPrice(item.basePrice)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-row justify-between items-center h-5">
        {selectedItemsQuantity ? (
          <button
            className="w-8 h-8 flex justify-center items-center"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveItem(item);
            }}
          >
            <div className="w-5 h-5 flex items-center justify-center border border-orange-500 rounded-full">
              <span className="text-orange-500 text-xs">
                {selectedItemsQuantity}
              </span>
            </div>
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPress && onPress(item);
            }}
            className="w-8 h-8 flex justify-center items-center"
          >
            <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

// SearchProductList Component (web version)
interface SearchProductListProps {
  productList: ProductItemType[];
  selectedItems: SelectedProductsQuantityType;
  onAddItem: (item: any) => void;
  onRemoveItem: (item: any) => void;
  onPressItem?: (item: ProductItemType) => void;
}

const SearchProductList: React.FC<SearchProductListProps> = ({
  productList,
  selectedItems,
  onAddItem,
  onRemoveItem,
  onPressItem,
}) => {
  return (
    <div className="flex-1">
      <div className="flex flex-col space-y-3">
        {productList.map((product) => (
          <SearchListItem
            key={product.id}
            item={product}
            selectedItemsQuantity={selectedItems[product.id] || 0}
            onAddItem={onAddItem}
            onRemoveItem={onRemoveItem}
            onPress={onPressItem}
          />
        ))}
      </div>
    </div>
  );
};

// BackButton Component (web version)
const BackButton: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  return (
    <button 
      onClick={onPress}
      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
    >
      <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    </button>
  );
};

// Cart Component (web version)
const Cart: React.FC = () => (
  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 2.5M7 13l2.5 2.5" />
  </svg>
);

// Main Search Component
const ProductSearchScreen: React.FC = () => {
  const navigate = useNavigate();
  const store = useStore();
  const dispatch = useDispatch();

  const productList = useAppSelector((state) => state.app.productList);
  const isLogined = useAppSelector((state) => state.app.isAuthenticated);
  
  const selectedItemsRef = useRef<SelectedProductItemType[]>(
    (store.getState() as RootState).app.selectedProducts || []
  );

  const selectedStore = useAppSelector((state) => state.app.selectedStoreId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchValue, setSearchValue] = useState("");

  const onChangeSearchValue = useCallback(
    debounce((newValue: string) => {
      setSearchValue(newValue);
    }, 300),
    []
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
      (store.getState() as RootState).app.selectedProducts || []
    )
  );

  const [selectedItemsQuantity, setSelectedItemsQuantity] =
    useState<SelectedProductsQuantityType>(() =>
      getSelectedItemsQuantity(
        (store.getState() as RootState).app.selectedProducts || []
      )
    );

  const updateSelectedItemsQuantity = (
    selectedItems: SelectedProductItemType[]
  ) => {
    const _selectedItemsQuantity = getSelectedItemsQuantity(selectedItems);
    setSelectedItemsQuantity(_selectedItemsQuantity);
    selectedItemsQuantityRef.current = _selectedItemsQuantity;
  };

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
    },
    [selectedStore, dispatch]
  );

  const onAddItem = useCallback(
    (product: SelectedProductItemType) => {
      const hasOptions = product.attributes && product.attributes.length > 0;
      if (hasOptions) {
        // Navigate to product detail for products with options
        navigate(`/product/${product.id}`);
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
    [onAddProduct, navigate]
  );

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
      dispatch(setSelectedProducts(newSelectedProducts));
      selectedItemsRef.current = newSelectedProducts;
      updateSelectedItemsQuantity(newSelectedProducts);
    },
    [dispatch]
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
    // For products with options, navigate to product detail
    navigate(`/product/${product.id}`);
  }, [onChangeProductQuantity, navigate]);

  const getFilteredProductList = (query: string) => {
    // Mock product list for demo - replace with your actual productList
    const mockProducts: ProductItemType[] = [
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
      },
      {
        id: 3,
        name: "Cơm tấm sườn nướng",
        description: "Cơm tấm với sườn nướng thơm lừng",
        image_256: "/api/placeholder/256/256",
        image_1024: "/api/placeholder/1024/1024",
        attributes: [],
        basePrice: 45000,
      }
    ];

    return mockProducts.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  const filteredProductList = searchValue
    ? getFilteredProductList(searchValue)
    : [];

  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
  }, []);

  const selectedItemsCount = selectedItemsRef.current.reduce((acc, item) => {
    return acc + (item.quantity || 0);
  }, 0);

  const totalPrice = selectedItemsRef.current.reduce((acc, item) => {
    return acc + (item.quantity || 0) * (item.totalPrice || 0);
  }, 0);

  const onPressItem = useCallback((item: ProductItemType) => {
    navigate(`/product/${item.id}`);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed Cart Button */}
      {selectedItemsCount > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 px-6">
          <button
            className="bg-orange-500 px-4 py-3 flex flex-row items-center rounded-full shadow-lg hover:bg-orange-600 transition-colors"
            onClick={() => {
              if (isLogined) navigate('/cart');
              else {
                // Handle login modal
                navigate('/auth/login');
              }
            }}
          >
            <Cart />
            <span className="text-white ml-2">{selectedItemsCount} món</span>
            <div className="w-1 h-1 rounded-full bg-white mx-2"></div>
            <span className="text-white font-semibold">
              {formatPrice(totalPrice)}
            </span>
          </button>
        </div>
      )}

      {/* Header with Search */}
      <div className="desktop-container">
        <div className="flex flex-row items-center w-full px-6 py-4">
          <BackButton
            onPress={() => {
              setSearchValue("");
              setTimeout(() => navigate(-1), 500);
            }}
          />
          <SearchInput
            styles={{ container: { height: 52, flex: 1, marginLeft: 16 } }}
            onClear={() => {}}
            inputRef={inputRef}
            onChange={onChangeSearchValue}
            showClearIcon={true}
            placeholder="Tìm kiếm món ăn, nhà hàng..."
          />
        </div>

        {/* Content */}
        <div className="px-6 flex-1 pb-4 min-h-screen">
          {filteredProductList.length > 0 ? (
            <>
              <h2 className="text-gray-900 py-2 font-semibold">Kết quả</h2>
              <SearchProductList
                productList={filteredProductList}
                selectedItems={selectedItemsQuantity}
                onAddItem={onAddItem}
                onRemoveItem={onRemoveItem}
                onPressItem={onPressItem}
              />
            </>
          ) : (
            searchValue && (
              <div className="flex-1 flex items-center justify-center min-h-96">
                <div className="text-center">
                  <div className="w-28 h-28 flex justify-center items-center bg-gray-50 rounded-full mx-auto mb-6">
                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47.881-6.08 2.33" />
                    </svg>
                  </div>
                  <h3 className="text-gray-900 font-semibold text-lg mb-2">
                    Không có sản phẩm phù hợp
                  </h3>
                  <p className="text-gray-500 text-center">
                    Chúng tôi không tìm thấy bất kỳ mục nào phù hợp với tìm kiếm của bạn
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductSearchScreen;
