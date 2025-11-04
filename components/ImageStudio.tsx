import React, { useState, useCallback } from 'react';
import { generateImageFromText, editImage } from '../services/geminiService';
import Spinner from './Spinner';
import { UploadCloud, Wand2, Download, Trash2, Edit } from 'lucide-react';

const fileToGenerativePart = async (file: File): Promise<{mimeType: string, data: string}> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    mimeType: file.type,
    data: await base64EncodedDataPromise,
  };
};


const ImageStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  const [isPreparingForEdit, setIsPreparingForEdit] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setMode('edit');
    }
  };
  
  const switchMode = (newMode: 'generate' | 'edit') => {
      setMode(newMode);
      setError(null);
      if (newMode === 'generate') {
          setImageFile(null);
          setPreviewUrl(null);
      }
  }

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Vui lòng nhập mô tả.');
      return;
    }
    if (mode === 'edit' && !imageFile) {
        setError('Vui lòng tải ảnh lên để chỉnh sửa.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      let resultUrl;
      if (mode === 'edit' && imageFile) {
        const {data, mimeType} = await fileToGenerativePart(imageFile);
        resultUrl = await editImage(prompt, data, mimeType);
      } else {
        resultUrl = await generateImageFromText(prompt);
      }
      setGeneratedImageUrl(resultUrl);
    } catch (err) {
      setError('Xử lý ảnh thất bại. Vui lòng thử lại.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, imageFile, mode]);

  const handleUseImageForEditing = async () => {
    if (!generatedImageUrl) return;
    setIsPreparingForEdit(true);
    try {
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const file = new File([blob], `generated-image-${Date.now()}.png`, { type: blob.type });

      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setMode('edit');
      setGeneratedImageUrl(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError("Không thể chuẩn bị ảnh để chỉnh sửa.");
      console.error(err);
    } finally {
      setIsPreparingForEdit(false);
    }
  };

  const handleDeleteImage = () => {
    setGeneratedImageUrl(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Studio Ảnh AI</h2>
      <p className="text-gray-600 mb-6">Tạo hình ảnh ấn tượng cho bài giảng của bạn. Tạo ảnh mới từ văn bản hoặc tải ảnh lên để chỉnh sửa.</p>
      
      <div className="flex justify-center border-b border-gray-200 mb-6">
          <button onClick={() => switchMode('generate')} className={`px-4 py-2 text-sm font-medium ${mode === 'generate' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Tạo mới</button>
          <button onClick={() => switchMode('edit')} className={`px-4 py-2 text-sm font-medium ${mode === 'edit' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Chỉnh sửa</button>
      </div>

      <div className="space-y-4">
        {mode === 'edit' && (
             <div className="w-full">
                <label htmlFor="image-upload" className="cursor-pointer block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    {previewUrl ? (
                         <img src={previewUrl} alt="Upload preview" className="max-h-48 mx-auto rounded-md shadow-sm"/>
                    ) : (
                        <div className="flex flex-col items-center text-gray-500">
                             <UploadCloud className="w-12 h-12 mb-2" />
                             <span className="font-medium">Nhấn để tải ảnh lên và chỉnh sửa</span>
                             <span className="text-xs">PNG, JPG, WEBP</span>
                        </div>
                    )}
                </label>
             </div>
        )}

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-1">
            {mode === 'edit' ? 'Mô tả chỉnh sửa của bạn' : 'Mô tả hình ảnh bạn muốn tạo'}
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder={mode === 'edit' ? 'VD: Thêm mặt trời cười ở góc' : 'VD: Lớp học đầy màu sắc trên Sao Hỏa, phong cách hoạt hình'}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
        >
          {isLoading ? <Spinner /> : <><Wand2 className="mr-2 h-4 w-4"/> {mode === 'edit' ? 'Áp dụng' : 'Tạo Ảnh'}</>}
        </button>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {isLoading && <div className="text-center text-gray-600">AI đang thực hiện phép màu...</div>}

        {generatedImageUrl && (
          <div className="mt-8 border-t pt-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-center mb-4">Kết quả</h3>
            <img src={generatedImageUrl} alt="Generated content" className="rounded-lg shadow-lg mx-auto max-w-full h-auto" />
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={handleUseImageForEditing}
                disabled={isPreparingForEdit}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 transition-colors disabled:bg-indigo-50 disabled:text-indigo-400 disabled:cursor-wait"
              >
                {isPreparingForEdit ? (
                  <>
                    <Spinner />
                    <span>Đang chuẩn bị...</span>
                  </>
                ) : (
                  <>
                    <Edit size={16} /> Chỉnh sửa ảnh này
                  </>
                )}
              </button>
              <a
                href={generatedImageUrl}
                download={`ai-image-${Date.now()}.png`}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
              >
                <Download size={16} /> Tải xuống
              </a>
              <button
                onClick={handleDeleteImage}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md text-white bg-red-500 hover:bg-red-600 transition-colors"
              >
                <Trash2 size={16} /> Xóa
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageStudio;