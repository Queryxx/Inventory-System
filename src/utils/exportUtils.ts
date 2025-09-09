import { InventoryItem } from '../types/inventory';

export const exportToCSV = (items: InventoryItem[]) => {
  const headers = [
    'ID',
    'Item Name',
    'Category',
    'Beginning Inventory (Box)',
    'Beginning Inventory (PCS)',
    'Pull-out (Box)',
    'Pull-out (PCS)',
    'Incoming (Box)',
    'Incoming (PCS)',
    'Balance (Box)',
    'Balance (PCS)',
    'Threshold',
    'Average Usage',
    'Estimated Days Remaining',
    'Status',
    'Last Movement Date',
    'Created At',
    'Updated At'
  ];

  const csvContent = [
    headers.join(','),
    ...items.map(item => [
      item.id,
      `"${item.name}"`,
      `"${item.category}"`,
      item.beginningInventoryBox,
      item.beginningInventoryPcs,
      item.pullOutBox,
      item.pullOutPcs,
      item.incomingBox,
      item.incomingPcs,
      item.balanceBox,
      item.balancePcs,
      item.threshold,
      item.averageUsage,
      item.estimatedDaysRemaining,
      `"${item.status}"`,
      `"${new Date(item.lastMovementDate).toLocaleDateString()}"`,
      `"${new Date(item.createdAt).toLocaleDateString()}"`,
      `"${new Date(item.updatedAt).toLocaleDateString()}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};