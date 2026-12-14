import type { role } from "@/lib/enum";

export interface User {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  status: string;
  is_active: boolean;
  joined_date: string;
  balance: string;
  vip_level: string;
  wallet: {
    balance: string;
    locked_balance: string;
    currency: string;
  };
  roles: string[];
  // ... অন্যান্য ফিল্ড
}
export interface UserInfoResponse {
  user: User & {
    roles: role;
    permissions: string[];
  };
}

export interface RegisterResponse {
  message: string;
  user: User;
  token: string;
}
