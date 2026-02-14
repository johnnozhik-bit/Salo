import React from 'react';
import ReactMarkdown from 'react-markdown';

interface RecipeModalProps {
  recipe: string;
  onClose: () => void;
}

const RecipeModal: React.FC<RecipeModalProps> = ({ recipe, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
      <div 
        className="bg-white w-full max-w-lg h-[80vh] sm:h-auto sm:max-h-[80vh] sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-2xl shrink-0">
          <h2 className="text-xl font-bold text-slate-800">Идея от Шеф-ИИ</h2>
          <button onClick={onClose} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100 transition-colors">✕</button>
        </div>
        
        <div className="p-6 overflow-y-auto text-slate-700 leading-relaxed">
           <ReactMarkdown
             components={{
               h1: ({node, ...props}) => <h1 className="text-2xl font-bold text-slate-900 mb-4" {...props} />,
               h2: ({node, ...props}) => <h2 className="text-xl font-bold text-slate-800 mt-5 mb-3" {...props} />,
               h3: ({node, ...props}) => <h3 className="text-lg font-bold text-slate-800 mt-4 mb-2" {...props} />,
               p: ({node, ...props}) => <p className="mb-3" {...props} />,
               ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1" {...props} />,
               ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4 space-y-1" {...props} />,
               li: ({node, ...props}) => <li className="pl-1 marker:text-slate-400" {...props} />,
               strong: ({node, ...props}) => <strong className="font-semibold text-slate-900" {...props} />,
               em: ({node, ...props}) => <em className="text-slate-600 italic" {...props} />,
             }}
           >
             {recipe}
           </ReactMarkdown>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl shrink-0">
           <button onClick={onClose} className="w-full bg-slate-800 text-white py-3 rounded-xl font-medium hover:bg-slate-900 transition-colors shadow-md active:scale-[0.98]">
             Отлично, спасибо!
           </button>
        </div>
      </div>
    </div>
  );
};

export default RecipeModal;