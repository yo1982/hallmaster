import React, { useState } from 'react';
import Navbar from './components/Navbar';
import BookingForm from './components/BookingForm';
import ManageBooking from './components/ManageBooking';
import Dashboard from './components/Dashboard';

type Tab = 'book' | 'manage' | 'dashboard';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('book');

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-fade-in">
          {activeTab === 'book' && <BookingForm />}
          {activeTab === 'manage' && <ManageBooking />}
          {activeTab === 'dashboard' && <Dashboard />}
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto py-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} HallMaster Pro. Powered by Google Workspace & Gemini AI.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;