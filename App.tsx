import React, { useState, useEffect } from 'react';
import { InventoryItem, ShoppingListItem, ViewState } from './types';
import InventoryView from './components/InventoryView';
import CameraCapture from './components/CameraCapture';
import ShoppingList from './components/ShoppingList';
import ItemEditor from './components/ItemEditor';
import RecipeModal from './components/RecipeModal';
import { Icons } from './constants';
import { suggestRecipe } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [view, setView] = useState<ViewState>('inventory');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  
  // Modals
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [recipeResult, setRecipeResult] = useState<string | null>(null);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedInv = localStorage.getItem('fridge_inventory');
    const savedShop = localStorage.getItem('fridge_shopping');
    if (savedInv) setInventory(JSON.parse(savedInv));
    if (savedShop) setShoppingList(JSON.parse(savedShop));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('fridge_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('fridge_shopping', JSON.stringify(shoppingList));
  }, [shoppingList]);

  // Inventory Handlers
  const handleAddItem = (newItem: Omit<InventoryItem, 'id' | 'addedAt'>) => {
    const item: InventoryItem = {
      ...newItem,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      addedAt: Date.now(),
    };
    setInventory(prev => [item, ...prev]);
  };

  const handleUpdateItem = (updatedPart: Omit<InventoryItem, 'id' | 'addedAt'>) => {
    if (!editingItem) return;
    setInventory(prev => prev.map(item => 
      item.id === editingItem.id ? { ...item, ...updatedPart } : item
    ));
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    // Immediate delete for better UX
    setInventory(prev => prev.filter(i => i.id !== id));
  };

  const handleDeleteAll = () => {
    if (inventory.length === 0) return;
    // Removed confirm dialog to ensure button works reliably on all devices
    setInventory([]);
  };

  const handleDeleteCategory = (category: string) => {
    // Removed confirm dialog to ensure button works reliably on all devices
    setInventory(prev => prev.filter(i => (i.category || 'Разное') !== category));
  };

  const handleAddToCart = (item: InventoryItem) => {
    // Add to shopping list
    const newItem: ShoppingListItem = {
      id: Date.now().toString(),
      name: item.name,
      checked: false
    };
    setShoppingList(prev => [newItem, ...prev]);
    
    // Remove from inventory
    setInventory(prev => prev.filter(i => i.id !== item.id));
  };

  // Bulk add from camera
  const handleItemsFound = (items: Omit<InventoryItem, 'id' | 'addedAt'>[]) => {
    const newItems = items.map(i => ({
      ...i,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9) + i.name,
      addedAt: Date.now()
    }));
    setInventory(prev => [...newItems, ...prev]);
    setView('inventory');
  };

  // Shopping List Handlers
  const handleAddShoppingItem = (name: string) => {
    const newItem: ShoppingListItem = {
      id: Date.now().toString(),
      name,
      checked: false
    };
    setShoppingList(prev => [newItem, ...prev]);
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const handleDeleteShoppingItem = (id: string) => {
    setShoppingList(prev => prev.filter(i => i.id !== id));
  };

  // Recipe
  const handleSuggestRecipe = async () => {
    if (inventory.length === 0) {
      alert("Сначала добавьте продукты в холодильник!");
      return;
    }
    setIsGeneratingRecipe(true);
    const result = await suggestRecipe(inventory);
    setRecipeResult(result);
    setIsGeneratingRecipe(false);
  };

  // Render Content
  const renderContent = () => {
    switch (view) {
      case 'inventory':
        return (
          <InventoryView
            items={inventory}
            onAddItem={() => setIsAddingItem(true)}
            onDeleteItem={handleDeleteItem}
            onDeleteAll={handleDeleteAll}
            onDeleteCategory={handleDeleteCategory}
            onEditItem={setEditingItem}
            onAddToCart={handleAddToCart}
            onSuggestRecipe={handleSuggestRecipe}
          />
        );
      case 'camera':
        return (
          <CameraCapture
            onItemsFound={handleItemsFound}
            onCancel={() => setView('inventory')}
          />
        );
      case 'shopping_list':
        return (
          <ShoppingList
            items={shoppingList}
            onAdd={handleAddShoppingItem}
            onDelete={handleDeleteShoppingItem}
            onToggle={handleToggleShoppingItem}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 w-full max-w-md mx-auto bg-slate-50 flex flex-col shadow-2xl overflow-hidden font-sans">
      
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative w-full">
        {renderContent()}
      </div>

      {/* Bottom Navigation */}
      {view !== 'camera' && (
        <div className="bg-white border-t border-slate-200 h-20 px-6 flex justify-between items-center z-30 pb-2 shrink-0 w-full">
          <button 
            onClick={() => setView('inventory')}
            className={`flex flex-col items-center gap-1 p-2 transition-colors ${view === 'inventory' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Icons.Fridge className="w-6 h-6" />
            <span className="text-xs font-medium">Холодильник</span>
          </button>

          <button 
            onClick={() => setView('camera')}
            className="flex flex-col items-center justify-center -mt-8 bg-blue-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-blue-700 hover:scale-105 transition-all"
          >
            <Icons.Camera className="w-7 h-7" />
          </button>

          <button 
            onClick={() => setView('shopping_list')}
            className={`flex flex-col items-center gap-1 p-2 transition-colors ${view === 'shopping_list' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Icons.List className="w-6 h-6" />
            <span className="text-xs font-medium">Список</span>
          </button>
        </div>
      )}

      {/* Manual Item Editors */}
      {isAddingItem && (
        <ItemEditor 
          onSave={handleAddItem} 
          onClose={() => setIsAddingItem(false)} 
        />
      )}
      
      {editingItem && (
        <ItemEditor 
          item={editingItem}
          onSave={handleUpdateItem} 
          onClose={() => setEditingItem(null)} 
        />
      )}

      {/* Recipe Loading Overlay */}
      {isGeneratingRecipe && (
         <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center animate-bounce-custom">
               <Icons.Chef className="w-12 h-12 text-blue-600 mb-3 animate-pulse" />
               <p className="font-semibold text-slate-800">Шеф думает...</p>
            </div>
         </div>
      )}

      {/* Recipe Result */}
      {recipeResult && (
        <RecipeModal 
          recipe={recipeResult} 
          onClose={() => setRecipeResult(null)} 
        />
      )}

    </div>
  );
};

export default App;