import { InventoryItem } from '../types/inventory';

export const calculateItemStatus = (item: InventoryItem): InventoryItem['status'] => {
  const totalBalance = item.balanceBox + item.balancePcs;
  const daysSinceMovement = Math.floor(
    (new Date().getTime() - new Date(item.lastMovementDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  // Critical: Below threshold
  if (totalBalance <= item.threshold) {
    return 'critical';
  }
  
  // Non-moving: No movement for 30+ days
  if (daysSinceMovement >= 30) {
    return 'non-moving';
  }
  
  // Slow-moving: Low stock but recent movement
  if (totalBalance <= item.threshold * 2 && daysSinceMovement < 30) {
    return 'slow-moving';
  }
  
  // Moving: Normal flow
  return 'moving';
};

export const generateMockData = (): InventoryItem[] => {
  const categories = ['Electronics', 'Office Supplies', 'Food & Beverages', 'Household Items', 'Clothing'];
  const itemNames = [
    'Laptop Computer', 'Wireless Mouse', 'Office Chair', 'Printer Paper',
    'Coffee Beans', 'Water Bottles', 'Hand Sanitizer', 'Face Masks',
    'T-Shirts', 'Jeans', 'Smartphones', 'Headphones', 'Notebooks',
    'Pens', 'Energy Drinks', 'Snack Bars', 'Cleaning Supplies',
    'Batteries', 'USB Cables', 'Markers'
  ];

  return itemNames.map((name, index) => {
    const beginningInventoryBox = Math.floor(Math.random() * 100) + 10;
    const beginningInventoryPcs = Math.floor(Math.random() * 500) + 50;
    const pullOutBox = Math.floor(Math.random() * 30);
    const pullOutPcs = Math.floor(Math.random() * 200);
    const incomingBox = Math.floor(Math.random() * 20);
    const incomingPcs = Math.floor(Math.random() * 100);
    const balanceBox = beginningInventoryBox + incomingBox - pullOutBox;
    const balancePcs = beginningInventoryPcs + incomingPcs - pullOutPcs;
    
    const item: InventoryItem = {
      id: (index + 1).toString(),
      name,
      category: categories[Math.floor(Math.random() * categories.length)],
      beginningInventoryBox,
      beginningInventoryPcs,
      pullOutBox,
      pullOutPcs,
      incomingBox,
      incomingPcs,
      balanceBox,
      balancePcs,
      threshold: Math.floor(Math.random() * 20) + 5,
      averageUsage: Math.max(1, Math.floor((pullOutBox + pullOutPcs) / 30)),
      estimatedDaysRemaining: 0,
      status: 'moving',
      lastMovementDate: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    item.estimatedDaysRemaining = Math.max(0, Math.floor((balanceBox + balancePcs) / item.averageUsage));
    item.status = calculateItemStatus(item);
    
    return item;
  });
};