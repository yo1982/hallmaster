import React, { useState } from 'react';
import { Booking } from '../types';
import { MockBackend } from '../services/mockBackend';
import { Search, Edit2, Trash2, Save, X, Calendar, Clock, AlertTriangle } from 'lucide-react';

const ManageBooking: React.FC = () => {
  const [token, setToken] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  
  // Edit State
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError('');
    setBooking(null);
    
    try {
        const found = await MockBackend.getBookingByToken(token);
        if (found) {
            setBooking(found);
            setEditDate(found.date);
            setEditTime(found.startTime);
            setMode('view');
        } else {
            setError('Booking not found. Please check your token.');
        }
    } finally {
        setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) return;
    
    setLoading(true);
    const res = await MockBackend.cancelBooking(booking.token);
    setLoading(false);
    if (res.success) {
        setBooking({ ...booking, status: 'cancelled' });
        setError(res.message); // Re-using error state for success msg for simplicity in this view
    } else {
        setError(res.message);
    }
  };

  const handleUpdate = async () => {
    if (!booking) return;
    setLoading(true);
    
    const res = await MockBackend.updateBooking(booking.token, {
        date: editDate,
        startTime: editTime
    });
    
    setLoading(false);
    if (res.success) {
        setBooking({ ...booking, date: editDate, startTime: editTime });
        setMode('view');
        setError('Booking updated successfully!');
    } else {
        setError(res.message);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Manage My Booking</h2>
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-4 mb-8">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                    type="text" 
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Enter Booking Token (e.g. abc-123)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
                />
            </div>
            <button 
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
                {loading ? 'Searching...' : 'Find'}
            </button>
        </form>

        {error && (
             <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 text-center">
                {error}
             </div>
        )}

        {/* Booking Details Card */}
        {booking && (
            <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden">
                <div className={`p-4 border-b border-gray-200 flex justify-between items-center ${booking.status === 'cancelled' ? 'bg-red-50' : 'bg-white'}`}>
                    <div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                            {booking.status.toUpperCase()}
                        </span>
                        <h3 className="text-lg font-bold text-gray-900 mt-1">{booking.title}</h3>
                    </div>
                    {booking.status !== 'cancelled' && mode === 'view' && (
                        <div className="flex gap-2">
                            <button onClick={() => setMode('edit')} className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                                <Edit2 className="w-5 h-5" />
                            </button>
                            <button onClick={handleCancel} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Cancel">
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Room</p>
                        <p className="font-medium text-gray-900">{booking.roomName}</p>
                    </div>
                     <div>
                        <p className="text-sm text-gray-500 mb-1">Department</p>
                        <p className="font-medium text-gray-900">{booking.department}</p>
                    </div>

                    {mode === 'view' ? (
                        <>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Date</p>
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <p className="font-medium text-gray-900">{booking.date}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Time</p>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <p className="font-medium text-gray-900">{booking.startTime} ({booking.durationMinutes} mins)</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        // Edit Mode
                         <>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">New Date</label>
                                <input 
                                    type="date" 
                                    value={editDate} 
                                    onChange={(e) => setEditDate(e.target.value)} 
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-500 mb-1">New Start Time</label>
                                <input 
                                    type="time" 
                                    value={editTime} 
                                    onChange={(e) => setEditTime(e.target.value)} 
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                                />
                            </div>
                        </>
                    )}
                </div>

                {mode === 'edit' && (
                    <div className="p-4 bg-yellow-50 border-t border-yellow-100 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-yellow-800 text-sm">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Modifying will re-trigger conflict checks.</span>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={() => setMode('view')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium">
                                Cancel
                            </button>
                            <button onClick={handleUpdate} className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium flex items-center gap-2">
                                <Save className="w-4 h-4" /> Save Changes
                            </button>
                        </div>
                    </div>
                )}
            </div>
        )}
    </div>
  );
};

export default ManageBooking;