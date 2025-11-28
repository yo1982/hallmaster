import React from 'react';
import { LayoutDashboard, CalendarPlus, Settings, Menu } from 'lucide-react';

interface NavbarProps {
  activeTab: 'book' | 'manage' | 'dashboard';
  setActiveTab: (tab: 'book' | 'manage' | 'dashboard') => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'book', label: 'Book a Hall', icon: CalendarPlus },
    { id: 'manage', label: 'Manage Booking', icon: Settings },
    { id: 'dashboard', label: 'Analytics', icon: LayoutDashboard },
  ] as const;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">H</div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">HallMaster</span>
            </div>
            
            <div className="hidden sm:ml-10 sm:flex sm:space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-2 px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-indigo-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center sm:hidden">
            <button className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
               <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu Placeholder - simplistic for this demo */}
      <div className="sm:hidden border-t border-gray-200 bg-gray-50 flex justify-around p-2">
         {navItems.map((item) => {
            const Icon = item.icon;
            return (
                <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`p-3 rounded-lg ${activeTab === item.id ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500'}`}
                >
                    <Icon className="w-5 h-5" />
                </button>
            )
         })}
      </div>
    </nav>
  );
};

export default Navbar;