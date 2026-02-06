import React from 'react';

const StoreDetailPage: React.FC = () => {
  return (
    <div className="desktop-container py-8">
      <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 mb-8">
        <div className="h-64 bg-gray-200"></div>
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Downtown Deli</h1>
          <p className="text-gray-600 mb-4">Fresh sandwiches, salads, and more • 123 Main St</p>
          <div className="flex items-center space-x-6">
            <div className="flex items-center">
              <span className="text-yellow-400">★</span>
              <span className="text-lg font-medium text-gray-700 ml-1">4.5</span>
            </div>
            <span className="text-gray-600">25-35 min</span>
            <span className="text-gray-600">$2.99 delivery</span>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200">
            <div className="h-48 bg-gray-200"></div>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Menu Item {item}</h3>
              <p className="text-gray-600 text-sm mb-3">Delicious description of the item</p>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-primary-600">${(Math.random() * 15 + 5).toFixed(2)}</span>
                <button className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoreDetailPage;
