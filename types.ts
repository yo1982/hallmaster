export enum RoomType {
  CONFERENCE = 'Conference Room',
  MEETING = 'Meeting Room',
  AUDITORIUM = 'Auditorium',
  TRAINING = 'Training Lab'
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: RoomType;
  amenities: string[];
  imageUrl: string;
}

export interface Booking {
  id: string;
  token: string; // Unique token for modification
  roomId: string;
  roomName: string;
  userEmail: string;
  department: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  isRecurring: boolean;
  status: 'confirmed' | 'cancelled' | 'pending';
  createdAt: number;
}

export interface BookingRequest {
  roomId: string;
  userEmail: string;
  department: string;
  title: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  isRecurring: boolean;
}

export interface DashboardStats {
  totalBookings: number;
  cancellationRate: number;
  avgCsat: number;
  utilizationRate: number;
  monthlyTrend: { name: string; bookings: number }[];
  deptBreakdown: { name: string; value: number }[];
}

export interface AiParsedBooking {
  title?: string;
  date?: string;
  startTime?: string;
  durationMinutes?: number;
  attendees?: number;
  roomType?: string;
}