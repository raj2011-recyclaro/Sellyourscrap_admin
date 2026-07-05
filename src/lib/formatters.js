export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

export const formatStatus = (status) =>
  String(status || '')
    .replace(/BUYER/g, 'DEALER')
    .toLowerCase()
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');

export const getAddressText = (pickup) => {
  const a = pickup?.addressSnapshot;
  if (!a) return 'No address';
  return [a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', ');
};

export const STATUS_COLOR = {
  BOOKED: '#f59e0b',
  BUYER_ACCEPTED: '#3b82f6',
  ADMIN_IN_PROGRESS: '#8b5cf6',
  PICKUP_COMPLETED: '#10b981',
  PAYMENT_CREDITED: '#059669',
  CANCELLED: '#ef4444',
};

export const USER_TYPE_LABEL = {
  user: 'Seller',
  buyer: 'Dealer',
  admin: 'Admin',
};

export const ADMIN_TRANSITIONS = {
  BOOKED: ['CANCELLED'],
  BUYER_ACCEPTED: ['ADMIN_IN_PROGRESS', 'CANCELLED'],
  ADMIN_IN_PROGRESS: ['PICKUP_COMPLETED', 'PAYMENT_CREDITED', 'CANCELLED'],
  PICKUP_COMPLETED: ['PAYMENT_CREDITED'],
  PAYMENT_CREDITED: [],
  CANCELLED: [],
};
