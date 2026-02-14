import React, { useRef, useState } from 'react';
import { analyzeImage } from '../services/geminiService';
import { Icons } from '../constants';
import { InventoryItem } from '../types';

interface CameraCaptureProps {
  onItemsFound: (items: Omit<InventoryItem, 'id' | 'addedAt'>[]) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onItemsFound, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'fridge' | 'receipt'>('fridge');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64String = (reader.result as string).split(',')[1];
        const items = await analyzeImage(base64String, mode);
        onItemsFound(items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Произошла ошибка при распознавании.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerCamera = (selectedMode: 'fridge' | 'receipt') => {
    setMode(selectedMode);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in duration-300">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h3 className="text-xl font-semibold text-slate-800">ИИ анализирует...</h3>
        <p className="text-slate-500 mt-2">Распознаем продукты, определяем категории и количество.</p>
        <p className="text-sm text-slate-400 mt-4 italic">Это может занять несколько секунд</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white animate-in slide-in-from-bottom duration-300">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Добавить продукты</h2>
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-800 p-2">
          ✕
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        <div className="w-full max-w-sm">
          <button
            onClick={() => triggerCamera('fridge')}
            className="w-full group relative flex flex-col items-center p-8 bg-blue-50 hover:bg-blue-100 border-2 border-dashed border-blue-200 rounded-2xl transition-all active:scale-95"
          >
            <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
              <Icons.Fridge className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-blue-900">Фото холодильника</h3>
            <p className="text-sm text-blue-700 text-center mt-1">
              Сфотографируй открытые полки или морозилку. ИИ найдет продукты сам.
            </p>
          </button>
        </div>

        <div className="w-full max-w-sm">
          <button
            onClick={() => triggerCamera('receipt')}
            className="w-full group relative flex flex-col items-center p-8 bg-emerald-50 hover:bg-emerald-100 border-2 border-dashed border-emerald-200 rounded-2xl transition-all active:scale-95"
          >
            <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
              <Icons.Camera className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-emerald-900">Сканировать чек</h3>
            <p className="text-sm text-emerald-700 text-center mt-1">
              Сфотографируй чек из магазина. Мы добавим все покупки автоматически.
            </p>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg w-full max-w-sm text-sm border border-red-100">
            {error}
          </div>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default CameraCapture;