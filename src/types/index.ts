import { User, Profile, Notification, EmailLog, EmailTemplate } from '@prisma/client';

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// User types
export type SafeUser = Omit<User, 'password'>;
export type UserWithProfile = SafeUser & { profile: Profile | null };

// Notification types
export type NotificationWithUser = Notification & { user: SafeUser };

// Email types
export type EmailLogWithRelations = EmailLog & {
  user: SafeUser | null;
  template: EmailTemplate | null;
};

// Common types
export interface SelectOption {
  label: string;
  value: string;
}

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}
