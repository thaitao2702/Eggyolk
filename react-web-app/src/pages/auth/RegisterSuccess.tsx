import React from 'react';

// Placeholder components for remaining pages
export const RegisterSuccessPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Registration Successful!</h1>
    <p className="text-gray-600 mt-4">Welcome to EggYolk! Your account has been created successfully.</p>
  </div>
);

export const ProductDetailPage: React.FC = () => (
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

export const OrderPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Order</h1>
    <p className="text-gray-600 mt-4">Place your order here</p>
  </div>
);

export const OrderPaymentPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Payment</h1>
    <p className="text-gray-600 mt-4">Complete your payment</p>
  </div>
);

export const OrderSuccessPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Order Successful!</h1>
    <p className="text-gray-600 mt-4">Your order has been placed successfully</p>
  </div>
);

export const ProfileEditPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
    <p className="text-gray-600 mt-4">Update your profile information</p>
  </div>
);

export const TermPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
    <p className="text-gray-600 mt-4">Terms and conditions...</p>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
    <p className="text-gray-600 mt-4">Privacy policy content...</p>
  </div>
);

export const WrongQrPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">QR Code Expired</h1>
    <p className="text-gray-600 mt-4">This QR code has expired. Please scan a new one.</p>
  </div>
);

export const HomeProductCategoryPage: React.FC = () => (
  <div className="desktop-container py-8">
    <h1 className="text-3xl font-bold text-gray-900">Product Categories</h1>
    <p className="text-gray-600 mt-4">Browse products by category</p>
  </div>
);

// Default exports
export default RegisterSuccessPage;
