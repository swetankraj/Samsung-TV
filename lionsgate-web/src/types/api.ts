// API Response Types based on actual Lionsgate Play API responses

export interface ApiResponse<T = any> {
  callId?: string;
  errorCode?: number;
  apiVersion?: number;
  statusCode?: number;
  data?: T;
}

export interface PinGenerateResponse {
  pin: string;
}

export interface PinLoginResponse {
  callId: string;
  errorCode: number;
  apiVersion: number;
  statusCode: number;
  pin: string;
  uid: string;
  token: string;
  webToken: string;
  spx?: string;
  user?: User;
}

export interface LoginSuccessResponse {
  token: string;
  user: User;
  spx: string;
}

export interface User {
  globalUserId: string;
  firstName: string;
  lastName: string;
  username?: string;
  locale: string;
  phones?: {
    mobile: string;
  };
  isActive?: boolean;
  isVerified?: boolean;
  settings: UserSettings;
}

export interface UserSettings {
  accountStatus: string;
  parentalControl: string;
  addons?: string[];
  requestedState?: string;
  language?: string;
  countryUser?: string;
  countrySignUp?: string;
  freeTrialEndDate?: string;
  profileType?: string;
  customerType?: string;
  vip?: string;
}

export interface AuthV2LoginRequest {
  username: string;
  password: string;
  verifyJwtOnly: boolean;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

// OTP API Types
export interface ValidatePhoneResponse {
  countryCode: number;
  nationalNumber: number;
  isPossibleNumber: boolean;
  isValidNumber: boolean;
  numberType: string;
  format: {
    e164: string;
    national: string;
    international: string;
  };
}

export interface GenerateOTPRequest {
  username: string; // Encrypted phone number
  language: string;
  retriedRequest: boolean;
}

export interface GenerateOTPResponse {
  otp_id: string;
  correlation_id: string;
  otp_request_timestamp: number;
  otp_event_id: string;
  request_trx_id: string;
  trx_id: string; // Alias for request_trx_id
  status: string;
  max_deliveries_allowed: number;
  max_resend_attempts: number; // Maximum resend attempts allowed
  total_attempts: number;
  code_expiration_seconds: number;
  username: string;
}

export interface VerifyOTPRequest {
  otp: string;
  username: string; // Encrypted phone number
  otpLoginTrx_id: string;
  otpLogin: boolean;
  password: string;
  cookie: boolean;
}

export interface VerifyOTPResponse {
  token: string;
  user: User;
  spx: string;
}

// New Authentication API Types
export interface SignInRequest {
  email?: string;
  phone?: string;
}

export interface SignInResponse {
  session: string;
  identifier: string;
  challengeName: string;
  cognitoUsername: string;
  authFlowType: string;
}

export interface VerifyOTPNewRequest {
  identifier: string;
  otp: string;
  session: string;
}

export interface VerifyOTPNewResponse {
  idToken: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Subscriptions API Types
export interface PaymentPlan {
  id: number;
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  currency: string;
  packageDuration: number;
  packageTimeUnit: string;
  promotionDurationInDays: number;
  recurring: boolean;
  planName: string;
  startTimestamp: string;
}

export interface PaymentMethod {
  name: string;
  displayName: string;
  paymentType: string;
  configuration: {
    logoSVG?: string;
    logoPNG?: string;
    [key: string]: any;
  };
  paymentPlans?: PaymentPlan[];
}

export interface Subscription {
  name: string;
  displayName: string;
  displayOrder: number;
  configuration: Record<string, any>;
  paymentMethods: PaymentMethod[];
  brands: any[];
  isPromoApplicable: boolean;
}

export type SubscriptionsResponse = Subscription[];
