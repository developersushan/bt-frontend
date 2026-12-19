/** One linked e-wallet, as stored in `users.ewallets` (PersonalCenterController::linkEwallet). */
export interface EwalletEntry {
  account_number: string;
  name_on_card: string | null;
  linked_at: string;
}

/**
 * Mirrors backend `App\Http\Resources\UserResource`. `roles`, `permissions`
 * and `wallet` are only present when the backend loaded those relations.
 */
export interface User {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  is_active: boolean;
  status: "active" | "inactive";
  vip_level: string;
  phone_verified_at: string | null;
  joined_date: string | null;
  roles?: string[];
  permissions?: string[];
  wallet?: {
    balance: string;
    locked_balance: string;
    currency: string;
  };
  balance: string;
  ewallet_type: string | null;
  ewallet_account_number: string | null;
  /** Keyed by e-wallet type; the backend sends `[]` when none are linked. */
  ewallets: Record<string, EwalletEntry> | [];
  withdrawer_name: string | null;
  nickname: string | null;
  facebook_id: string | null;
  google_id: string | null;
  whatsapp: string | null;
  created_at: string | null;
}

/** `/me` always loads roles and permissions. */
export type AuthUser = User & {
  roles: string[];
  permissions: string[];
};

/** `GET /me` response (AuthController::me). */
export interface UserInfoResponse {
  status?: string;
  user: AuthUser;
}

/** `POST /login` and `POST /register` success response (AuthController). */
export interface AuthTokenResponse {
  status?: string;
  message?: string;
  user: User;
  token: string;
}
