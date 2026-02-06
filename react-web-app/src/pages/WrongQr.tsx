import React from 'react';
import { useNavigate } from 'react-router-dom';

const WrongQrPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="desktop-container min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white rounded-lg p-8 max-w-md w-full text-center shadow-lg">
        {/* Error Icon */}
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg 
            className="w-10 h-10 text-red-500" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" 
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Mã QR đã hết hạn
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Mã QR thanh toán đã hết thời gian hiệu lực. Vui lòng quét mã QR mới để tiếp tục thanh toán.
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/menu')}
            className="w-full bg-orange-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Đặt hàng mới
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Về trang chủ
          </button>
        </div>

        {/* Help Text */}
        <p className="text-sm text-gray-500 mt-6">
          Cần hỗ trợ? Liên hệ với chúng tôi qua hotline hoặc chat trực tuyến.
        </p>
      </div>
    </div>
  );
};

export default WrongQrPage;
