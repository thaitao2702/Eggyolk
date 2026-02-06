import React, { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useStore';
import { formatPrice } from '../utils/helpers';
import { isQrExpired } from '../utils';

const OrderPaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  
  // Get order data from navigation state
  const orderData = location.state || {};
  const { orderId, store, total } = orderData;
  
  // Get start time from Redux for QR expiration
  const startTime = useAppSelector((state) => state.app.startTime);
  
  // Generate QR code URL (in real app, this would come from the API response)
  useEffect(() => {
    if (orderId) {
      // Mock QR code generation - replace with actual QR code from API
      const qrData = `eggyolk://pay?orderId=${orderId}&amount=${total}&store=${encodeURIComponent(store || '')}`;
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`);
    }
  }, [orderId, total, store]);
  
  // Timer for QR code expiration
  useEffect(() => {
    if (!startTime) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - startTime;
      const remaining = Math.max(0, 900000 - elapsed); // 15 minutes in milliseconds
      
      setTimeRemaining(remaining);
      
      if (remaining === 0) {
        // QR expired, redirect to wrong-qr page
        navigate('/wrong-qr');
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [startTime, navigate]);
  
  // Format time remaining
  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  
  // Handle payment success simulation (in real app, this would be triggered by payment confirmation)
  const handlePaymentSuccess = useCallback(() => {
    navigate(`/order-success/${orderId}`);
  }, [orderId, navigate]);
  
  // Check if QR is expired
  const isExpired = startTime ? isQrExpired(startTime) : false;
  
  if (isExpired) {
    navigate('/wrong-qr');
    return null;
  }
  
  if (!orderId) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="desktop-container min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex items-center justify-between h-14 px-6">
          <button
            onClick={() => navigate('/cart')}
            className="flex items-center text-gray-600"
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Quay lại
          </button>
          <h1 className="text-lg font-semibold">Thanh toán</h1>
          <div className="w-20"></div>
        </div>
      </div>

      {/* Payment Content */}
      <div className="p-6">
        {/* Order Info */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin đơn hàng</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Mã đơn hàng:</span>
              <span className="font-medium">#{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cửa hàng:</span>
              <span className="font-medium">{store}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tổng tiền:</span>
              <span className="font-medium text-orange-500">{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="bg-white rounded-lg p-6 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Quét mã QR để thanh toán</h3>
          <p className="text-gray-600 mb-6">Sử dụng ứng dụng ngân hàng hoặc ví điện tử để quét mã</p>
          
          {/* QR Code */}
          <div className="flex justify-center mb-6">
            <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
              {qrCodeUrl && (
                <img
                  src={qrCodeUrl}
                  alt="QR Code for payment"
                  className="w-64 h-64"
                />
              )}
            </div>
          </div>
          
          {/* Timer */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-orange-700 font-medium">
                Mã QR sẽ hết hạn sau: {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
          
          {/* Payment Instructions */}
          <div className="text-left">
            <h4 className="font-medium text-gray-900 mb-3">Hướng dẫn thanh toán:</h4>
            <ol className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">1</span>
                Mở ứng dụng ngân hàng hoặc ví điện tử
              </li>
              <li className="flex items-start">
                <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">2</span>
                Chọn chức năng quét mã QR
              </li>
              <li className="flex items-start">
                <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">3</span>
                Quét mã QR trên màn hình
              </li>
              <li className="flex items-start">
                <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">4</span>
                Xác nhận thanh toán
              </li>
            </ol>
          </div>
          
          {/* Mock Payment Success Button (for testing) */}
          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={handlePaymentSuccess}
              className="mt-6 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600"
            >
              [DEV] Simulate Payment Success
            </button>
          )}
        </div>
        
        {/* Support Section */}
        <div className="bg-white rounded-lg p-6 mt-6 shadow-sm">
          <h4 className="font-medium text-gray-900 mb-3">Cần hỗ trợ?</h4>
          <p className="text-sm text-gray-600 mb-3">
            Nếu bạn gặp khó khăn trong quá trình thanh toán, vui lòng liên hệ với chúng tôi.
          </p>
          <div className="flex space-x-4">
            <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50">
              Gọi hotline
            </button>
            <button className="flex-1 bg-orange-500 text-white py-2 px-4 rounded-lg hover:bg-orange-600">
              Chat hỗ trợ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPaymentPage;
