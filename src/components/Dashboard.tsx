import React, { useState, useEffect } from 'react';
import { User } from '../types/auth';
import { InventoryItem, InventoryStats } from '../types/inventory';
import Header from './Header';
import StatsCards from './StatsCards';
import InventoryTable from './InventoryTable';
import ItemModal from './ItemModal';
import MovementModal from './MovementModal';
import { calculateItemStatus, generateMockData } from '../utils/inventoryUtils';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<InventoryStats>({
    totalItems: 0,
    criticalItems: 0,
    nonMovingItems: 0,
    slowMovingItems: 0,
    movingItems: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  useEffect(() => {
    // Load data from localStorage or generate mock data
    const savedItems = localStorage.getItem('inventoryItems');
    if (savedItems) {
      const parsedItems = JSON.parse(savedItems);
      setItems(parsedItems);
    } else {
      const mockData = generateMockData();
      setItems(mockData);
      localStorage.setItem('inventoryItems', JSON.stringify(mockData));
    }
  }, []);

  useEffect(() => {
    // Calculate stats whenever items change
    const newStats: InventoryStats = {
      totalItems: items.length,
      criticalItems: items.filter(item => item.status === 'critical').length,
      nonMovingItems: items.filter(item => item.status === 'non-moving').length,
      slowMovingItems: items.filter(item => item.status === 'slow-moving').length,
      movingItems: items.filter(item => item.status === 'moving').length
    };
    setStats(newStats);
  }, [items]);

  const handleSaveItem = (itemData: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'balanceBox' | 'balancePcs' | 'status' | 'averageUsage' | 'estimatedDaysRemaining'>) => {
    const now = new Date().toISOString();
    
    if (selectedItem) {
      // Update existing item
      const updatedItem: InventoryItem = {
        ...selectedItem,
        ...itemData,
        balanceBox: itemData.beginningInventoryBox + itemData.incomingBox - itemData.pullOutBox,
        balancePcs: itemData.beginningInventoryPcs + itemData.incomingPcs - itemData.pullOutPcs,
        updatedAt: now,
        status: calculateItemStatus({
          ...selectedItem,
          ...itemData,
          balanceBox: itemData.beginningInventoryBox + itemData.incomingBox - itemData.pullOutBox,
          balancePcs: itemData.beginningInventoryPcs + itemData.incomingPcs - itemData.pullOutPcs,
        }),
        averageUsage: Math.max(1, Math.round((itemData.pullOutBox + itemData.pullOutPcs) / 30)),
        estimatedDaysRemaining: Math.round((itemData.beginningInventoryBox + itemData.incomingBox - itemData.pullOutBox + itemData.beginningInventoryPcs + itemData.incomingPcs - itemData.pullOutPcs) / Math.max(1, (itemData.pullOutBox + itemData.pullOutPcs) / 30))
      };
      
      const updatedItems = items.map(item => item.id === selectedItem.id ? updatedItem : item);
      setItems(updatedItems);
      localStorage.setItem('inventoryItems', JSON.stringify(updatedItems));
    } else {
      // Create new item
      const newItem: InventoryItem = {
        id: Date.now().toString(),
        ...itemData,
        balanceBox: itemData.beginningInventoryBox + itemData.incomingBox - itemData.pullOutBox,
        balancePcs: itemData.beginningInventoryPcs + itemData.incomingPcs - itemData.pullOutPcs,
        createdAt: now,
        updatedAt: now,
        lastMovementDate: now,
        status: 'moving' as const,
        averageUsage: Math.max(1, Math.round((itemData.pullOutBox + itemData.pullOutPcs) / 30)),
        estimatedDaysRemaining: Math.round((itemData.beginningInventoryBox + itemData.incomingBox - itemData.pullOutBox + itemData.beginningInventoryPcs + itemData.incomingPcs - itemData.pullOutPcs) / Math.max(1, (itemData.pullOutBox + itemData.pullOutPcs) / 30))
      };
      
      newItem.status = calculateItemStatus(newItem);
      
      const updatedItems = [...items, newItem];
      setItems(updatedItems);
      localStorage.setItem('inventoryItems', JSON.stringify(updatedItems));
    }
    
    setShowItemModal(false);
    setSelectedItem(null);
  };

  const handleMovement = (itemId: string, type: 'pull-out' | 'incoming', box: number, pcs: number) => {
    const updatedItems = items.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item };
        
        if (type === 'pull-out') {
          updatedItem.pullOutBox += box;
          updatedItem.pullOutPcs += pcs;
        } else {
          updatedItem.incomingBox += box;
          updatedItem.incomingPcs += pcs;
        }
        
        updatedItem.balanceBox = updatedItem.beginningInventoryBox + updatedItem.incomingBox - updatedItem.pullOutBox;
        updatedItem.balancePcs = updatedItem.beginningInventoryPcs + updatedItem.incomingPcs - updatedItem.pullOutPcs;
        updatedItem.lastMovementDate = new Date().toISOString();
        updatedItem.status = calculateItemStatus(updatedItem);
        updatedItem.averageUsage = Math.max(1, Math.round((updatedItem.pullOutBox + updatedItem.pullOutPcs) / 30));
        updatedItem.estimatedDaysRemaining = Math.round((updatedItem.balanceBox + updatedItem.balancePcs) / updatedItem.averageUsage);
        
        return updatedItem;
      }
      return item;
    });
    
    setItems(updatedItems);
    localStorage.setItem('inventoryItems', JSON.stringify(updatedItems));
    setShowMovementModal(false);
    setSelectedItem(null);
  };

  const handleDeleteItem = (itemId: string) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    setItems(updatedItems);
    localStorage.setItem('inventoryItems', JSON.stringify(updatedItems));
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = [...new Set(items.map(item => item.category))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-indigo-50">
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
      
      <Header 
        user={user}
        onLogout={onLogout}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterStatus={filterStatus}
        onStatusFilterChange={setFilterStatus}
        filterCategory={filterCategory}
        onCategoryFilterChange={setFilterCategory}
        categories={categories}
        items={items}
      />
      
      <main className="relative max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        <StatsCards stats={stats} />
        
        <div className="bg-white/60 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 p-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                Inventory Items
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {filteredItems.length} items • Last updated {new Date().toLocaleDateString()}
              </p>
            </div>
            {user.role !== 'viewer' && (
              <button
                onClick={() => setShowItemModal(true)}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-2.5 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all font-medium shadow-md hover:shadow-xl active:scale-95 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Item
              </button>
            )}
          </div>
          
          <InventoryTable
            items={filteredItems}
            onEdit={(item) => {
              setSelectedItem(item);
              setShowItemModal(true);
            }}
            onMovement={(item) => {
              setSelectedItem(item);
              setShowMovementModal(true);
            }}
            onDelete={handleDeleteItem}
            userRole={user.role}
          />
        </div>
      </main>

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/10 to-purple-50/10 opacity-50"></div>
      </div>

      {(showItemModal || (showMovementModal && selectedItem)) && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                if (showItemModal) {
                  setShowItemModal(false);
                  setSelectedItem(null);
                }
                if (showMovementModal) {
                  setShowMovementModal(false);
                  setSelectedItem(null);
                }
              }
            }}
          />
          
          <div className="fixed inset-0 overflow-y-auto">
            <div className="min-h-full flex items-center justify-center p-4">
              {showItemModal && (
                <ItemModal
                  item={selectedItem}
                  onSave={handleSaveItem}
                  onClose={() => {
                    setShowItemModal(false);
                    setSelectedItem(null);
                  }}
                />
              )}

              {showMovementModal && selectedItem && (
                <MovementModal
                  item={selectedItem}
                  onMovement={handleMovement}
                  onClose={() => {
                    setShowMovementModal(false);
                    setSelectedItem(null);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;