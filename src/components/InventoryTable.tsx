import React, { useState } from 'react';
import { InventoryItem } from '../types/inventory';
import { Edit, Trash2, Plus, Package, ArrowUpDown } from 'lucide-react';

interface InventoryTableProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onMovement: (item: InventoryItem) => void;
  onDelete: (itemId: string) => void;
  userRole: string;
}

type SortField = keyof InventoryItem;
type SortDirection = 'asc' | 'desc';

const InventoryTable: React.FC<InventoryTableProps> = ({
  items,
  onEdit,
  onMovement,
  onDelete,
  userRole
}) => {
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedItems = [...items].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  const getStatusBadge = (status: string) => {
    const badges = {
      'moving': 'bg-green-100 text-green-800 border-green-200',
      'slow-moving': 'bg-orange-100 text-orange-800 border-orange-200',
      'non-moving': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'critical': 'bg-red-100 text-red-800 border-red-200'
    };
    
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const SortButton: React.FC<{ field: SortField; children: React.ReactNode }> = ({ field, children }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-2 text-left transition-all hover:text-indigo-600 group ${
        sortField === field ? 'text-indigo-600 font-medium' : ''
      }`}
    >
      <span>{children}</span>
      <ArrowUpDown className={`h-4 w-4 transition-transform group-hover:scale-110 ${
        sortField === field ? 'text-indigo-600' : 'text-gray-400'
      } ${sortDirection === 'desc' && sortField === field ? 'rotate-180' : ''}`} />
    </button>
  );

  if (items.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-xl p-12 text-center border border-gray-100">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Package className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-gray-500 text-lg">No inventory items found.</p>
        <p className="text-gray-400 text-sm mt-2">Add items to see them listed here.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-xl overflow-hidden border border-gray-100">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gradient-to-br from-gray-50 to-gray-100/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider first:rounded-tl-xl">
                <SortButton field="name">Item Name</SortButton>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortButton field="category">Category</SortButton>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Beginning Inventory
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pull-out
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Incoming
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortButton field="balanceBox">Balance</SortButton>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortButton field="status">Status</SortButton>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortButton field="estimatedDaysRemaining">Days Remaining</SortButton>
              </th>
              {userRole !== 'viewer' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedItems.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-gray-50/50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900 mb-0.5">{item.name}</div>
                  <div className="text-xs text-gray-500">ID: {item.id.slice(0, 8)}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {item.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">BOX</span>
                      <span className="text-sm font-medium text-gray-900">{item.beginningInventoryBox}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">PCS</span>
                      <span className="text-sm font-medium text-gray-900">{item.beginningInventoryPcs}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">BOX</span>
                      <span className="text-sm font-medium text-red-600">{item.pullOutBox}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">PCS</span>
                      <span className="text-sm font-medium text-red-600">{item.pullOutPcs}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">BOX</span>
                      <span className="text-sm font-medium text-green-600">{item.incomingBox}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">PCS</span>
                      <span className="text-sm font-medium text-green-600">{item.incomingPcs}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">BOX</span>
                      <span className="text-sm font-bold text-gray-900">{item.balanceBox}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">PCS</span>
                      <span className="text-sm font-bold text-gray-900">{item.balancePcs}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${getStatusBadge(item.status)}`}>
                    {item.status.replace('-', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${
                      item.estimatedDaysRemaining <= 7 ? 'bg-red-400' :
                      item.estimatedDaysRemaining <= 14 ? 'bg-yellow-400' :
                      'bg-green-400'
                    }`} />
                    <span className="text-sm font-medium text-gray-900">
                      {item.estimatedDaysRemaining} days
                    </span>
                  </div>
                </td>
                {userRole !== 'viewer' && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onMovement(item)}
                        className="inline-flex items-center justify-center w-8 h-8 text-blue-600 hover:text-white hover:bg-blue-600 rounded-lg transition-all"
                        title="Add Movement"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onEdit(item)}
                        className="inline-flex items-center justify-center w-8 h-8 text-indigo-600 hover:text-white hover:bg-indigo-600 rounded-lg transition-all"
                        title="Edit Item"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {userRole === 'admin' && (
                        <button
                          onClick={() => onDelete(item.id)}
                          className="inline-flex items-center justify-center w-8 h-8 text-red-600 hover:text-white hover:bg-red-600 rounded-lg transition-all"
                          title="Delete Item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;