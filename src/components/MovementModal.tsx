import React, { useState } from 'react';
import { InventoryItem } from '../types/inventory';
import { X } from 'lucide-react';

interface MovementModalProps {
  item: InventoryItem;
  onMovement: (itemId: string, type: 'pull-out' | 'incoming', box: number, pcs: number) => void;
  onClose: () => void;
}

const MovementModal: React.FC<MovementModalProps> = ({ item, onMovement, onClose }) => {
  const [movementType, setMovementType] = useState<'pull-out' | 'incoming'>('pull-out');
  const [box, setBox] = useState(0);
  const [pcs, setPcs] = useState(0);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (box === 0 && pcs === 0) {
      alert('Please enter at least one quantity (Box or PCS)');
      return;
    }
    onMovement(item.id, movementType, box, pcs);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Record Movement - {item.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Movement Type
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="movementType"
                  value="pull-out"
                  checked={movementType === 'pull-out'}
                  onChange={(e) => setMovementType(e.target.value as 'pull-out' | 'incoming')}
                  className="mr-2"
                />
                <span className="text-red-600">Pull-out</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="movementType"
                  value="incoming"
                  checked={movementType === 'incoming'}
                  onChange={(e) => setMovementType(e.target.value as 'pull-out' | 'incoming')}
                  className="mr-2"
                />
                <span className="text-green-600">Incoming</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Box Quantity
              </label>
              <input
                type="number"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={box}
                onChange={(e) => setBox(parseInt(e.target.value) || 0)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                PCS Quantity
              </label>
              <input
                type="number"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={pcs}
                onChange={(e) => setPcs(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this movement..."
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p className="text-sm text-gray-600">
              Current Balance: <span className="font-medium">{item.balanceBox} Box, {item.balancePcs} PCS</span>
            </p>
            {(box > 0 || pcs > 0) && (
              <p className="text-sm text-gray-600 mt-1">
                New Balance: <span className="font-medium">
                  {movementType === 'pull-out' 
                    ? Math.max(0, item.balanceBox - box)
                    : item.balanceBox + box
                  } Box, {
                  movementType === 'pull-out'
                    ? Math.max(0, item.balancePcs - pcs)
                    : item.balancePcs + pcs
                  } PCS
                </span>
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-white rounded-lg transition-colors ${
                movementType === 'pull-out'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              Record {movementType === 'pull-out' ? 'Pull-out' : 'Incoming'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MovementModal;