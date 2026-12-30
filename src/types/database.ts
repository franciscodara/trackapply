export interface Profile {
  id: string
  full_name: string | null
  created_at: string
  updated_at: string
  is_admin?: boolean
}

export type BadgeType = 'bronze' | 'prata' | 'ouro' | 'diamante' | 'jedi'

export interface UserBadge {
  id: string
  user_id: string
  badge_type: BadgeType
  granted_at: string
  expires_at: string
  last_donation_id: string | null
  updated_at: string
}

export interface Donation {
  id: string
  user_id: string
  badge_type: BadgeType
  amount_cents: number
  currency: string
  stripe_session_id: string
  stripe_payment_intent_id: string | null
  status: 'paid' | 'refunded'
  paid_at: string
  created_at: string
}

export interface BillingEvent {
  id: string
  user_id: string | null
  stripe_event_id: string
  type: string
  payload: Record<string, unknown>
  received_at: string
}

export interface Stage {
  id: string
  user_id: string
  name: string
  order: number
  is_terminal: boolean
  created_at: string
}

export type JobSource = 'linkedin' | 'indeed' | 'manual'

export interface Job {
  id: string
  job_url?: string | null
  linkedin_url: string | null
  title: string
  company_name: string
  location: string | null
  workplace_type?: string | null
  employment_type?: string | null
  posted_time_ago?: string | null
  applicants_info?: string | null
  apply_type?: string | null
  apply_url?: string | null
  salary_info?: string | null
  description_raw: string | null
  source: JobSource
  captured_at: string
  created_at: string
  updated_at: string
}

export interface CreateManualJobPayload {
  title: string
  company_name: string
  location?: string
  description_raw?: string
  apply_url?: string
  stage_id?: string
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  stage_id: string
  applied_at: string | null
  description_override?: string | null
  created_at: string
  updated_at: string
}

export interface ApplicationNote {
  id: string
  application_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
}

export interface StageHistory {
  id: string
  application_id: string
  from_stage_id: string | null
  to_stage_id: string
  changed_at: string
}

export interface Skill {
  id: string
  name: string
  created_at?: string
}

export interface UserSkill {
  id: string
  user_id: string
  skill_id: string
  created_at: string
  skill?: Skill
}

export interface JobSkill {
  id: string
  job_id: string
  skill_id: string
  created_at: string
  skill?: Skill
}

export interface Contact {
  id: string
  application_id: string
  user_id: string
  name: string
  role: string
  email: string | null
  phone: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ApplicationWithDetails extends Application {
  job: Job
  matchScore?: number | null
  jobSkills?: Skill[]
  contacts?: Contact[]
  notes?: ApplicationNote[]
}

export interface ContactMessage {
  id: string
  user_id: string
  message: string
  created_at: string
}
