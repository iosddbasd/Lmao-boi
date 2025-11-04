import React from 'react';
import { X, Heart } from 'lucide-react';

interface GiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GiftModal: React.FC<GiftModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center relative transform transition-all duration-300 scale-95 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          aria-label="Đóng"
        >
          <X size={24} />
        </button>

        <Heart className="mx-auto h-16 w-16 text-red-500 mb-4 animate-pulse" />

        <h2 id="gift-modal-title" className="text-3xl font-bold text-gray-800 mb-4">
          Món quà tri ân
        </h2>

        <div className="text-gray-600 space-y-4 text-left italic">
          <p>Kính gửi Quý Thầy Cô,</p>
          <p>
            Nhân ngày Nhà giáo Việt Nam 20/11, chúng em xin gửi lời cảm ơn chân thành và sâu sắc nhất tới Thầy Cô. Cảm ơn Thầy Cô đã luôn là người truyền lửa, chắp cánh cho những ước mơ của chúng em bay cao, bay xa.
          </p>
          <p>
            Ứng dụng nhỏ này là một món quà, một lời tri ân mà chúng em muốn gửi gắm, hy vọng sẽ giúp ích cho Thầy Cô trong sự nghiệp trồng người cao quý.
          </p>
          <p className="text-right font-semibold not-italic text-gray-700 mt-6">
            Kính chúc Thầy Cô thật nhiều sức khỏe, hạnh phúc và thành công!
          </p>
        </div>

      </div>
    </div>
  );
};

export default GiftModal;