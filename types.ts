
export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export enum ProcessStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface EnhancementConfig {
  superResolution: 'HD' | '4K' | '8K' | '16K';
  faceRestore: boolean;
  denoise: number;
  deblur: number;
  colorCorrection: boolean;
  brightness: number;
  contrast: number;
  sharpness: number;
  brilliance: number;
  frameInterpolation?: '60fps' | '120fps';
  stabilization?: boolean;
}

export interface MediaJob {
  id: string;
  userId: string;
  type: MediaType;
  status: ProcessStatus;
  progress: number;
  originalUrl: string;
  enhancedUrl?: string;
  config: EnhancementConfig;
  createdAt: number;
  name: string;
  fileSize: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  tier: 'FREE' | 'PRO' | 'STUDIO';
  role: 'USER' | 'ADMIN';
  avatar?: string;
  country?: string;
  lastLogin?: number;
  device?: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
}

export interface PaymentRecord {
  id: string;
  userId: string;
  amount: number;
  currency: 'USD' | 'PKR';
  status: 'SUCCESS' | 'FAILED' | 'REFUNDED';
  timestamp: number;
  plan: string;
}

export interface AdminLog {
  id: string;
  adminId: string;
  action: string;
  targetId: string;
  timestamp: number;
  ip: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
