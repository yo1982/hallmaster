import { Booking, BookingRequest, DashboardStats, Room, RoomType } from '../types';

// Mock Data
const ROOMS: Room[] = [
  {
    id: 'r1',
    name: 'Executive Boardroom',
    capacity: 20,
    type: RoomType.CONFERENCE,
    amenities: ['Video Conf', 'Projector', 'Whiteboard'],
    imageUrl: 'https://picsum.photos/400/300?random=1'
  },
  {
    id: 'r2',
    name: 'Innovation Lab',
    capacity: 8,
    type: RoomType.MEETING,
    amenities: ['TV', 'Whiteboard'],
    imageUrl: 'https://picsum.photos/400/300?random=2'
  },
  {
    id: 'r3',
    name: 'Grand Hall',
    capacity: 100,
    type: RoomType.AUDITORIUM,
    amenities: ['Stage', 'Sound System', 'Projector'],
    imageUrl: 'https://picsum.photos/400/300?random=3'
  },
  {
    id: 'r4',
    name: 'Training Center A',
    capacity: 30,
    type: RoomType.TRAINING,
    amenities: ['Computers', 'Projector'],
    imageUrl: 'https://picsum.photos/400/300?random=4'
  }
];

// Initial mock bookings
let mockBookings: Booking[] = [
  {
    id: 'b1',
    token: 'abc-123',
    roomId: 'r1',
    roomName: 'Executive Boardroom',
    userEmail: 'alice@company.com',
    department: 'Marketing',
    title: 'Weekly Sync',
    date: new Date().toISOString().split('T')[0], // Today
    startTime: '10:00',
    durationMinutes: 60,
    isRecurring: true,
    status: 'confirmed',
    createdAt: Date.now() - 100000
  },
  {
    id: 'b2',
    token: 'xyz-789',
    roomId: 'r2',
    roomName: 'Innovation Lab',
    userEmail: 'bob@company.com',
    department: 'Engineering',
    title: 'Sprint Planning',
    date: new Date().toISOString().split('T')[0],
    startTime: '14:00',
    durationMinutes: 90,
    isRecurring: false,
    status: 'confirmed',
    createdAt: Date.now() - 200000
  }
];

// Helper: Check for time conflicts
const hasConflict = (roomId: string, date: string, start: string, duration: number, excludeId?: string): boolean => {
  const startMin = parseTime(start);
  const endMin = startMin + duration;

  return mockBookings.some(b => {
    if (b.status === 'cancelled' || b.roomId !== roomId || b.date !== date) return false;
    if (excludeId && b.id === excludeId) return false;

    const bStart = parseTime(b.startTime);
    const bEnd = bStart + b.durationMinutes;

    return (startMin < bEnd && endMin > bStart);
  });
};

const parseTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

// Simulated API Delays
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const MockBackend = {
  getRooms: async (): Promise<Room[]> => {
    await delay(500);
    return ROOMS;
  },

  getBookings: async (): Promise<Booking[]> => {
    await delay(500);
    return mockBookings;
  },

  createBooking: async (req: BookingRequest): Promise<{ success: boolean; message: string; booking?: Booking }> => {
    await delay(1000);
    
    // Business Logic: Time Restrictions (e.g., 8am - 6pm)
    const startMin = parseTime(req.startTime);
    const endMin = startMin + req.durationMinutes;
    if (startMin < 8 * 60 || endMin > 18 * 60) {
      return { success: false, message: 'Booking must be within business hours (08:00 - 18:00).' };
    }

    // Business Logic: Conflict Check
    if (hasConflict(req.roomId, req.date, req.startTime, req.durationMinutes)) {
      return { success: false, message: 'Room is already booked for this time slot.' };
    }

    const newBooking: Booking = {
      id: `b${Date.now()}`,
      token: Math.random().toString(36).substring(7),
      roomName: ROOMS.find(r => r.id === req.roomId)?.name || 'Unknown',
      status: 'confirmed',
      createdAt: Date.now(),
      ...req
    };

    mockBookings.push(newBooking);
    return { success: true, message: 'Booking confirmed! Confirmation email sent.', booking: newBooking };
  },

  getBookingByToken: async (token: string): Promise<Booking | null> => {
    await delay(800);
    return mockBookings.find(b => b.token === token) || null;
  },

  updateBooking: async (token: string, updates: Partial<BookingRequest>): Promise<{ success: boolean; message: string }> => {
    await delay(1000);
    const index = mockBookings.findIndex(b => b.token === token);
    if (index === -1) return { success: false, message: 'Invalid token.' };

    const original = mockBookings[index];
    const newData = { ...original, ...updates };

    if (hasConflict(newData.roomId, newData.date, newData.startTime, newData.durationMinutes, original.id)) {
      return { success: false, message: 'Modification failed: Time slot conflict.' };
    }

    mockBookings[index] = { ...newData, roomName: ROOMS.find(r => r.id === newData.roomId)?.name || original.roomName };
    return { success: true, message: 'Booking updated successfully.' };
  },

  cancelBooking: async (token: string): Promise<{ success: boolean; message: string }> => {
    await delay(800);
    const booking = mockBookings.find(b => b.token === token);
    if (!booking) return { success: false, message: 'Invalid token.' };
    
    booking.status = 'cancelled';
    return { success: true, message: 'Booking cancelled. Notification sent.' };
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    await delay(600);
    return {
      totalBookings: mockBookings.length,
      cancellationRate: 12, // Mocked %
      avgCsat: 4.8,
      utilizationRate: 68,
      monthlyTrend: [
        { name: 'Jan', bookings: 45 },
        { name: 'Feb', bookings: 52 },
        { name: 'Mar', bookings: 48 },
        { name: 'Apr', bookings: 61 },
        { name: 'May', bookings: 55 },
        { name: 'Jun', bookings: 67 },
      ],
      deptBreakdown: [
        { name: 'Sales', value: 30 },
        { name: 'Marketing', value: 25 },
        { name: 'Engineering', value: 35 },
        { name: 'HR', value: 10 },
      ]
    };
  }
};