import React, { useState, useCallback } from 'react';
import { BookOpen, Camera, Film, Sparkles, Gift } from 'lucide-react';
import FlashcardGenerator from './components/FlashcardGenerator';
import ImageStudio from './components/ImageStudio';
import VideoGenerator from './components/VideoGenerator';
import TabButton from './components/TabButton';
import GiftModal from './components/GiftModal';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.FlashcardGenerator);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);

  const renderContent = useCallback(() => {
    switch (activeTab) {
      case Tab.ImageStudio:
        return <ImageStudio />;
      case Tab.VideoGenerator:
        return <VideoGenerator />;
      case Tab.FlashcardGenerator:
      default:
        return <FlashcardGenerator />;
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-800">
              Trợ lý AI cho Giáo viên
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-600 italic text-center sm:text-right hidden md:block">
              Tri ân Quý Thầy Cô nhân ngày 20/11 ❤️
            </p>
            <button
              onClick={() => setIsGiftModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 text-white bg-pink-500 hover:bg-pink-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 shadow-lg"
            >
              <Gift size={18} />
              Gửi tặng Thầy Cô
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="mb-8 p-1 bg-gray-200 rounded-xl flex flex-wrap justify-center gap-2">
            <TabButton
              icon={<BookOpen />}
              label="Tạo Flashcard"
              isActive={activeTab === Tab.FlashcardGenerator}
              onClick={() => setActiveTab(Tab.FlashcardGenerator)}
            />
            <TabButton
              icon={<Camera />}
              label="Studio Ảnh"
              isActive={activeTab === Tab.ImageStudio}
              onClick={() => setActiveTab(Tab.ImageStudio)}
            />
            <TabButton
              icon={<Film />}
              label="Tạo Video"
              isActive={activeTab === Tab.VideoGenerator}
              onClick={() => setActiveTab(Tab.VideoGenerator)}
            />
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg transition-all duration-300">
            {renderContent()}
          </div>
        </div>
      </main>

       <footer className="text-center py-6 text-gray-500 text-xs">
          <p>Xây dựng với ❤️ và Gemini API. Chúc mừng ngày Nhà giáo Việt Nam!</p>
       </footer>

       <GiftModal isOpen={isGiftModalOpen} onClose={() => setIsGiftModalOpen(false)} />
    </div>
  );
};

export default App;