import React, { useState, useEffect, useCallback } from 'react';
import { formatPrice } from '../utils/helpers';
import ImageWithFallback from './ImageWithFallback';
import {
  ProductItemType,
  SelectedProductItemType,
  SelectedAttributesType,
  AttributeType,
  AttributeOptionType,
  SelectedAttributeOption,
} from '../types';

interface ProductDetailModalProps {
  isVisible: boolean;
  product: ProductItemType | null;
  selectedProduct?: SelectedProductItemType;
  isEdit?: boolean;
  productIndex?: number;
  onClose: () => void;
  onAddProduct: (params: {
    product: SelectedProductItemType;
    quantity: number;
  }) => void;
  onEditProduct?: (product: SelectedProductItemType, index: number) => void;
}

export default function ProductDetailModal({
  isVisible,
  product,
  selectedProduct,
  isEdit = false,
  productIndex = -1,
  onClose,
  onAddProduct,
  onEditProduct,
}: ProductDetailModalProps) {
  const [selectedAttributes, setSelectedAttributes] = useState<SelectedAttributesType>({});
  const [selectedCount, setSelectedCount] = useState(1);
  const [notedValue, setNotedValue] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);

  // Initialize product data
  useEffect(() => {
    if (!product) return;
    
    if (isEdit && selectedProduct) {
      setSelectedAttributes(selectedProduct.selectedAttributes || {});
      setSelectedCount(selectedProduct.quantity || 1);
      setNotedValue(selectedProduct.note || '');
      setTotalPrice(selectedProduct.totalPrice || product.basePrice);
    } else {
      // Initialize with default selections for required attributes
      const defaultAttributes: SelectedAttributesType = {};
      product.attributes?.forEach(attribute => {
        if (attribute.required && attribute.data && attribute.data.length > 0) {
          defaultAttributes[attribute.id] = {
            [attribute.data[0].id]: {
              ...attribute.data[0],
              variantType: attribute.variantType,
            }
          };
        }
      });
      
      setSelectedAttributes(defaultAttributes);
      setSelectedCount(1);
      setNotedValue('');
      
      // Calculate initial price
      const initialPrice = calculatePrice(product, defaultAttributes);
      setTotalPrice(initialPrice);
    }
  }, [product, selectedProduct, isEdit]);

  // Calculate price based on selected attributes
  const calculatePrice = useCallback((baseProduct: ProductItemType, attributes: SelectedAttributesType) => {
    const attributePrice = Object.values(attributes).reduce((total: number, attributeGroup) => {
      const groupPrice = Object.values(attributeGroup).reduce((subTotal: number, option) => {
        const selectedOption = option as SelectedAttributeOption;
        return subTotal + (selectedOption.price || 0);
      }, 0);
      return total + groupPrice;
    }, 0);
    return baseProduct.basePrice + attributePrice;
  }, []);

  // Update total price when attributes change
  useEffect(() => {
    if (product) {
      const newPrice = calculatePrice(product, selectedAttributes);
      setTotalPrice(newPrice);
    }
  }, [product, selectedAttributes, calculatePrice]);

  // Generate unique product ID based on selections
  const getProductListId = useCallback((baseProduct: ProductItemType, attributes: SelectedAttributesType, note: string) => {
    const attributeString = Object.keys(attributes)
      .sort()
      .map(attrId => {
        const attrOptions = Object.keys(attributes[parseInt(attrId)]).sort();
        return attrOptions.join('_');
      })
      .join('__');
    
    return `${baseProduct.id}__${attributeString}${note ? `__${note}` : ''}`;
  }, []);

  const onSelectAttribute = useCallback((
    attribute: AttributeType,
    option: AttributeOptionType,
    isSelected: boolean
  ) => {
    setSelectedAttributes(prev => {
      const newAttributes = { ...prev };
      
      if (attribute.multi) {
        // Multi-select attribute (like toppings)
        if (!newAttributes[attribute.id]) {
          newAttributes[attribute.id] = {};
        }
        
        if (isSelected) {
          newAttributes[attribute.id][option.id] = {
            ...option,
            variantType: attribute.variantType,
          };
        } else {
          delete newAttributes[attribute.id][option.id];
          if (Object.keys(newAttributes[attribute.id]).length === 0) {
            delete newAttributes[attribute.id];
          }
        }
      } else {
        // Single-select attribute (like size)
        newAttributes[attribute.id] = {
          [option.id]: {
            ...option,
            variantType: attribute.variantType,
          }
        };
      }
      
      return newAttributes;
    });
  }, []);

  const handleAddProduct = () => {
    if (!product) return;
    
    const productToAdd: SelectedProductItemType = {
      ...product,
      selectedAttributes,
      listId: getProductListId(product, selectedAttributes, notedValue),
      note: notedValue,
      totalPrice,
      quantity: selectedCount,
    };

    if (isEdit && onEditProduct) {
      onEditProduct(productToAdd, productIndex);
    } else {
      onAddProduct({ product: productToAdd, quantity: selectedCount });
    }
    
    onClose();
  };

  const isAttributeSelected = (attributeId: number, optionId: number) => {
    return !!selectedAttributes[attributeId]?.[optionId];
  };

  const hasRequiredAttributesSelected = () => {
    if (!product?.attributes) return true;
    
    return product.attributes.every(attribute => {
      if (!attribute.required) return true;
      return selectedAttributes[attribute.id] && Object.keys(selectedAttributes[attribute.id]).length > 0;
    });
  };

  if (!isVisible || !product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header with image */}
        <div className="relative">
          <div className="h-64 bg-gray-200 rounded-t-lg overflow-hidden">
            <ImageWithFallback
              src={product.image_256}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Product info */}
          <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
          <p className="text-gray-600 mb-4">{product.description}</p>
          
          {/* Attributes selection */}
          {product.attributes && product.attributes.length > 0 && (
            <div className="space-y-6 mb-6">
              {product.attributes.map((attribute) => (
                <div key={attribute.id}>
                  <h4 className="font-semibold text-gray-900 mb-3">
                    {attribute.name}
                    {attribute.required && <span className="text-red-500 ml-1">*</span>}
                  </h4>
                  
                  <div className={`grid gap-3 ${attribute.multi ? 'grid-cols-1' : 'grid-cols-1'}`}>
                    {attribute.data.map((option) => {
                      const isSelected = isAttributeSelected(attribute.id, option.id);
                      
                      return (
                        <label
                          key={option.id}
                          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                            isSelected 
                              ? 'border-orange-500 bg-orange-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center">
                            <input
                              type={attribute.multi ? "checkbox" : "radio"}
                              name={`attribute-${attribute.id}`}
                              checked={isSelected}
                              onChange={(e) => onSelectAttribute(attribute, option, e.target.checked)}
                              className="mr-3 text-orange-500 focus:ring-orange-500"
                            />
                            <div>
                              <div className="font-medium">{option.name}</div>
                              {option.description && (
                                <div className="text-sm text-gray-600">{option.description}</div>
                              )}
                            </div>
                          </div>
                          
                          {option.price > 0 && (
                            <div className="text-orange-600 font-medium">
                              +{formatPrice(option.price)}
                            </div>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Note section */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">Ghi chú</h4>
            <textarea
              value={notedValue}
              onChange={(e) => setNotedValue(e.target.value)}
              placeholder="Thêm ghi chú cho món ăn..."
              className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              rows={3}
            />
          </div>

          {/* Quantity and price */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <span className="font-medium">Số lượng:</span>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSelectedCount(Math.max(1, selectedCount - 1))}
                  disabled={selectedCount <= 1}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="text-lg font-medium w-8 text-center">{selectedCount}</span>
                <button
                  onClick={() => setSelectedCount(selectedCount + 1)}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="text-xl font-bold text-orange-600">
              {formatPrice(totalPrice)}
            </div>
          </div>

          {/* Add to cart button */}
          <button
            onClick={handleAddProduct}
            disabled={!hasRequiredAttributesSelected()}
            className="w-full bg-orange-500 text-white py-4 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isEdit ? 'Cập nhật' : 'Thêm vào giỏ hàng'} - {formatPrice(totalPrice * selectedCount)}
          </button>
        </div>
      </div>
    </div>
  );
}
