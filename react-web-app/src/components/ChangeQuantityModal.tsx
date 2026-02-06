import React from 'react';
import { formatPrice } from '../utils/helpers';
import ImageWithFallback from './ImageWithFallback';
import {
  SelectedProductItemType,
  SameSelectedProducts,
} from '../types';

interface ChangeQuantityModalProps {
  isVisible: boolean;
  product: SelectedProductItemType | null;
  sameSelectedItems: SameSelectedProducts;
  onClose: () => void;
  onChangeProductQuantity: (productIndex: number, quantity: number, product: SelectedProductItemType) => void;
}

export default function ChangeQuantityModal({
  isVisible,
  product,
  sameSelectedItems,
  onClose,
  onChangeProductQuantity,
}: ChangeQuantityModalProps) {
  if (!isVisible || !product) return null;

  const getAttributeDisplay = (selectedProduct: SelectedProductItemType) => {
    if (!selectedProduct.selectedAttributes) return '';
    
    const attributes: string[] = [];
    Object.entries(selectedProduct.selectedAttributes).forEach(([attributeId, attributeGroup]) => {
      const attributeName = selectedProduct.attributes?.find(attr => attr.id === parseInt(attributeId))?.name;
      const options = Object.values(attributeGroup).map((option: any) => option.name);
      if (attributeName && options.length > 0) {
        attributes.push(`${attributeName}: ${options.join(', ')}`);
      }
    });
    
    return attributes.join(' • ');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Chỉnh sửa số lượng</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
              <ImageWithFallback
                src={product.image_256}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{product.name}</h4>
              <p className="text-sm text-gray-600">{formatPrice(product.basePrice)}</p>
            </div>
          </div>
        </div>

        {/* Same Product Variants */}
        <div className="p-6">
          <div className="space-y-4">
            {sameSelectedItems.map(({ data: selectedProduct, index }) => (
              <div key={`${selectedProduct.listId}-${index}`} className="border border-gray-200 rounded-lg p-4">
                {/* Attributes */}
                {selectedProduct.selectedAttributes && Object.keys(selectedProduct.selectedAttributes).length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">
                      {getAttributeDisplay(selectedProduct)}
                    </p>
                  </div>
                )}
                
                {/* Note */}
                {selectedProduct.note && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Ghi chú:</span> {selectedProduct.note}
                    </p>
                  </div>
                )}

                {/* Price and Quantity Controls */}
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-orange-600">
                    {formatPrice(selectedProduct.totalPrice || selectedProduct.basePrice)}
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => {
                        const newQuantity = (selectedProduct.quantity || 1) - 1;
                        onChangeProductQuantity(index, newQuantity, selectedProduct);
                      }}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                    
                    <span className="text-lg font-medium w-8 text-center">
                      {selectedProduct.quantity || 1}
                    </span>
                    
                    <button
                      onClick={() => {
                        const newQuantity = (selectedProduct.quantity || 1) + 1;
                        onChangeProductQuantity(index, newQuantity, selectedProduct);
                      }}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
