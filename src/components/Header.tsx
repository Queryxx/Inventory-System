import React, { useState } from 'react';
import { User } from '../types/auth';
import { InventoryItem } from '../types/inventory';
import { 
  Package, Search, Filter, Download, LogOut, Bell, Settings, 
  ChevronDown, User as UserIcon, AlertCircle, Box, Check,
  Clock, Trash2, Activity
} from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'info' | 'success';
  time: string;
  read: boolean;
}
import { exportToCSV } from '../utils/exportUtils';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterStatus: string;
  onStatusFilterChange: (value: string) => void;
  filterCategory: string;
  onCategoryFilterChange: (value: string) => void;
  categories: string[];
  items: InventoryItem[];
}

const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  searchTerm,
  onSearchChange,
  filterStatus,
  onStatusFilterChange,
  filterCategory,
  onCategoryFilterChange,
  categories,
  items
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [notificationSound, setNotificationSound] = useState(true);
  const [autoExport, setAutoExport] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [notifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Low Stock Alert',
      message: 'Item "Printer Paper" is running low on stock.',
      type: 'alert',
      time: '5 minutes ago',
      read: false
    },
    {
      id: '2',
      title: 'New Item Added',
      message: 'Successfully added "HP Ink Cartridge" to inventory.',
      type: 'success',
      time: '1 hour ago',
      read: false
    },
    {
      id: '3',
      title: 'Stock Movement',
      message: 'Large movement detected in "Office Chairs" inventory.',
      type: 'info',
      time: '2 hours ago',
      read: true
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleExport = () => {
    exportToCSV(items);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'success':
        return <Check className="h-5 w-5 text-green-500" />;
      case 'info':
        return <Activity className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold flex items-center gap-1">
                Student Government
                <span className="text-indigo-600">Inventory</span>
              </h1>
              <p className="text-sm text-gray-600 flex items-center gap-1 mt-0.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500"></span>
                Welcome back, {user.name}
              </p>
            </div>
          </div>
          
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search items..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Filter className="h-4 w-4 text-gray-500 absolute right-2 top-1/2 transform -translate-y-1/2" />
                <select
                  className="pl-3 pr-8 py-2 text-sm bg-white border border-gray-200 rounded-lg appearance-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  value={filterStatus}
                  onChange={(e) => onStatusFilterChange(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="moving">Moving</option>
                  <option value="slow-moving">Slow Moving</option>
                  <option value="non-moving">Non Moving</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="relative">
                <Filter className="h-4 w-4 text-gray-500 absolute right-2 top-1/2 transform -translate-y-1/2" />
                <select
                  className="pl-3 pr-8 py-2 text-sm bg-white border border-gray-200 rounded-lg appearance-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  value={filterCategory}
                  onChange={(e) => onCategoryFilterChange(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors"
              >
                <Download className="h-4 w-4" />
                Export
              </button>

              <div className="flex items-center gap-2 ml-2">
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
                      <div className="p-4 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                          <span className="text-xs text-gray-500">{unreadCount} unread</span>
                        </div>
                      </div>

                      <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
                        {notifications.map(notification => (
                          <div 
                            key={notification.id}
                            className={`p-4 hover:bg-gray-50 transition-colors ${
                              !notification.read ? 'bg-indigo-50/50' : ''
                            }`}
                          >
                            <div className="flex gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900">
                                  {notification.title}
                                </p>
                                <p className="text-sm text-gray-500 mt-0.5">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {notification.time}
                                </p>
                              </div>
                              <button
                                className="text-gray-400 hover:text-red-500 transition-colors"
                                title="Delete notification"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 border-t border-gray-100 bg-gray-50">
                        <button 
                          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium w-full text-center"
                        >
                          View all notifications
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="relative">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Settings className="h-5 w-5" />
                  </button>

                  {showSettings && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="text-sm font-semibold text-gray-900">Settings</h3>
                      </div>

                      <div className="p-4 space-y-4">
                        {/* Theme Setting */}
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Dark Mode</p>
                            <p className="text-xs text-gray-500">Switch between light and dark theme</p>
                          </div>
                          <button
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>

                        {/* Notification Sound Setting */}
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Notification Sound</p>
                            <p className="text-xs text-gray-500">Play sound for new notifications</p>
                          </div>
                          <button
                            onClick={() => setNotificationSound(!notificationSound)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              notificationSound ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              notificationSound ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>

                        {/* Auto Export Setting */}
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Auto Export</p>
                            <p className="text-xs text-gray-500">Daily automatic data export</p>
                          </div>
                          <button
                            onClick={() => setAutoExport(!autoExport)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              autoExport ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              autoExport ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>

                        {/* Compact View Setting */}
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Compact View</p>
                            <p className="text-xs text-gray-500">Reduce spacing in tables</p>
                          </div>
                          <button
                            onClick={() => setCompactView(!compactView)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              compactView ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              compactView ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>

                        {/* Account Settings Link */}
                        <button 
                          className="w-full mt-4 text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2"
                        >
                          <UserIcon className="h-4 w-4" />
                          Account Settings
                        </button>

                        {/* System Preferences Link */}
                        <button 
                          className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2"
                        >
                          <Settings className="h-4 w-4" />
                          System Preferences
                        </button>
                      </div>

                      <div className="p-4 bg-gray-50 border-t border-gray-100">
                        <button 
                          className="w-full text-sm text-gray-600 hover:text-gray-900"
                        >
                          Restore Default Settings
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                  <span className="px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 capitalize">
                    {user.role}
                  </span>
                  <div className="relative group">
                    <button
                      className="flex items-center gap-1 text-gray-700 hover:text-gray-900"
                    >
                      <UserIcon className="h-5 w-5" />
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <div className="absolute right-0 mt-2 w-48 py-2 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.role}</p>
                      </div>
                      <button
                        onClick={onLogout}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;