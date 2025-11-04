import React, { useState, useEffect } from 'react';
import Spinner from './Spinner';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
        onKeySelected();
      }
      setIsChecking(false);
    };
    // The aistudio object might not be available immediately
    setTimeout(checkApiKey, 50);
  }, [onKeySelected]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success and proceed. The parent component will handle API errors.
      onKeySelected();
    }
  };

  if (isChecking) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50 rounded-lg">
        <Spinner />
        <p className="mt-4 text-gray-600">Đang kiểm tra trạng thái khóa API...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-yellow-50 border border-yellow-200 rounded-lg">
      <h3 className="text-xl font-bold text-yellow-800">Yêu cầu có Khóa API để tạo Video</h3>
      <p className="mt-2 text-yellow-700">
        Để sử dụng tính năng tạo video, bạn cần chọn một khóa API Gemini. 
        Việc tạo video có thể phát sinh chi phí.
      </p>
      <p className="mt-2 text-sm text-yellow-600">
        Vui lòng xem lại <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline font-medium">tài liệu thanh toán</a> để biết chi tiết.
      </p>
      <button
        onClick={handleSelectKey}
        className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Chọn Khóa API của bạn
      </button>
    </div>
  );
};

export default ApiKeySelector;