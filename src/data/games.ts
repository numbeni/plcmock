export type GamePlatform = 'PS4' | 'PS5' | 'PS4 + PS5';
export type GameCategory = 'all' | 'orders' | 'settings' | 'tickets';

export interface Game {
  id: string;
  title: string;
  cover: string;
  platform: GamePlatform;
  active: boolean;
  pinned: boolean;
  account_count: number;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  game_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  platform: string;
  quantity: number;
  total_price: number;
  status: OrderStatus;
  created_at: string;
  game?: Game | null;
}

export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TicketStatus = 'open' | 'answered' | 'closed';

export interface Ticket {
  id: string;
  subject: string;
  customer_name: string;
  customer_phone: string | null;
  priority: TicketPriority;
  status: TicketStatus;
  message: string | null;
  created_at: string;
}

export const platforms: GamePlatform[] = ['PS4', 'PS5', 'PS4 + PS5'];
export const alphabet = ['همه', 'PIN', '0-9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const orderStatuses: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled'];
export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'در انتظار',
  processing: 'در حال پردازش',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
};

export const ticketPriorities: TicketPriority[] = ['low', 'normal', 'high', 'urgent'];
export const ticketPriorityLabels: Record<TicketPriority, string> = {
  low: 'کم',
  normal: 'معمول',
  high: 'زیاد',
  urgent: 'فوری',
};

export const ticketStatuses: TicketStatus[] = ['open', 'answered', 'closed'];
export const ticketStatusLabels: Record<TicketStatus, string> = {
  open: 'باز',
  answered: 'پاسخ داده شده',
  closed: 'بسته شده',
};
