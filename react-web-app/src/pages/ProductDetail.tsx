import React from 'react';

const ProductDetailPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Product Details</h1>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
      <div className="h-96 bg-gray-200 rounded-lg"></div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Delicious Product</h2>
        <p className="text-gray-600 mb-6">Detailed description of the product...</p>
        <div className="text-3xl font-bold text-primary-600 mb-6">$12.99</div>
        <button className="bg-primary-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors">
          Add to Cart
        </button>
      </div>
    </div>
  </div>
);

export default ProductDetailPage;
