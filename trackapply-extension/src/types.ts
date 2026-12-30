// ==============================================================================
// TrackApply Extension - Tipos compartilhados
// ==============================================================================

export interface SessionData {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
  expires_at?: number;
}

export interface HiringTeamMember {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
  url?: string;
}

export type JobSource = 'linkedin' | 'indeed';

export interface JobCapturePayload {
  source: JobSource;
  job_url: string;
  title: string;
  company_name: string;
  location: string | null;
  linkedin_url?: string | null;
  description_raw: string | null;
  workplace_type?: string | null;
  employment_type?: string | null;
  posted_time_ago?: string | null;
  applicants_info?: string | null;
  apply_type?: string | null;
  apply_url?: string | null;
  salary_info?: string | null;
  hiring_team?: HiringTeamMember[];
  skills?: string[];
}

export interface CaptureResult {
  success: boolean;
  job?: any;
  application?: any;
  is_new?: boolean;
  message?: string;
  error?: string;
}

export type ExtensionMessage =
  | { action: 'SAVE_SESSION'; session: SessionData }
  | { action: 'GET_AUTH_STATUS' }
  | { action: 'LOGOUT' }
  | { action: 'CHECK_JOB_CAPTURED'; job_url: string }
  | { action: 'CAPTURE_JOB'; payload: JobCapturePayload }
  | { action: 'SYNC_USER_SKILLS'; skills: string[] };
