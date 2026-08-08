export type UserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ALUMNI'
  | 'STUDENT'
  | 'FACULTY'
  | 'PLACEMENT_OFFICER'
  | 'EMPLOYER';

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  bio?: string | null;
  location?: string | null;
  batch_year?: number | null;
  department?: string | null;
  degree?: string | null;
  current_company?: string | null;
  current_designation?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  resume_url?: string | null;
  is_verified: boolean;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string;
  user_id: string;
  institution: string;
  degree: string;
  field?: string | null;
  start_year?: number | null;
  end_year?: number | null;
  grade?: string | null;
  created_at: string;
}

export interface Experience {
  id: string;
  user_id: string;
  company: string;
  designation: string;
  start_date?: string | null;
  end_date?: string | null;
  current: boolean;
  description?: string | null;
  created_at: string;
}

export interface Skill {
  id: string;
  user_id: string;
  name: string;
  proficiency: string;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  link?: string | null;
  created_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  title: string;
  issuer?: string | null;
  issue_date?: string | null;
  credential_url?: string | null;
  created_at: string;
}

export interface Company {
  id: string;
  owner_id: string;
  name: string;
  description?: string | null;
  industry?: string | null;
  website?: string | null;
  location?: string | null;
  logo_url?: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  company_id?: string | null;
  posted_by: string;
  title: string;
  description?: string | null;
  type: string;
  location?: string | null;
  salary?: string | null;
  experience_min?: number | null;
  skills_required?: string[] | null;
  is_active: boolean;
  application_deadline?: string | null;
  created_at: string;
  company?: Company | null;
  posted_by_profile?: Profile | null;
}

export interface Application {
  id: string;
  job_id: string;
  applicant_id: string;
  status: string;
  cover_letter?: string | null;
  resume_url?: string | null;
  interview_date?: string | null;
  created_at: string;
  job?: Job | null;
  applicant?: Profile | null;
}

export interface Placement {
  id: string;
  student_id: string;
  company_id?: string | null;
  job_title: string;
  package?: number | null;
  placement_date?: string | null;
  placement_type?: string | null;
  created_by: string;
  created_at: string;
  student?: Profile | null;
  company?: Company | null;
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  event_type: string;
  event_date: string;
  location?: string | null;
  capacity?: number | null;
  image_url?: string | null;
  created_by: string;
  created_at: string;
  rsvp_count?: number;
  user_rsvp?: string | null;
}

export interface EventRsvp {
  id: string;
  event_id: string;
  user_id: string;
  status: string;
  created_at: string;
}

export interface MentorshipSession {
  id: string;
  mentor_id: string;
  student_id: string;
  topic: string;
  description?: string | null;
  scheduled_at: string;
  status: string;
  created_at: string;
  mentor?: Profile | null;
  student?: Profile | null;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read_at?: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body?: string | null;
  type: string;
  read_at?: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: string;
  created_by: string;
  created_at: string;
  created_by_profile?: Profile | null;
}

export interface Donation {
  id: string;
  donor_id: string;
  amount: number;
  purpose?: string | null;
  status: string;
  created_at: string;
  donor?: Profile | null;
}

export interface Connection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: string;
  created_at: string;
  requester?: Profile | null;
  receiver?: Profile | null;
}

export interface AuditLog {
  id: string;
  actor_id?: string | null;
  action: string;
  entity_type?: string | null;
  entity_id?: string | null;
  details?: Record<string, unknown> | null;
  created_at: string;
  actor?: Profile | null;
}

export interface LoginHistory {
  id: string;
  user_id: string;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  target_id: string;
  target_type: string;
  created_at: string;
}

type Row<T> = T;
type New<T> = Partial<T>;
type Changed<T> = Partial<T>;

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Row<Profile>; Insert: New<Profile>; Update: Changed<Profile> };
      education: { Row: Row<Education>; Insert: New<Education>; Update: Changed<Education> };
      experience: { Row: Row<Experience>; Insert: New<Experience>; Update: Changed<Experience> };
      skills: { Row: Row<Skill>; Insert: New<Skill>; Update: Changed<Skill> };
      projects: { Row: Row<Project>; Insert: New<Project>; Update: Changed<Project> };
      certificates: { Row: Row<Certificate>; Insert: New<Certificate>; Update: Changed<Certificate> };
      companies: { Row: Row<Company>; Insert: New<Company>; Update: Changed<Company> };
      jobs: { Row: Row<Job>; Insert: New<Job>; Update: Changed<Job> };
      applications: { Row: Row<Application>; Insert: New<Application>; Update: Changed<Application> };
      placements: { Row: Row<Placement>; Insert: New<Placement>; Update: Changed<Placement> };
      events: { Row: Row<Event>; Insert: New<Event>; Update: Changed<Event> };
      event_rsvps: { Row: Row<EventRsvp>; Insert: New<EventRsvp>; Update: Changed<EventRsvp> };
      mentorship_sessions: { Row: Row<MentorshipSession>; Insert: New<MentorshipSession>; Update: Changed<MentorshipSession> };
      messages: { Row: Row<Message>; Insert: New<Message>; Update: Changed<Message> };
      notifications: { Row: Row<Notification>; Insert: New<Notification>; Update: Changed<Notification> };
      announcements: { Row: Row<Announcement>; Insert: New<Announcement>; Update: Changed<Announcement> };
      donations: { Row: Row<Donation>; Insert: New<Donation>; Update: Changed<Donation> };
      connections: { Row: Row<Connection>; Insert: New<Connection>; Update: Changed<Connection> };
      audit_logs: { Row: Row<AuditLog>; Insert: New<AuditLog>; Update: Changed<AuditLog> };
      login_history: { Row: Row<LoginHistory>; Insert: New<LoginHistory>; Update: Changed<LoginHistory> };
      bookmarks: { Row: Row<Bookmark>; Insert: New<Bookmark>; Update: Changed<Bookmark> };
    };
  };
}
