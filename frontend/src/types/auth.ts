export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface JwtUser {
  sub: string;
  name: string;
  role: 'Admin' | 'Member' | string;
  exp: number;
}
