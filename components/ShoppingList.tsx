import React, { useState } from 'react';
import { ShoppingListItem } from '../types';
import { Icons } from '../constants';

interface ShoppingListProps {
  items: ShoppingListItem[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (name: string) => void;
}

const ShoppingList: React.FC<ShoppingListProps> = ({ items, onToggle, onDelete, onAdd }) => {
  const [newItemName, setNewItemName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    onAdd(newItemName.trim());
    setNewItemName('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
       <div className="bg-white px-4 py-4 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Список покупок</h1>
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={e => setNewItemName(e.target.value)}
              placeholder="Что купить?"
              className="flex-1 bg-slate-100 border-none rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button 
              type="submit"
              className="bg-emerald-500 text-white p-2 rounded-lg hover:bg-emerald-600 transition-colors"
            >
              <Icons.Plus className="w-5 h-5" />
            </button>
          </form>
       </div>

       <div className="flex-1 overflow-y-auto p-4 space-y-2 pb-24">
          {items.length === 0 ? (
            <div className="text-center py-20 opacity-50">
              <Icons.List className="w-24 h-24 mx-auto mb-4 text-slate-300" />
              <p className="text-lg font-medium text-slate-600">Список пуст</p>
            </div>
          ) : (
             items.map(item => (
               <div 
                 key={item.id}
                 className={`group flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100 shadow-sm transition-all ${item.checked ? 'opacity-60 bg-slate-50' : ''}`}
               >
                 <label className="flex items-center gap-3 flex-1 cursor-pointer">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
                      {item.checked && <Icons.Check className="w-4 h-4 text-white" />}
                    </div>
                    <input 
                      type="checkbox" 
                      checked={item.checked} 
                      onChange={() => onToggle(item.id)} 
                      className="hidden" 
                    />
                    <span className={`text-slate-800 ${item.checked ? 'line-through text-slate-400' : ''}`}>
                      {item.name}
                    </span>
                 </label>
                 <button 
                   onClick={() => onDelete(item.id)}
                   className="p-2 text-slate-300 hover:text-red-500 rounded-full"
                 >
                   <Icons.Trash className="w-4 h-4" />
                 </button>
               </div>
             ))
          )}
       </div>
    </div>
  );
};

export default ShoppingList;