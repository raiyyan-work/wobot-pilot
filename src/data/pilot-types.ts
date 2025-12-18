// Pilot Configuration Types
// This represents the new pilot creation and configuration flow

// ============================================
// Team & Member Management Types
// ============================================

export type TeamRole = 'partner' | 'customer' | 'wobot' | 'cv-team'

export type MemberRole = 
  | 'project-manager'
  | 'technical-lead'
  | 'cv-engineer'
  | 'account-manager'
  | 'site-admin'
  | 'viewer'

export interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string
  team: TeamRole
  role: MemberRole
  phone?: string
  isActive: boolean
}

export interface Assignment {
  id: string
  assigneeId: string
  assigneeName: string
  assigneeTeam: TeamRole
  assignedById: string
  assignedByName: string
  assignedAt: string
  dueDate?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'in-progress' | 'completed' | 'blocked'
  blockedReason?: string
  notes?: string
}

export interface TaskDependency {
  id: string
  taskId: string
  dependsOnTaskId: string
  dependsOnTaskName: string
  type: 'blocking' | 'soft' // blocking = must complete first, soft = should ideally complete first
  status: 'pending' | 'satisfied'
}

export interface PilotTask {
  id: string
  name: string
  description: string
  type: 'camera-config' | 'approval' | 'cv-processing' | 'testing' | 'go-live' | 'custom' | 'roi-review'
  relatedCameraId?: string
  relatedUseCaseId?: string
  relatedROIId?: string
  relatedROI?: ROIConfig // Store the ROI data directly for task display
  assignments: Array<Assignment>
  dependencies: Array<TaskDependency>
  status: 'not-started' | 'in-progress' | 'pending-review' | 'blocked' | 'completed'
  createdAt: string
  updatedAt: string
  completedAt?: string
  dueDate?: string
}

// ============================================
// Status & Configuration Types
// ============================================

export type PilotStatus =
  | 'draft'
  | 'partner-review'
  | 'cv-team'
  | 'testing'
  | 'live'
  | 'paused'

export type ConfigurationStatus =
  | 'not-started'
  | 'in-progress'
  | 'pending-approval'
  | 'approved'
  | 'rejected'
  | 'cv-team-queue'
  | 'completed'

export interface ROIMessage {
  id: string
  content: string
  sender: string
  senderTeam: TeamRole
  timestamp: string
  attachmentUrl?: string
}

export interface ROIConfig {
  id: string
  label: string
  type: 'polygon' | 'line-crossing' | 'zone'
  coordinates?: Array<{ x: number; y: number }>
  direction?: 'in' | 'out' | 'both' // for line crossing
  color: string
  comment?: string // Notes or feedback about this ROI
  messages?: Array<ROIMessage> // Chat messages for this ROI
  changeRequested?: {
    comment: string
    requestedBy: string
    requestedAt: string
    resolved?: boolean
    resolvedAt?: string
  }
}

export interface RejectionFeedback {
  id: string
  comment: string
  affectedUseCases: Array<string>
  priority: 'low' | 'medium' | 'high'
  requestedBy: string
  requestedAt: string
  resolved?: boolean
  resolvedAt?: string
  resolutionNotes?: string
}

export interface CameraConfiguration {
  id: string
  cameraName: string
  rtspUrl?: string
  streamSnapshot?: string // base64 or URL of stream snapshot
  locationId: string
  useCases: Array<{
    useCaseId: string
    useCaseName: string
    enabled: boolean
    rois: Array<ROIConfig>
    thresholds: Record<string, number | string | boolean>
    schedule?: {
      enabled: boolean
      startTime?: string
      endTime?: string
      days?: Array<string>
    }
    excludeStaff: boolean
    inputs: Record<string, string | number | boolean>
    status: ConfigurationStatus
    assignedTo?: TeamMember
    clarifications: Array<{
      id: string
      question: string
      answer?: string
      answeredAt?: string
      answeredBy?: string
    }>
  }>
  aiSuggestions: Array<AISuggestion>
  configurationStatus: ConfigurationStatus
  // Rejection tracking
  rejectionFeedback?: RejectionFeedback
  // Assignment tracking
  currentAssignment?: Assignment
  assignmentHistory?: Array<Assignment>
  lastUpdated: string
  notes?: string
}

export interface AISuggestion {
  id: string
  type: 'camera-angle' | 'lighting' | 'use-case' | 'roi' | 'warning' | 'recommendation'
  severity: 'info' | 'warning' | 'success' | 'error'
  title: string
  description: string
  accepted?: boolean
  dismissedAt?: string
}

export interface Pilot {
  id: string
  name: string
  company: string
  contact: string
  email: string
  partner: {
    id: string
    name: string
    email: string
  }
  status: PilotStatus
  configurations: Array<CameraConfiguration>
  // Team & Assignment Management
  teamMembers: Array<TeamMember>
  tasks: Array<PilotTask>
  totalCameras: number
  configuredCameras: number
  createdAt: string
  lastUpdated: string
  estimatedGoLive?: string
  notes?: string
}

// Pipeline Stage Colors
export const PIPELINE_STAGES: Array<{
  status: PilotStatus
  label: string
  color: string
  description: string
}> = [
  {
    status: 'draft',
    label: 'Draft',
    color: 'bg-zinc-500',
    description: 'Initial configuration in progress',
  },
  {
    status: 'partner-review',
    label: 'Partner Review',
    color: 'bg-amber-500',
    description: 'Awaiting partner approval',
  },
  {
    status: 'cv-team',
    label: 'CV Team',
    color: 'bg-blue-500',
    description: 'Configuration with CV team',
  },
  {
    status: 'testing',
    label: 'Testing',
    color: 'bg-purple-500',
    description: 'System testing in progress',
  },
  {
    status: 'live',
    label: 'Live',
    color: 'bg-emerald-500',
    description: 'Pilot is live and operational',
  },
]

export function getPipelineProgress(status: PilotStatus): number {
  const index = PIPELINE_STAGES.findIndex((s) => s.status === status)
  return index >= 0 ? ((index + 1) / PIPELINE_STAGES.length) * 100 : 0
}
