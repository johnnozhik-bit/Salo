import React, { useMemo, useState } from 'react';
import { InventoryItem, Category } from '../types';
import { Icons, CATEGORY_COLORS } from '../constants';

interface InventoryViewProps {
  items: InventoryItem[];
  onDeleteItem: (id: string) => void;
  onEditItem: (item: InventoryItem) => void;
  onAddItem: () => void;
  onSuggestRecipe: () => void;
  onAddToCart: (item: InventoryItem) => void;
  onDeleteAll: () => void;
  onDeleteCategory: (category: string) => void;
}

const InventoryView: React.FC<InventoryViewProps> = ({ 
  items, 
  onDeleteItem, 
  onEditItem, 
  onAddItem, 
  onSuggestRecipe, 
  onAddToCart,
  onDeleteAll,
  onDeleteCategory
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Все');

  // Calculate counts for all categories
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 'Все': 0 };
    Object.values(Category).forEach(c => counts[c] = 0);
    
    items.forEach(item => {
      counts['Все']++;
      const cat = item.category || 'Разное';
      if (counts[cat] !== undefined) {
        counts[cat]++;
      } else {
        counts['Разное'] = (counts['Разное'] || 0) + 1;
      }
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'Все' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, activeCategory]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, InventoryItem[]> = {};
    const categoriesToShow = activeCategory === 'Все' 
      ? Object.values(Category) 
      : [activeCategory];

    categoriesToShow.forEach(cat => {
      groups[cat] = [];
    });

    filteredItems.forEach(item => {
      const cat = item.category || 'Разное';
      if (groups[cat]) {
        groups[cat].push(item);
      }
    });

    return groups;
  }, [filteredItems, activeCategory]);

  const getCategoryColorStyles = (cat: string, isActive: boolean) => {
    if (cat === 'Все') {
      return isActive 
        ? 'bg-slate-800 text-white border-slate-800' 
        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50';
    }

    const colorClass = CATEGORY_COLORS[cat] || 'bg-slate-100 text-slate-800 border-slate-200';
    
    if (isActive) {
        return `${colorClass} ring-2 ring-offset-1 ring-slate-300 font-bold shadow-sm`;
    }
    return 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 opacity-80 grayscale hover:grayscale-0';
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden w-full">
      {/* Header Area */}
      <div className="bg-white sticky top-0 z-20 shadow-sm pt-4 pb-0 shrink-0 w-full max-w-full">
        <div className="px-4 mb-3 flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Мой Холодильник</h1>
            {items.length > 0 && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteAll();
                }} 
                className="p-2 text-slate-300 hover:text-red-500 bg-slate-50 hover:bg-red-50 rounded-full transition-colors ml-1 touch-manipulation" 
                title="Очистить всё"
              >
                <Icons.Trash className="w-5 h-5" />
              </button>
            )}
          </div>
          <button 
            onClick={onSuggestRecipe}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-md hover:shadow-lg active:scale-95 transition-all touch-manipulation"
          >
            <Icons.Sparkles className="w-4 h-4" />
            <span>Шеф-ИИ</span>
          </button>
        </div>
        
        <div className="px-4 mb-3 w-full">
          <div className="relative w-full">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             </div>
             <input
              type="text"
              placeholder="Поиск продуктов..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-xl pl-9 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
             {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 touch-manipulation"
                >
                  ✕
                </button>
             )}
          </div>
        </div>

        {/* Categories Tabs - YouTube style horizontal scroll */}
        <div className="flex overflow-x-auto w-full pb-3 px-4 gap-2 no-scrollbar items-center touch-pan-x">
          <button
            onClick={() => setActiveCategory('Все')}
            className={`flex-none px-4 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap touch-manipulation ${getCategoryColorStyles('Все', activeCategory === 'Все')}`}
          >
            Все <span className="opacity-70 text-[10px] bg-black/10 px-1.5 py-0.5 rounded-full">{categoryCounts['Все']}</span>
          </button>
          {Object.values(Category).map(cat => (
             <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-none px-4 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap touch-manipulation ${getCategoryColorStyles(cat, activeCategory === cat)}`}
             >
               {cat}
               {categoryCounts[cat] > 0 && (
                 <span className="bg-white/50 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                   {categoryCounts[cat]}
                 </span>
               )}
             </button>
          ))}
        </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6 pb-24 min-h-0 w-full">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center opacity-50">
            <div className="bg-slate-200 p-6 rounded-full mb-4">
               <Icons.Fridge className="w-12 h-12 text-slate-400" />
            </div>
            <p className="text-lg font-medium text-slate-600">Холодильник пуст</p>
            <p className="text-sm text-slate-400 max-w-[200px]">Добавьте продукты, нажав кнопку +</p>
          </div>
        ) : filteredItems.length === 0 ? (
           <div className="text-center py-10 opacity-50">
              <p className="text-slate-500">Ничего не найдено</p>
           </div>
        ) : (
          Object.entries(groupedItems).map(([category, catItems]) => {
            const categoryItems = catItems as InventoryItem[];
            if (categoryItems.length === 0) return null;

            return (
              <div key={category} className="animate-in fade-in slide-in-from-bottom-2 duration-500 w-full">
                <div className="flex items-center justify-between mb-3 ml-1">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 flex-1">
                    {category}
                    <span className="h-px bg-slate-200 flex-1"></span>
                   </h3>
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       onDeleteCategory(category);
                     }}
                     className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors ml-2 touch-manipulation"
                     title={`Удалить все из ${category}`}
                   >
                     <Icons.Trash className="w-4 h-4" />
                   </button>
                </div>

                <div className="flex flex-col gap-3 w-full">
                  {categoryItems.map(item => (
                    <div 
                      key={item.id} 
                      className="group bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-slate-100 w-full max-w-full"
                    >
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 shadow-sm ${CATEGORY_COLORS[category] || 'bg-slate-100 text-slate-600'}`}>
                        {category.charAt(0)}
                      </div>

                      {/* Text Content - min-w-0 required for truncate to work in flex */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-800 text-sm leading-tight break-words">
                          {item.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                            {item.quantity} {item.unit}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center shrink-0 ml-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(item);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors touch-manipulation"
                        >
                           <Icons.ShoppingCart className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditItem(item);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors touch-manipulation"
                        >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteItem(item.id);
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors touch-manipulation"
                        >
                          <Icons.Trash className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FAB */}
      <button
        onClick={onAddItem}
        className="fixed bottom-24 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-600/30 flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all z-20 touch-manipulation"
      >
        <Icons.Plus className="w-7 h-7" />
      </button>
    </div>
  );
};

export default InventoryView;