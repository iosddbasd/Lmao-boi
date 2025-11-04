import React, { useState, useEffect, useRef } from 'react';
import { generateVideo, pollVideoOperation, fetchVideo } from '../services/geminiService';
import { VeoOperation } from '../types';
import Spinner from './Spinner';
import { UploadCloud, Video } from 'lucide-react';
import ApiKeySelector from './ApiKeySelector';

const loadingMessages = [
  "Đang ươm mầm sáng tạo...",
  "Đang chuyển đổi pixel thành chuyển động...",
  "Quá trình này có thể mất vài phút, hãy kiên nhẫn chờ đợi điều tốt đẹp nhé.",
  "Dạy AI trở thành một đạo diễn phim...",
  "Đang kết xuất kiệt tác của bạn...",
];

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

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const [hasApiKey, setHasApiKey] = useState(false);

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startLoadingMessages = () => {
    let index = 0;
    setLoadingMessage(loadingMessages[index]);
    intervalRef.current = window.setInterval(() => {
      index = (index + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[index]);
    }, 4000);
  };

  const stopLoadingMessages = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleSubmit = async () => {
    if (!prompt) {
      setError('Vui lòng nhập mô tả để tạo video.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    startLoadingMessages();

    try {
      let imagePart;
      if (imageFile) {
        imagePart = await fileToGenerativePart(imageFile);
      }
      
      let operation: VeoOperation = await generateVideo(prompt, imagePart);
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10s
        operation = await pollVideoOperation(operation);
      }

      if (operation.error) {
        throw new Error(operation.error.message);
      }

      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (videoUri) {
        const fetchedVideoUrl = await fetchVideo(videoUri);
        setVideoUrl(fetchedVideoUrl);
      } else {
        throw new Error('Quá trình tạo video đã hoàn tất nhưng không tìm thấy URI.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('Requested entity was not found')) {
        setHasApiKey(false);
      } else {
        setError('Tạo video thất bại. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
      stopLoadingMessages();
    }
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  if (!hasApiKey) {
    return <ApiKeySelector onKeySelected={() => setHasApiKey(true)} />;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Tạo Video bằng AI</h2>
      <p className="text-gray-600 mb-6">Làm cho các khái niệm trở nên sống động! Mô tả một cảnh để tạo một video ngắn. Bạn cũng có thể cung cấp một hình ảnh bắt đầu.</p>

      <div className="space-y-4">
        <div className="w-full">
            <label htmlFor="video-image-upload" className="cursor-pointer block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors">
                <input id="video-image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                {previewUrl ? (
                     <img src={previewUrl} alt="Upload preview" className="max-h-48 mx-auto rounded-md shadow-sm"/>
                ) : (
                    <div className="flex flex-col items-center text-gray-500">
                         <UploadCloud className="w-12 h-12 mb-2" />
                         <span className="font-medium">Thêm ảnh bắt đầu (không bắt buộc)</span>
                         <span className="text-xs">PNG, JPG, WEBP</span>
                    </div>
                )}
            </label>
         </div>

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-1">
            Mô tả Video
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="VD: Video tua nhanh quá trình một bông hoa nở, phong cách điện ảnh"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
        >
          {isLoading ? <Spinner /> : <><Video className="mr-2 h-4 w-4"/> Tạo Video</>}
        </button>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {isLoading && (
            <div className="text-center text-gray-600 p-4 bg-gray-100 rounded-lg">
                <p className="font-semibold text-lg">{loadingMessage}</p>
                <p className="text-sm mt-1">Tạo video là một quá trình phức tạp và có thể mất vài phút.</p>
            </div>
        )}

        {videoUrl && (
            <div className="mt-8 border-t pt-6">
                <h3 className="text-xl font-bold text-center mb-4">Video của bạn đã sẵn sàng!</h3>
                <video src={videoUrl} controls autoPlay loop className="rounded-lg shadow-lg mx-auto w-full"></video>
                <a 
                    href={videoUrl} 
                    download={`ai-video-${Date.now()}.mp4`}
                    className="mt-4 w-full text-center block px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
                >
                    Tải Video
                </a>
            </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;