import React, { useState, useEffect } from 'react';
import { generateFlashcards } from '../services/geminiService';
import { Flashcard, SavedFlashcardSet } from '../types';
import Spinner from './Spinner';
import { Printer, Save, Download, Trash2 } from 'lucide-react';

const FlashcardItem: React.FC<{ card: Flashcard; theme: string }> = ({ card, theme }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  
  return (
    <div className={`group card-container h-48 w-full ${isFlipped ? 'is-flipped' : ''} transition-transform duration-300 hover:scale-[1.03]`} onClick={() => setIsFlipped(!isFlipped)}>
        <div className="card-inner rounded-lg shadow-md transition-shadow duration-300 group-hover:shadow-xl">
            <div className={`card-face font-semibold text-center theme-${theme}-front`}>
                {card.term}
            </div>
            <div className={`card-face text-center theme-${theme}-back`}>
                {card.definition}
            </div>
        </div>
    </div>
  );
};

const themes = [
  { id: 'classic', name: 'Cổ điển' },
  { id: 'playful', name: 'Vui nhộn' },
  { id: 'professional', name: 'Chuyên nghiệp' },
  { id: 'nature', name: 'Thiên nhiên' },
];

const FlashcardGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(6);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSets, setSavedSets] = useState<SavedFlashcardSet[]>([]);
  const [activeTheme, setActiveTheme] = useState('classic');

  useEffect(() => {
    try {
      const storedSets = localStorage.getItem('flashcardSets');
      if (storedSets) {
        setSavedSets(JSON.parse(storedSets));
      }
    } catch (e) {
      console.error("Không thể tải các bộ thẻ từ bộ nhớ cục bộ", e);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) {
      setError('Vui lòng nhập chủ đề.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setFlashcards([]);
    try {
      const cards = await generateFlashcards(topic, count);
      setFlashcards(cards);
    } catch (err) {
      setError('Không thể tạo flashcard. Vui lòng thử lại.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveSet = () => {
    if (flashcards.length === 0) return;
    const setName = prompt("Đặt tên cho bộ thẻ flashcard của bạn:", topic);
    if (setName && setName.trim() !== "") {
      const newSet: SavedFlashcardSet = { name: setName.trim(), cards: flashcards };
      const updatedSets = [...savedSets, newSet];
      setSavedSets(updatedSets);
      localStorage.setItem('flashcardSets', JSON.stringify(updatedSets));
      alert(`Đã lưu bộ thẻ "${setName.trim()}"!`);
    }
  };

  const handleLoadSet = (set: SavedFlashcardSet) => {
    setTopic(set.name);
    setFlashcards(set.cards);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSet = (indexToDelete: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bộ thẻ này không? Thao tác này không thể hoàn tác.")) {
      const updatedSets = savedSets.filter((_, index) => index !== indexToDelete);
      setSavedSets(updatedSets);
      localStorage.setItem('flashcardSets', JSON.stringify(updatedSets));
    }
  };


  return (
    <div>
      <div className="no-print">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Tạo Flashcard bằng AI</h2>
        <p className="text-gray-600 mb-6">Nhập một chủ đề, AI sẽ tạo ra các thẻ flashcard học tập mà bạn có thể lật để xem. Tuyệt vời cho việc ôn tập và ghi nhớ!</p>
        
        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">Chủ đề</label>
            <input
              type="text"
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="VD: Từ vựng tiếng Anh về động vật, Các hành tinh trong Hệ Mặt Trời"
            />
          </div>
          <div>
              <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-1">Số lượng thẻ</label>
              <input
                  type="number"
                  id="count"
                  value={count}
                  onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max="20"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
          >
            {isLoading ? <Spinner /> : 'Tạo Flashcard'}
          </button>
        </form>

        {error && <p className="text-red-500 text-center">{error}</p>}
      </div>
      
      {flashcards.length > 0 && (
        <div className="border-t pt-6 mt-6 animate-fade-in-up">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 no-print">
                <h3 className="text-xl font-bold">Bộ Flashcard của bạn (Nhấn vào thẻ để lật)</h3>
                <div className="flex items-center gap-2">
                    <button onClick={handleSaveSet} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md text-gray-700 bg-blue-100 hover:bg-blue-200">
                      <Save size={16}/> Lưu
                    </button>
                    <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">
                      <Printer size={16}/> In
                    </button>
                </div>
            </div>

            <div className="mb-6 no-print">
              <h4 className="text-md font-semibold text-gray-700 mb-2">Chọn giao diện thẻ</h4>
              <div className="flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setActiveTheme(theme.id)}
                    className={`px-3 py-1.5 text-sm rounded-full border-2 transition-all ${
                      activeTheme === theme.id
                        ? 'border-indigo-600 bg-indigo-100 text-indigo-800 font-semibold shadow-sm'
                        : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {theme.name}
                  </button>
                ))}
              </div>
            </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 no-print">
            {flashcards.map((card, index) => <FlashcardItem key={index} card={card} theme={activeTheme} />)}
          </div>
        </div>
      )}

      {savedSets.length > 0 && (
        <div className="mt-12 no-print border-t pt-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Các bộ thẻ đã lưu</h3>
          <div className="space-y-3">
            {savedSets.map((set, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-sm transition-shadow animate-fade-in-up" style={{animationDelay: `${index * 50}ms`}}>
                <div>
                  <p className="font-semibold text-gray-800">{set.name}</p>
                  <p className="text-sm text-gray-500">{set.cards.length} thẻ</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleLoadSet(set)} 
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
                    aria-label={`Tải bộ thẻ ${set.name}`}
                  >
                    <Download size={16}/> <span className="hidden sm:inline">Tải</span>
                  </button>
                  <button 
                    onClick={() => handleDeleteSet(index)} 
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all"
                    aria-label={`Xóa bộ thẻ ${set.name}`}
                  >
                    <Trash2 size={16}/> <span className="hidden sm:inline">Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div id="flashcard-print-area" className="hidden">
          <h2 className="text-2xl font-bold mb-4">Flashcards: {topic}</h2>
          {flashcards.map((card, index) => (
              <div key={`print-${index}`} className="flashcard-print-item">
                  <p className="font-bold">Thẻ #{index + 1}</p>
                  <p><strong>Mặt trước:</strong> {card.term}</p>
                  <p><strong>Mặt sau:</strong> {card.definition}</p>
              </div>
          ))}
      </div>
    </div>
  );
};

export default FlashcardGenerator;