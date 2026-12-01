export type Role = 'ADMIN' | 'TRAVELER';
export type MaritalStatus = 'SINGLE' | 'MARRIED';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type Season = 'LONG_HOLIDAY' | 'VACATION' | 'YEAR_END';
export type TripStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'CANCELLED';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  maritalStatus: MaritalStatus;
  gender: Gender;
  interestedIn: Gender | null;
  birthDate: string;
  bio: string | null;
  cupidOptIn: boolean;
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  description: string;
  season: Season;
  status: TripStatus;
  startDate: string;
  endDate: string;
  price: number;
  capacity: number;
  seatsTaken: number;
  seatsLeft: number;
  coverUrl: string | null;
  departureCity: string;
  highlights: string[];
  includes: string[];
}

export interface Booking {
  id: string;
  status: BookingStatus;
  amount: number;
  createdAt: string;
  confirmedAt: string | null;
  trip: Pick<Trip, 'id' | 'title' | 'destination' | 'startDate' | 'endDate'>;
  user: { id: string; name: string; phone: string | null; maritalStatus: MaritalStatus };
}

export interface ChatMessage {
  id: string;
  body: string;
  createdAt: string;
  conversationId?: string;
  sender: { id: string; name: string };
}

export interface ConversationSummary {
  id: string;
  type: 'GROUP' | 'ROMANCE';
  trip: { id: string; title: string; startDate: string };
  partner: { id: string; name: string } | null;
  lastMessage: { body: string; createdAt: string; senderId: string } | null;
}

export interface Candidate {
  id: string;
  name: string;
  bio: string | null;
  gender: Gender;
  age: number;
}

export interface BiOverview {
  kpis: {
    revenue: number;
    confirmedBookings: number;
    averageTicket: number;
    conversionRate: number;
    newTravelers: number;
    romanceMatches: number;
    invitesSent: number;
    invitesAccepted: number;
  };
  bookingsByStatus: Record<BookingStatus, number>;
  travelersByMaritalStatus: Record<MaritalStatus, number>;
  revenueBySeason: { season: Season; revenue: number; bookings: number }[];
  revenueByMonth: { month: string; revenue: number; bookings: number }[];
  occupancy: { id: string; title: string; season: Season; startDate: string; capacity: number; seatsTaken: number; occupancyRate: number }[];
}
