export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  beginningInventoryBox: number;
  beginningInventoryPcs: number;
  pullOutBox: number;
  pullOutPcs: number;
  incomingBox: number;
  incomingPcs: number;
  balanceBox: number;
  balancePcs: number;
  threshold: number;
  averageUsage: number;
  estimatedDaysRemaining: number;
  status: 'moving' | 'slow-moving' | 'non-moving' | 'critical';
  lastMovementDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Movement {
  id: string;
  itemId: string;
  type: 'pull-out' | 'incoming';
  box: number;
  pcs: number;
  date: string;
  notes?: string;
}

export interface InventoryStats {
  totalItems: number;
  criticalItems: number;
  nonMovingItems: number;
  slowMovingItems: number;
  movingItems: number;
}