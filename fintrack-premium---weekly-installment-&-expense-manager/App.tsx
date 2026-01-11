
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  Settings as SettingsIcon, 
  Plus, 
  TrendingUp, 
  TrendingDown,
  Download
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Customers from './components/Customers';
import Expenses from './components/Expenses';
import Settings from './components/Settings';
import { db } from './db';
import { UserSettings } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'expenses' | 'settings'>('dashboard');
  const [adminName, setAdminName] = useState<string>('Administrator');

  useEffect(() => {
    const savedName = localStorage.getItem('adminName');
    if (savedName) setAdminName(savedName);
  }, []);

  const handleUpdateName = (name: string) => {
    setAdminName(name);
    localStorage.setItem('adminName', name);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'customers': return <Customers />;
      case 'expenses': return <Expenses />;
      case 'settings': return <Settings adminName={adminName} onUpdateName={handleUpdateName} />;
      default: return <Dashboard />;
    }
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="min-h-screen bg-[#050a15] text-slate-200 pb-24 md:pb-0 md:pl-20">
      {/* Top Header */}
      <header className="p-6 md:p-8 flex justify-between items-center sticky top-0 z-10 bg-[#050a15]/80 backdrop-blur-md border-b border-white/5">
        <div>
          <h2 className="text-slate-400 text-sm font-medium">{getTimeGreeting()},</h2>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">
            {adminName}
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <div className="glass px-4 py-2 rounded-full text-xs font-semibold text-blue-400 border-blue-500/30">
            Premium Mode
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        {renderContent()}
      </main>

      {/* Navigation (Mobile Bottom / Desktop Side) */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-white/10 md:left-0 md:top-0 md:bottom-0 md:w-20 md:h-full md:border-r md:border-t-0 z-30 flex md:flex-col justify-around md:justify-center items-center gap-2 md:gap-8 px-4">
        <div className="hidden md:block absolute top-8 left-0 right-0 text-center">
          <div className="w-10 h-10 bg-blue-600 rounded-xl mx-auto flex items-center justify-center electric-glow">
            <TrendingUp size={24} className="text-white" />
          </div>
        </div>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex flex-col md:flex-row items-center justify-center p-3 rounded-2xl transition-all duration-300 group ${
                isActive ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon size={24} className={isActive ? 'scale-110' : ''} />
              <span className={`text-[10px] mt-1 md:hidden font-medium ${isActive ? 'text-blue-400' : ''}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="hidden md:block absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default App;
