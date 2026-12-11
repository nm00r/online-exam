import { MessageResponse, User } from './auth.model';

export interface UserProfileResponse {
  user: User;
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  phone: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface RequestEmailChangePayload {
  newEmail: string;
}

export interface RequestEmailChangeResponse {
  message: string;
  code?: string;
}

export interface ConfirmEmailChangePayload {
  code: string;
}

export interface ConfirmEmailChangeResponse extends MessageResponse {
  user: User;
}
