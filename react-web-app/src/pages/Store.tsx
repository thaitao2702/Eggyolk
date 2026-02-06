import React from 'react';

const StorePage: React.FC = () => {
  const stores = [
    { id: 1, name: 'Downtown Deli', address: '123 Main St', rating: 4.5, deliveryTime: '25-35 min', deliveryFee: 2.99 },
    { id: 2, name: 'Pizza Palace', address: '456 Oak Ave', rating: 4.3, deliveryTime: '30-40 min', deliveryFee: 1.99 },
    { id: 3, name: 'Burger Barn', address: '789 Pine St', rating: 4.7, deliveryTime: '20-30 min', deliveryFee: 2.49 },
    { id: 4, name: 'Sushi Spot', address: '321 Elm St', rating: 4.6, deliveryTime: '35-45 min', deliveryFee: 3.99 },
  ];

  return (
    <div className="desktop-container py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Nearby Stores</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((store) => (
          <div key={store.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="h-48 bg-gray-200"></div>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{store.name}</h3>
              <p className="text-gray-600 text-sm mb-3">{store.address}</p>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span className="text-yellow-400">★</span>
                  <span className="text-sm font-medium text-gray-700 ml-1">{store.rating}</span>
                </div>
                <span className="text-sm text-gray-600">{store.deliveryTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Delivery: ${store.deliveryFee}</span>
                <button className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                  View Menu
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StorePage;
