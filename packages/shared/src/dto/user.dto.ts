import type { User } from '@demo/db';

export type UserDashboardData = Omit<User, 'createdAt' | 'updatedAt'>;

export type UserData = Pick<User, 'id' | 'username' | 'email'>;
