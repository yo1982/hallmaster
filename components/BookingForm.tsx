import React, { useState, useEffect } from 'react';
import { Room, BookingRequest, RoomType, AiParsedBooking } from '../types';
import { MockBackend } from '../services/mockBackend';
import SmartScheduler from './SmartScheduler';
import { Calendar, Clock, Users, CheckCircle, AlertCircle, Sparkles, MapPin } from 'lucide-react';

const BookingForm: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  
  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Marketing');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(60);
  const [isRecurring, setIsRecurring] = useState(false);

  // Status State
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    MockBackend.getRooms().then(data => {
      setRooms(data);
      if (data.length > 0) setSelectedRoomId(data[0].id);
      setLoading(false);
    });
  }, []);

  const handleAiParsed = (data: AiParsedBooking) => {
    if (data.title) setTitle(data.title);
    if (data.date) setDate(data.date);
    if (data.startTime) setStartTime(data.startTime);
    if (data.durationMinutes) setDuration(data.durationMinutes);
    
    // Attempt to match room based on capacity or type
    if (data.roomType || data.attendees) {
        const match = rooms.find(r => {
            const typeMatch = data.roomType ? r.type.toLowerCase().includes(data.roomType.toLowerCase()) : true;
            const capMatch = data.attendees ? r.capacity >= data.attendees : true;
            return typeMatch && capMatch;
        });
        if (match) setSelectedRoomId(match.id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const request: BookingRequest = {
      roomId: selectedRoomId,
      title,
      department,
      userEmail: email,
      date,
      startTime,
      durationMinutes: duration,
      isRecurring
    };

    try {
      const response = await MockBackend.createBooking(request);
      if (response.success) {
        setMessage({ type: 'success', text: response.message });
        // Reset critical fields
        setTitle('');
        setDate('');
      } else {
        setMessage({ type: 'error', text: response.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'System error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading booking system...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
        <div>
            <h2 className="text-xl font-bold">New Reservation</h2>
            <p className="text-slate-400 text-sm mt-1">Book a hall instantly with conflict checking.</p>
        </div>
        <button
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-indigo-400/30 shadow-lg shadow-indigo-900/50"
        >
            <Sparkles className="w-4 h-4" />
            AI Assistant
        </button>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Form Section */}
        <div className="flex-1 p-6 md:p-8">
            {message && (
                <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5 mt-0.5" /> : <AlertCircle className="w-5 h-5 mt-0.5" />}
                    <div>
                        <p className="font-semibold">{message.type === 'success' ? 'Booking Successful' : 'Booking Failed'}</p>
                        <p className="text-sm opacity-90">{message.text}</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Hall</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {rooms.map(room => (
                            <div 
                                key={room.id}
                                onClick={() => setSelectedRoomId(room.id)}
                                className={`cursor-pointer rounded-xl border p-4 transition-all ${selectedRoomId === room.id ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold text-gray-900">{room.name}</span>
                                    {selectedRoomId === room.id && <CheckCircle className="w-4 h-4 text-indigo-600" />}
                                </div>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {room.capacity}</span>
                                    <span className="bg-white px-2 py-0.5 rounded border border-gray-100 shadow-sm">{room.type}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                        <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="e.g. Q3 Strategy Review" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <select value={department} onChange={e => setDepartment(e.target.value)} className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none">
                            <option>Marketing</option>
                            <option>Sales</option>
                            <option>Engineering</option>
                            <option>HR</option>
                            <option>Finance</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                            <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg border-gray-300 border p-2.5 pl-9 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                         <div className="relative">
                            <Clock className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                            <input type="time" required value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full rounded-lg border-gray-300 border p-2.5 pl-9 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                        <select value={duration} onChange={e => setDuration(Number(e.target.value))} className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none">
                            <option value={30}>30 mins</option>
                            <option value={60}>60 mins (1 hr)</option>
                            <option value={90}>90 mins (1.5 hrs)</option>
                            <option value={120}>120 mins (2 hrs)</option>
                            <option value={240}>Half Day (4 hrs)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" placeholder="you@company.com" />
                    </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center h-5">
                        <input
                            id="recurring"
                            type="checkbox"
                            checked={isRecurring}
                            onChange={e => setIsRecurring(e.target.checked)}
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                    </div>
                    <div className="text-sm">
                        <label htmlFor="recurring" className="font-medium text-gray-900">Recurring Booking</label>
                        <p className="text-gray-500">Repeat this booking weekly for the next 4 weeks.</p>
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-xl shadow-lg shadow-slate-900/20 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                           'Processing...'
                        ) : (
                            <>Confirm Reservation</>
                        )}
                    </button>
                    <p className="text-xs text-center text-gray-400 mt-3">
                        By booking, you agree to the hall usage policy.
                    </p>
                </div>
            </form>
        </div>

        {/* Room Preview Side */}
        <div className="hidden lg:block w-80 bg-gray-50 border-l border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Selected Hall Details</h3>
            {rooms.find(r => r.id === selectedRoomId) && (
                <div className="space-y-4">
                     <div className="rounded-xl overflow-hidden shadow-sm">
                        <img src={rooms.find(r => r.id === selectedRoomId)?.imageUrl} alt="Room" className="w-full h-40 object-cover" />
                    </div>
                    <div>
                        <p className="text-lg font-bold text-gray-900">{rooms.find(r => r.id === selectedRoomId)?.name}</p>
                        <p className="text-sm text-gray-500">{rooms.find(r => r.id === selectedRoomId)?.type}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Amenities</p>
                        <div className="flex flex-wrap gap-2">
                            {rooms.find(r => r.id === selectedRoomId)?.amenities.map(a => (
                                <span key={a} className="bg-white border border-gray-200 text-gray-600 px-2 py-1 rounded-md text-xs">{a}</span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-200">
                         <div className="flex items-start gap-3 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mt-0.5 text-gray-400" />
                            <p>Building A, Floor 3.<br/>Accessible via East Elevator.</p>
                         </div>
                    </div>
                </div>
            )}
        </div>
      </div>

      {showAiModal && (
        <SmartScheduler
            onClose={() => setShowAiModal(false)}
            onParsed={handleAiParsed}
        />
      )}
    </div>
  );
};

export default BookingForm;