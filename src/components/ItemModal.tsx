import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types/inventory';
import { X } from 'lucide-react';

interface ItemModalProps {
  item?: InventoryItem | null;
  onSave: (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'balanceBox' | 'balancePcs' | 'status' | 'averageUsage' | 'estimatedDaysRemaining'>) => void;
  onClose: () => void;
}

const ItemModal: React.FC<ItemModalProps> = ({ item, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    beginningInventoryBox: 0,
    beginningInventoryPcs: 0,
    pullOutBox: 0,
    pullOutPcs: 0,
    incomingBox: 0,
    incomingPcs: 0,
    threshold: 10,
    lastMovementDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        category: item.category,
        beginningInventoryBox: item.beginningInventoryBox,
        beginningInventoryPcs: item.beginningInventoryPcs,
        pullOutBox: item.pullOutBox,
        pullOutPcs: item.pullOutPcs,
        incomingBox: item.incomingBox,
        incomingPcs: item.incomingPcs,
        threshold: item.threshold,
        lastMovementDate: item.lastMovementDate.split('T')[0]
      });
    }
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      lastMovementDate: formData.lastMovementDate + 'T00:00:00.000Z'
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Box') || name.includes('Pcs') || name === 'threshold' 
        ? parseInt(value) || 0 
        : value
    }));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4">
      <div className="relative bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl mx-auto my-auto">
      <div className="flex justify-between items-center p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          {item ? 'Edit Item' : 'Add New Item'}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Item Name *
            </label>
            <input
              type="text"
              name="name"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <input
              type="text"
              name="category"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.category}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beginning Inventory (Box)
            </label>
            <input
              type="number"
              name="beginningInventoryBox"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.beginningInventoryBox}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beginning Inventory (PCS)
            </label>
            <input
              type="number"
              name="beginningInventoryPcs"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.beginningInventoryPcs}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pull-out (Box)
            </label>
            <input
              type="number"
              name="pullOutBox"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.pullOutBox}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pull-out (PCS)
            </label>
            <input
              type="number"
              name="pullOutPcs"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.pullOutPcs}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Incoming (Box)
            </label>
            <input
              type="number"
              name="incomingBox"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.incomingBox}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Incoming (PCS)
            </label>
            <input
              type="number"
              name="incomingPcs"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.incomingPcs}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Critical Threshold
            </label>
            <input
              type="number"
              name="threshold"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.threshold}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Movement Date
            </label>
            <input
              type="date"
              name="lastMovementDate"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={formData.lastMovementDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {item ? 'Update Item' : 'Add Item'}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default ItemModal;