import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { clearCart } from '../store/reducers/appReducer';

const OrderSuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const orderResult = useSelector((state: RootState) => state.app.orderResult);

  useEffect(() => {
    // Clear cart after successful order
    dispatch(clearCart());
  }, [dispatch]);

  return (
    <div className="desktop-container min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white rounded-lg p-8 max-w-md w-full text-center shadow-lg">
        {/* Success Icon */}
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg 
            className="w-10 h-10 text-green-500" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M5 13l4 4L19 7" 
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Đặt hàng thành công!
        </h1>

        {/* Order Info */}
        {orderResult && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="text-sm text-gray-600 mb-2">Mã đơn hàng</div>
            <div className="text-lg font-semibold text-gray-900">
              #{orderResult.orderNo || 'N/A'}
            </div>
          </div>
        )}

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          Cảm ơn bạn đã đặt hàng! Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị. 
          Bạn sẽ nhận được thông báo khi đơn hàng sẵn sàng.
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate('/menu')}
            className="w-full bg-orange-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Đặt hàng tiếp
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Về trang chủ
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-sm text-gray-500 space-y-2">
          <p>⏰ Thời gian chuẩn bị: 10-15 phút</p>
          <p>📱 Kiểm tra thông báo để biết trạng thái đơn hàng</p>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
