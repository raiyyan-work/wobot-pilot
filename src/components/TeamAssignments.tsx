import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Filter,
  GitBranch,
  Image,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Target,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { ScrollArea } from './ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'
import { Textarea } from './ui/textarea'
import type {
  CameraConfiguration,
  PilotTask,
  ROIConfig,
  TeamMember,
  TeamRole,
} from '@/data/pilot-types'

// ============================================
// Team Role Badge
// ============================================

const teamConfig: Record<TeamRole, { label: string; color: string; bgColor: string }> = {
  partner: { label: 'Partner', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  customer: { label: 'Customer', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  wobot: { label: 'Wobot', color: 'text-purple-600', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
  'cv-team': { label: 'CV Team', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
}

function TeamBadge({ team }: { team: TeamRole }) {
  const config = teamConfig[team]
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${config.bgColor} ${config.color}`}>
      {config.label}
    </span>
  )
}

// ============================================
// Priority Badge
// ============================================

const priorityConfig = {
  low: { label: 'Low', color: 'text-gray-600', bgColor: 'bg-gray-100 dark:bg-gray-800' },
  medium: { label: 'Medium', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  high: { label: 'High', color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
  urgent: { label: 'Urgent', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
}

function PriorityBadge({ priority }: { priority: 'low' | 'medium' | 'high' | 'urgent' }) {
  const config = priorityConfig[priority]
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${config.bgColor} ${config.color}`}>
      {config.label}
    </span>
  )
}

// ============================================
// Task Status Badge
// ============================================

const taskStatusConfig = {
  'not-started': { label: 'Not Started', color: 'text-gray-500', bgColor: 'bg-gray-100 dark:bg-gray-800' },
  'in-progress': { label: 'In Progress', color: 'text-blue-500', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  'pending-review': { label: 'Pending Review', color: 'text-amber-500', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
  blocked: { label: 'Blocked', color: 'text-red-500', bgColor: 'bg-red-100 dark:bg-red-900/30' },
  completed: { label: 'Completed', color: 'text-emerald-500', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
}

function TaskStatusBadge({ status }: { status: PilotTask['status'] }) {
  const config = taskStatusConfig[status]
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${config.bgColor} ${config.color} font-medium`}>
      {config.label}
    </span>
  )
}

// ============================================
// Member Avatar
// ============================================

function MemberAvatar({ member, size = 'md' }: { member: TeamMember; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-10 w-10 text-base',
  }
  
  const initials = member.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const teamColors: Record<TeamRole, string> = {
    partner: 'bg-blue-500',
    customer: 'bg-green-500',
    wobot: 'bg-purple-500',
    'cv-team': 'bg-orange-500',
  }

  return (
    <div
      className={`${sizeClasses[size]} ${teamColors[member.team]} rounded-full flex items-center justify-center text-white font-medium`}
      title={`${member.name} (${teamConfig[member.team].label})`}
    >
      {initials}
    </div>
  )
}

// ============================================
// Team Members Panel
// ============================================

interface TeamMembersPanelProps {
  members: Array<TeamMember>
  onAssign?: (memberId: string) => void
}

export function TeamMembersPanel({ members, onAssign }: TeamMembersPanelProps) {
  const [filter, setFilter] = useState<TeamRole | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredMembers = members.filter((m) => {
    const matchesTeam = filter === 'all' || m.team === filter
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTeam && matchesSearch
  })

  const membersByTeam = filteredMembers.reduce(
    (acc, member) => {
      if (!acc[member.team]) acc[member.team] = []
      acc[member.team].push(member)
      return acc
    },
    {} as Record<TeamRole, Array<TeamMember>>
  )

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4" />
              Team Members
            </CardTitle>
            <CardDescription>{members.length} members</CardDescription>
          </div>
          <Button size="sm" variant="outline">
            <UserPlus className="h-3 w-3 mr-1" />
            Add
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Search & Filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-7 h-8 text-sm"
            />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as TeamRole | 'all')}>
            <SelectTrigger className="w-28 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Teams</SelectItem>
              <SelectItem value="partner">Partner</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="wobot">Wobot</SelectItem>
              <SelectItem value="cv-team">CV Team</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Members List */}
        <ScrollArea className="h-64">
          <div className="space-y-4">
            {Object.entries(membersByTeam).map(([team, teamMembers]) => (
              <div key={team}>
                <div className="flex items-center gap-2 mb-2">
                  <TeamBadge team={team as TeamRole} />
                  <span className="text-xs text-muted-foreground">
                    {teamMembers.length} member{teamMembers.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="space-y-1">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent cursor-pointer group"
                      onClick={() => onAssign?.(member.id)}
                    >
                      <MemberAvatar member={member} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{member.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                      </div>
                      {onAssign && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="opacity-0 group-hover:opacity-100 h-6 px-2"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

// ============================================
// Task Card
// ============================================

interface TaskCardProps {
  task: PilotTask
  members: Array<TeamMember>
  onViewDetails?: () => void
  onAssign?: () => void
  expanded?: boolean
}

export function TaskCard({ task, members, onViewDetails, onAssign, expanded = false }: TaskCardProps) {
  const [isExpanded, setIsExpanded] = useState(expanded)
  
  const pendingDependencies = task.dependencies.filter((d) => d.status === 'pending')
  const currentAssignment = task.assignments[0]
  const assignee = currentAssignment
    ? members.find((m) => m.id === currentAssignment.assigneeId)
    : undefined

  return (
    <Card className={`${task.status === 'blocked' ? 'border-red-500/30 bg-red-500/5' : ''}`}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-1 text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-medium text-sm">{task.name}</h4>
              <TaskStatusBadge status={task.status} />
              {currentAssignment && (
                <PriorityBadge priority={currentAssignment.priority} />
              )}
            </div>
            
            <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
            
            {/* Quick Info */}
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              {assignee && (
                <div className="flex items-center gap-1">
                  <MemberAvatar member={assignee} size="sm" />
                  <span>{assignee.name}</span>
                </div>
              )}
              {task.dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Due {task.dueDate}</span>
                </div>
              )}
              {pendingDependencies.length > 0 && (
                <div className="flex items-center gap-1 text-amber-600">
                  <Link2 className="h-3 w-3" />
                  <span>{pendingDependencies.length} pending dep.</span>
                </div>
              )}
            </div>

            {/* Inline Changes Requested Banner (shown even when collapsed) */}
            {task.status === 'blocked' && !isExpanded && (
              <div className="mt-2 p-2 rounded-md bg-red-500/10 border border-red-500/20 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">
                    Changes Requested
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {task.assignments[0]?.blockedReason ?? task.assignments[0]?.notes ?? 'Action required'}
                  </p>
                </div>
                <Button size="sm" variant="ghost" className="h-6 text-xs shrink-0" onClick={onViewDetails}>
                  View
                </Button>
              </div>
            )}
          </div>

          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onViewDetails}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t space-y-4">
            {/* Blocked Reason */}
            {task.status === 'blocked' && task.assignments[0]?.blockedReason && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-600 dark:text-red-400">
                      Blocked
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {currentAssignment.blockedReason}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Dependencies */}
            {task.dependencies.length > 0 && (
              <div>
                <h5 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <GitBranch className="h-3 w-3" />
                  Dependencies
                </h5>
                <div className="space-y-1">
                  {task.dependencies.map((dep) => (
                    <div
                      key={dep.id}
                      className={`flex items-center gap-2 text-sm p-2 rounded-lg ${
                        dep.status === 'satisfied'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : 'bg-amber-500/10 text-amber-600'
                      }`}
                    >
                      {dep.status === 'satisfied' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                      <span className="flex-1">{dep.dependsOnTaskName}</span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${dep.type === 'blocking' ? 'border-red-500/50' : ''}`}
                      >
                        {dep.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Assignments History */}
            <div>
              <h5 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Users className="h-3 w-3" />
                Assignments
              </h5>
              <div className="space-y-2">
                {task.assignments.map((assignment) => {
                  const assigneeMember = members.find((m) => m.id === assignment.assigneeId)
                  return (
                    <div
                      key={assignment.id}
                      className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                    >
                      {assigneeMember && <MemberAvatar member={assigneeMember} size="sm" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{assignment.assigneeName}</p>
                        <p className="text-xs text-muted-foreground">
                          Assigned by {assignment.assignedByName} on {assignment.assignedAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={assignment.priority} />
                        <Badge
                          variant={assignment.status === 'completed' ? 'default' : 'outline'}
                          className="text-xs"
                        >
                          {assignment.status}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={onAssign}>
                <UserPlus className="h-3 w-3 mr-1" />
                Reassign
              </Button>
              <Button size="sm" variant="outline" onClick={onViewDetails}>
                <ExternalLink className="h-3 w-3 mr-1" />
                View Details
              </Button>
              {task.status !== 'completed' && task.status !== 'blocked' && (
                <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600">
                  <Check className="h-3 w-3 mr-1" />
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================
// Task Assignment Modal
// ============================================

interface AssignTaskModalProps {
  task?: PilotTask
  members: Array<TeamMember>
  onSubmit: (data: {
    assigneeId: string
    priority: 'low' | 'medium' | 'high' | 'urgent'
    dueDate?: string
    notes?: string
  }) => void
  onClose: () => void
}

export function AssignTaskModal({ task, members, onSubmit, onClose }: AssignTaskModalProps) {
  const [assigneeId, setAssigneeId] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')
  const [dueDate, setDueDate] = useState('')
  const [notes, setNotes] = useState('')

  const selectedMember = members.find((m) => m.id === assigneeId)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Assign Task
          </CardTitle>
          {task && <CardDescription>{task.name}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Assignee Selection */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Assign To *</Label>
            <Select value={assigneeId} onValueChange={setAssigneeId}>
              <SelectTrigger>
                <SelectValue placeholder="Select team member..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(
                  members.reduce(
                    (acc, m) => {
                      if (!acc[m.team]) acc[m.team] = []
                      acc[m.team].push(m)
                      return acc
                    },
                    {} as Record<TeamRole, Array<TeamMember>>
                  )
                ).map(([team, teamMembers]) => (
                  <div key={team}>
                    <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                      {teamConfig[team as TeamRole].label}
                    </div>
                    {teamMembers.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        <div className="flex items-center gap-2">
                          <span>{member.name}</span>
                          <span className="text-xs text-muted-foreground">({member.role})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            {selectedMember && (
              <div className="mt-2 p-2 rounded-lg bg-muted flex items-center gap-2">
                <MemberAvatar member={selectedMember} size="sm" />
                <div>
                  <p className="text-sm font-medium">{selectedMember.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedMember.email}</p>
                </div>
                <TeamBadge team={selectedMember.team} />
              </div>
            )}
          </div>

          {/* Priority */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Priority</Label>
            <div className="flex gap-2">
              {(['low', 'medium', 'high', 'urgent'] as const).map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={priority === p ? 'default' : 'outline'}
                  onClick={() => setPriority(p)}
                  className={priority === p ? priorityConfig[p].bgColor : ''}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Due Date</Label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {/* Notes */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Notes</Label>
            <Textarea
              placeholder="Any additional context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-16"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() =>
                onSubmit({
                  assigneeId,
                  priority,
                  dueDate: dueDate || undefined,
                  notes: notes || undefined,
                })
              }
              disabled={!assigneeId}
              className="flex-1"
            >
              <Send className="h-4 w-4 mr-1" />
              Assign
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================
// Task Detail Modal
// ============================================

interface TaskDetailModalProps {
  task: PilotTask
  members: Array<TeamMember>
  relatedCameraName?: string
  relatedCamera?: CameraConfiguration
  onClose: () => void
  onAssign?: () => void
  onMarkComplete?: () => void
  onResolveSubmit?: (data: { 
    resolutionNotes: string
    uploadedImage?: string
    rois?: Array<ROIConfig>
  }) => void
  onViewCamera?: () => void
}

export function TaskDetailModal({ 
  task, 
  members, 
  relatedCameraName,
  relatedCamera,
  onClose, 
  onAssign,
  onMarkComplete,
  onResolveSubmit,
  onViewCamera 
}: TaskDetailModalProps) {
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isDrawingROI, setIsDrawingROI] = useState(false)
  const [rois, setRois] = useState<Array<ROIConfig>>(relatedCamera?.useCases[0]?.rois ?? [])
  const [currentPoints, setCurrentPoints] = useState<Array<{ x: number; y: number }>>([])
  const [activeTab, setActiveTab] = useState<'details' | 'resolve'>('details')
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const currentAssignment = task.assignments[0]
  const assignee = currentAssignment
    ? members.find((m) => m.id === currentAssignment.assigneeId)
    : undefined
  const pendingDependencies = task.dependencies.filter((d) => d.status === 'pending')
  
  // Get rejection feedback from camera or task
  const rejectionFeedback = relatedCamera?.rejectionFeedback

  // Task type icons and colors
  const taskTypeConfig: Record<PilotTask['type'], { label: string; color: string; bgColor: string }> = {
    'camera-config': { label: 'Configuration', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    'approval': { label: 'Review & Approval', color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
    'cv-processing': { label: 'CV Processing', color: 'text-purple-600', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    'testing': { label: 'Testing', color: 'text-cyan-600', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
    'go-live': { label: 'Go Live', color: 'text-emerald-600', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
    'roi-review': { label: 'ROI Review', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
    'custom': { label: 'Custom Task', color: 'text-gray-600', bgColor: 'bg-gray-100 dark:bg-gray-800' },
  }

  const typeConfig = taskTypeConfig[task.type]

  const handleResolveSubmit = () => {
    if (onResolveSubmit && resolutionNotes.trim()) {
      onResolveSubmit({
        resolutionNotes: resolutionNotes.trim(),
        uploadedImage: uploadedImage ?? undefined,
        rois: rois.length > 0 ? rois : undefined
      })
    }
  }

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Complete ROI drawing
  const completeROI = () => {
    if (currentPoints.length >= 3) {
      const newROI: ROIConfig = {
        id: `roi-${Date.now()}`,
        label: `ROI ${rois.length + 1}`,
        type: 'polygon',
        coordinates: currentPoints,
        color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][rois.length % 5]
      }
      setRois([...rois, newROI])
    }
    setCurrentPoints([])
    setIsDrawingROI(false)
  }

  // Delete ROI
  const deleteROI = (roiId: string) => {
    setRois(rois.filter(r => r.id !== roiId))
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full ${typeConfig.bgColor} ${typeConfig.color}`}>
                  {typeConfig.label}
                </span>
                <TaskStatusBadge status={task.status} />
                {currentAssignment && (
                  <PriorityBadge priority={currentAssignment.priority} />
                )}
              </div>
              <CardTitle className="text-xl">{task.name}</CardTitle>
              <CardDescription>{task.description}</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              ✕
            </Button>
          </div>
          
          {/* Tabs for blocked tasks */}
          {task.status === 'blocked' && onResolveSubmit && (
            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                variant={activeTab === 'details' ? 'default' : 'outline'}
                onClick={() => setActiveTab('details')}
              >
                Feedback Details
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'resolve' ? 'default' : 'outline'}
                onClick={() => setActiveTab('resolve')}
              >
                Resolve with Changes
              </Button>
            </div>
          )}
        </CardHeader>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="space-y-6 p-6">
            {/* ROI Details for roi-review tasks */}
            {task.type === 'roi-review' && task.relatedROI && (
              <div className="p-4 rounded-lg border border-orange-500/30 bg-orange-500/5">
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-orange-500 mt-0.5" />
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-orange-600 dark:text-orange-400">
                        ROI Review Request
                      </h4>
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: task.relatedROI.color }}
                      />
                    </div>
                    
                    {/* ROI Preview - show with snapshot or as standalone shape */}
                    <div className="relative rounded-lg overflow-hidden border aspect-video bg-muted">
                      {relatedCamera?.streamSnapshot ? (
                        <img
                          src={relatedCamera.streamSnapshot}
                          alt="Camera snapshot"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                          <Camera className="h-12 w-12 text-muted-foreground/30" />
                        </div>
                      )}
                      <svg
                        className="absolute inset-0 w-full h-full"
                        style={{ pointerEvents: 'none' }}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                      >
                        {task.relatedROI.coordinates && task.relatedROI.coordinates.length >= 3 && (
                          <polygon
                            points={task.relatedROI.coordinates.map(p => `${p.x},${p.y}`).join(' ')}
                            fill={`${task.relatedROI.color}30`}
                            stroke={task.relatedROI.color}
                            strokeWidth="0.5"
                            vectorEffect="non-scaling-stroke"
                          />
                        )}
                      </svg>
                    </div>
                    
                    {/* ROI Details */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-2 rounded-lg bg-background/50">
                        <p className="text-xs text-muted-foreground mb-1">Label</p>
                        <p className="font-medium">{task.relatedROI.label}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-background/50">
                        <p className="text-xs text-muted-foreground mb-1">Type</p>
                        <p className="font-medium capitalize">{task.relatedROI.type.replace('-', ' ')}</p>
                      </div>
                      {task.relatedUseCaseId && (
                        <div className="p-2 rounded-lg bg-background/50">
                          <p className="text-xs text-muted-foreground mb-1">Use Case</p>
                          <p className="font-medium">
                            {relatedCamera?.useCases.find(u => u.useCaseId === task.relatedUseCaseId)?.useCaseName ?? task.relatedUseCaseId}
                          </p>
                        </div>
                      )}
                      <div className="p-2 rounded-lg bg-background/50">
                        <p className="text-xs text-muted-foreground mb-1">Points</p>
                        <p className="font-medium">{task.relatedROI.coordinates?.length ?? 0}</p>
                      </div>
                      {task.relatedROI.direction && (
                        <div className="p-2 rounded-lg bg-background/50">
                          <p className="text-xs text-muted-foreground mb-1">Direction</p>
                          <p className="font-medium capitalize">{task.relatedROI.direction}</p>
                        </div>
                      )}
                    </div>
                    
                    {/* ROI Comment */}
                    {task.relatedROI.comment && (
                      <div className="p-3 rounded-lg bg-background/50 border">
                        <p className="text-xs text-muted-foreground mb-1">
                          <MessageSquare className="h-3 w-3 inline mr-1" />
                          Comment
                        </p>
                        <p className="text-sm">{task.relatedROI.comment}</p>
                      </div>
                    )}
                    
                    {/* Change Request Details */}
                    {task.relatedROI.changeRequested && (
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
                        <p className="text-xs font-medium text-amber-600 mb-1">Change Requested:</p>
                        <p className="text-sm">{task.relatedROI.changeRequested.comment}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          By {task.relatedROI.changeRequested.requestedBy} • {task.relatedROI.changeRequested.requestedAt}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Related Camera */}
            {relatedCameraName && (
              <div className="p-3 rounded-lg bg-muted/50 border">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Related Camera:</span>
                  <span className="font-medium">{relatedCameraName}</span>
                  {onViewCamera && (
                    <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" onClick={onViewCamera}>
                      <ExternalLink className="h-3 w-3 mr-1" />
                      View Camera
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Pending ROI Change Requests - Show only if there are change requests */}
            {relatedCamera && task.type !== 'roi-review' && relatedCamera.useCases.some(uc => 
              uc.rois.some(roi => roi.changeRequested && !roi.changeRequested.resolved)
            ) && (
              <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <h4 className="font-medium text-sm text-amber-600 dark:text-amber-400">
                    Pending ROI Change Requests
                  </h4>
                  <Badge variant="outline" className="ml-auto text-xs border-amber-500/50 text-amber-600">
                    {relatedCamera.useCases.reduce((sum, uc) => 
                      sum + uc.rois.filter(r => r.changeRequested && !r.changeRequested.resolved).length, 0
                    )} pending
                  </Badge>
                </div>
                
                {/* List of pending change requests */}
                <div className="space-y-3">
                  {relatedCamera.useCases.flatMap(uc => 
                    uc.rois
                      .filter(roi => roi.changeRequested && !roi.changeRequested.resolved)
                      .map(roi => (
                        <div key={roi.id} className="p-3 rounded-lg bg-background border">
                          <div className="flex items-start gap-2 mb-2">
                            <div 
                              className="w-3 h-3 rounded-full mt-0.5 shrink-0" 
                              style={{ backgroundColor: roi.color }}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-sm">{roi.label}</span>
                                <span className="text-xs text-muted-foreground">• {uc.useCaseName}</span>
                              </div>
                              <p className="text-sm mt-1">{roi.changeRequested?.comment}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Requested by {roi.changeRequested?.requestedBy} • {roi.changeRequested?.requestedAt}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {/* Configuration Summary - for camera-config tasks */}
            {relatedCamera && task.type === 'camera-config' && (
              <div className="p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <h4 className="font-medium text-sm">Configuration Summary</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-2 rounded-lg bg-background/50">
                    <p className="text-xs text-muted-foreground mb-1">Use Cases</p>
                    <p className="font-medium">{relatedCamera.useCases.length} configured</p>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <p className="text-xs text-muted-foreground mb-1">Total ROIs</p>
                    <p className="font-medium">{relatedCamera.useCases.reduce((sum, uc) => sum + uc.rois.length, 0)} defined</p>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <p className="text-xs text-muted-foreground mb-1">Status</p>
                    <p className="font-medium capitalize">{relatedCamera.configurationStatus.replace('-', ' ')}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-background/50">
                    <p className="text-xs text-muted-foreground mb-1">Last Updated</p>
                    <p className="font-medium">{new Date(relatedCamera.lastUpdated).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Use Cases List */}
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Configured Use Cases:</p>
                  {relatedCamera.useCases.map(uc => (
                    <div key={uc.useCaseId} className="flex items-center justify-between p-2 rounded-lg bg-background/50 border text-sm">
                      <span>{uc.useCaseName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {uc.rois.length} ROIs
                        </Badge>
                        {uc.rois.some(r => r.changeRequested && !r.changeRequested.resolved) && (
                          <Badge variant="destructive" className="text-xs">
                            Changes Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blocked Reason / Changes Requested - Detailed View */}
            {task.status === 'blocked' && activeTab === 'details' && (
              <div className="space-y-4">
                {/* Main Feedback Card */}
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">
                        Changes Requested
                      </h4>
                      
                      {/* Detailed Rejection Feedback */}
                      {rejectionFeedback ? (
                        <div className="space-y-3">
                          <div className="p-3 rounded-lg bg-background/50">
                            <p className="text-sm">{rejectionFeedback.comment}</p>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Priority</p>
                              <Badge 
                                variant="outline" 
                                className={
                                  rejectionFeedback.priority === 'high' 
                                    ? 'border-red-500 text-red-600' 
                                    : rejectionFeedback.priority === 'medium'
                                      ? 'border-amber-500 text-amber-600'
                                      : 'border-blue-500 text-blue-600'
                                }
                              >
                                {rejectionFeedback.priority.charAt(0).toUpperCase() + rejectionFeedback.priority.slice(1)} Priority
                              </Badge>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Requested By</p>
                              <p className="font-medium">{rejectionFeedback.requestedBy}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Requested On</p>
                              <p className="font-medium">{rejectionFeedback.requestedAt}</p>
                            </div>
                            {rejectionFeedback.affectedUseCases.length > 0 && (
                              <div className="col-span-2">
                                <p className="text-xs text-muted-foreground mb-1">Affected Use Cases</p>
                                <div className="flex flex-wrap gap-1">
                                  {rejectionFeedback.affectedUseCases.map(uc => (
                                    <Badge key={uc} variant="secondary" className="text-xs">
                                      {relatedCamera?.useCases.find(u => u.useCaseId === uc)?.useCaseName ?? uc}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* Show blocked reason prominently */}
                          {currentAssignment?.blockedReason && (
                            <div className="p-3 rounded-lg bg-background/50 border border-red-500/20">
                              <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Requested Changes:</p>
                              <p className="text-sm whitespace-pre-wrap">{currentAssignment.blockedReason}</p>
                            </div>
                          )}
                          
                          {/* Show notes if present */}
                          {currentAssignment?.notes && currentAssignment.notes !== currentAssignment.blockedReason && (
                            <div className="p-3 rounded-lg bg-background/50">
                              <p className="text-xs font-medium text-muted-foreground mb-1">Additional Notes:</p>
                              <p className="text-sm whitespace-pre-wrap">{currentAssignment.notes}</p>
                            </div>
                          )}
                          
                          {/* Fallback message if no specific feedback */}
                          {!currentAssignment?.blockedReason && !currentAssignment?.notes && (
                            <p className="text-sm text-muted-foreground">
                              This task requires changes before it can proceed.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Camera Snapshot Preview */}
                {relatedCamera?.streamSnapshot && (
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Camera Snapshot</Label>
                    <div className="relative rounded-lg overflow-hidden border bg-muted aspect-video">
                      <img 
                        src={relatedCamera.streamSnapshot} 
                        alt="Camera snapshot"
                        className="w-full h-full object-cover"
                      />
                      {relatedCamera.useCases[0]?.rois && relatedCamera.useCases[0].rois.length > 0 && (
                        <div className="absolute inset-0">
                          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                            {relatedCamera.useCases[0].rois.map(roi => (
                              roi.coordinates && roi.coordinates.length >= 3 && (
                                <polygon
                                  key={roi.id}
                                  points={roi.coordinates.map(p => `${p.x},${p.y}`).join(' ')}
                                  fill={`${roi.color}30`}
                                  stroke={roi.color}
                                  strokeWidth="0.5"
                                  vectorEffect="non-scaling-stroke"
                                />
                              )
                            ))}
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Resolve Form with ROI Drawing and Image Upload */}
            {task.status === 'blocked' && activeTab === 'resolve' && onResolveSubmit && (
              <div className="space-y-4">
                {/* Image Upload Section */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    <Image className="h-4 w-4 inline mr-1" />
                    Upload Updated Snapshot
                  </Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  
                  {uploadedImage || relatedCamera?.streamSnapshot ? (
                    <div 
                      className="relative rounded-lg overflow-hidden border bg-muted aspect-video"
                      onClick={(e) => {
                        if (!isDrawingROI) return
                        const rect = e.currentTarget.getBoundingClientRect()
                        const x = ((e.clientX - rect.left) / rect.width) * 100
                        const y = ((e.clientY - rect.top) / rect.height) * 100
                        setCurrentPoints([...currentPoints, { x, y }])
                      }}
                    >
                      <img 
                        src={uploadedImage ?? relatedCamera?.streamSnapshot} 
                        alt="Camera snapshot"
                        className="w-full h-full object-cover"
                      />
                      
                      {/* SVG Overlay for ROI drawing */}
                      <svg 
                        className={`absolute inset-0 w-full h-full ${isDrawingROI ? 'cursor-crosshair' : ''}`}
                        style={{ pointerEvents: isDrawingROI ? 'none' : 'auto' }}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                      >
                        {/* Existing ROIs */}
                        {rois.map(roi => (
                          roi.coordinates && roi.coordinates.length >= 3 && (
                            <g key={roi.id}>
                              <polygon
                                points={roi.coordinates.map(p => `${p.x},${p.y}`).join(' ')}
                                fill={`${roi.color}30`}
                                stroke={roi.color}
                                strokeWidth="0.5"
                                vectorEffect="non-scaling-stroke"
                              />
                              <text
                                x={roi.coordinates[0].x + 1}
                                y={roi.coordinates[0].y + 4}
                                fill={roi.color}
                                fontSize="4"
                                fontWeight="500"
                              >
                                {roi.label}
                              </text>
                            </g>
                          )
                        ))}
                        
                        {/* Current drawing points */}
                        {currentPoints.length > 0 && (
                          <g>
                            {/* Lines between points */}
                            <polyline
                              points={currentPoints.map(p => `${p.x},${p.y}`).join(' ')}
                              fill="none"
                              stroke="#3B82F6"
                              strokeWidth="0.5"
                              strokeDasharray="1,1"
                              vectorEffect="non-scaling-stroke"
                            />
                            {/* Individual points */}
                            {currentPoints.map((point, idx) => (
                              <circle
                                key={idx}
                                cx={point.x}
                                cy={point.y}
                                r="1.5"
                                fill="#3B82F6"
                                stroke="white"
                                strokeWidth="0.3"
                                vectorEffect="non-scaling-stroke"
                              />
                            ))}
                          </g>
                        )}
                      </svg>
                      
                      <div className="absolute top-2 right-2 flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation()
                            fileInputRef.current?.click()
                          }}
                        >
                          <Upload className="h-3 w-3 mr-1" />
                          Replace
                        </Button>
                      </div>
                      
                      {/* Drawing mode indicator */}
                      {isDrawingROI && (
                        <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                          Click to add points ({currentPoints.length} placed)
                        </div>
                      )}
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Click to upload an image</p>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </div>

                {/* ROI Drawing Controls */}
                {(uploadedImage || relatedCamera?.streamSnapshot) && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-medium">
                        <Pencil className="h-4 w-4 inline mr-1" />
                        Regions of Interest (ROI)
                      </Label>
                      <div className="flex gap-2">
                        {isDrawingROI ? (
                          <>
                            <Button size="sm" variant="outline" onClick={() => {
                              setCurrentPoints([])
                              setIsDrawingROI(false)
                            }}>
                              Cancel
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={completeROI}
                              disabled={currentPoints.length < 3}
                              className="bg-emerald-500 hover:bg-emerald-600"
                            >
                              Complete ROI ({currentPoints.length} points)
                            </Button>
                          </>
                        ) : (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setIsDrawingROI(true)}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Draw ROI
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {isDrawingROI && (
                      <p className="text-xs text-muted-foreground mb-2">
                        Click on the image to add points. Need at least 3 points to complete a polygon.
                      </p>
                    )}
                    
                    {/* ROI List */}
                    {rois.length > 0 && (
                      <div className="space-y-2">
                        {rois.map(roi => (
                          <div 
                            key={roi.id}
                            className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border"
                          >
                            <div 
                              className="w-4 h-4 rounded" 
                              style={{ backgroundColor: roi.color }}
                            />
                            <span className="text-sm flex-1">{roi.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {roi.coordinates?.length ?? 0} points
                            </span>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6"
                              onClick={() => deleteROI(roi.id)}
                            >
                              <Trash2 className="h-3 w-3 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Resolution Notes */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Resolution Notes *
                  </Label>
                  <Textarea
                    placeholder="Describe the changes you made to address the requested changes..."
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    className="min-h-25"
                  />
                </div>

                {/* Submit Resolution */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setActiveTab('details')
                      setResolutionNotes('')
                      setUploadedImage(null)
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleResolveSubmit}
                    disabled={!resolutionNotes.trim()}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Submit Resolution
                  </Button>
                </div>
              </div>
            )}

            {/* Regular task details for non-blocked tasks */}
            {(task.status !== 'blocked' || !onResolveSubmit) && (
              <>
                {/* Pending Review Info */}
                {task.status === 'pending-review' && (
                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-amber-600 dark:text-amber-400 mb-1">
                          Awaiting Review
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          This task is waiting for review and approval.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Assignment Details */}
                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Current Assignment
                  </h4>
                  {assignee ? (
                    <div className="p-4 rounded-lg bg-muted/50 border">
                      <div className="flex items-center gap-3">
                        <MemberAvatar member={assignee} size="lg" />
                        <div className="flex-1">
                          <p className="font-medium">{assignee.name}</p>
                          <p className="text-sm text-muted-foreground">{assignee.email}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <TeamBadge team={assignee.team} />
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground capitalize">{assignee.role.replace('-', ' ')}</span>
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <p className="text-muted-foreground">Assigned</p>
                          <p className="font-medium">{currentAssignment?.assignedAt}</p>
                        </div>
                      </div>
                      {currentAssignment?.notes && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Notes:</p>
                          <p className="text-sm">{currentAssignment.notes}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-muted/50 border text-center">
                      <p className="text-sm text-muted-foreground mb-2">No one assigned to this task</p>
                      <Button size="sm" variant="outline" onClick={onAssign}>
                        <UserPlus className="h-3 w-3 mr-1" />
                        Assign Someone
                      </Button>
                    </div>
                  )}
                </div>

                {/* Dependencies */}
                {task.dependencies.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <GitBranch className="h-4 w-4" />
                      Dependencies ({task.dependencies.length})
                    </h4>
                    <div className="space-y-2">
                      {task.dependencies.map((dep) => (
                        <div
                          key={dep.id}
                          className={`flex items-center gap-3 p-3 rounded-lg border ${
                            dep.status === 'satisfied'
                              ? 'bg-emerald-500/5 border-emerald-500/20'
                              : 'bg-amber-500/5 border-amber-500/20'
                          }`}
                        >
                          {dep.status === 'satisfied' ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          ) : (
                            <Clock className="h-5 w-5 text-amber-500" />
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-medium">{dep.dependsOnTaskName}</p>
                            <p className="text-xs text-muted-foreground">
                              {dep.status === 'satisfied' ? 'Completed' : 'Waiting...'}
                            </p>
                          </div>
                          <Badge variant="outline" className={`text-xs ${dep.type === 'blocking' ? 'border-red-500/50 text-red-600' : ''}`}>
                            {dep.type}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    {pendingDependencies.length > 0 && (
                      <p className="text-xs text-amber-600 mt-2">
                        ⚠️ {pendingDependencies.length} blocking dependencies must be completed first
                      </p>
                    )}
                  </div>
                )}

                {/* Assignment History */}
                {task.assignments.length > 1 && (
                  <div>
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Assignment History
                    </h4>
                    <div className="space-y-2">
                      {task.assignments.slice(1).map((assignment) => {
                        const pastAssignee = members.find((m) => m.id === assignment.assigneeId)
                        return (
                          <div key={assignment.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                            {pastAssignee && <MemberAvatar member={pastAssignee} size="sm" />}
                            <div className="flex-1 text-sm">
                              <span className="font-medium">{assignment.assigneeName}</span>
                              <span className="text-muted-foreground"> • {assignment.assignedAt}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">{assignment.status}</Badge>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Timeline */}
                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Timeline
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Created</p>
                      <p className="font-medium">{task.createdAt}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">Last Updated</p>
                      <p className="font-medium">{task.updatedAt}</p>
                    </div>
                    {task.dueDate && (
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-xs text-muted-foreground mb-1">Due Date</p>
                        <p className="font-medium">{task.dueDate}</p>
                      </div>
                    )}
                    {task.completedAt && (
                      <div className="p-3 rounded-lg bg-emerald-500/10">
                        <p className="text-xs text-muted-foreground mb-1">Completed</p>
                        <p className="font-medium text-emerald-600">{task.completedAt}</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex-1" />
          {onAssign && (
            <Button variant="outline" onClick={onAssign}>
              <UserPlus className="h-4 w-4 mr-1" />
              Reassign
            </Button>
          )}
          {onMarkComplete && task.status !== 'completed' && task.status !== 'blocked' && (
            <Button onClick={onMarkComplete} className="bg-emerald-500 hover:bg-emerald-600">
              <Check className="h-4 w-4 mr-1" />
              Mark Complete
            </Button>
          )}
          {task.status === 'blocked' && onResolveSubmit && activeTab === 'details' && (
            <Button 
              onClick={() => setActiveTab('resolve')}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Pencil className="h-4 w-4 mr-1" />
              Resolve Changes
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

// ============================================
// Tasks Dashboard
// ============================================

interface TasksDashboardProps {
  tasks: Array<PilotTask>
  members: Array<TeamMember>
  onTaskSelect?: (taskId: string) => void
  onAssignTask?: (taskId: string) => void
}

export function TasksDashboard({
  tasks,
  members,
  onTaskSelect,
  onAssignTask,
}: TasksDashboardProps) {
  const [filterTeam, setFilterTeam] = useState<TeamRole | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<PilotTask['status'] | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Task stats
  const stats = {
    total: tasks.length,
    blocked: tasks.filter((t) => t.status === 'blocked').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    pendingReview: tasks.filter((t) => t.status === 'pending-review').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  }

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const assigneeTeam = task.assignments[0]?.assigneeTeam
    const matchesTeam = filterTeam === 'all' || assigneeTeam === filterTeam
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus
    const matchesSearch = task.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTeam && matchesStatus && matchesSearch
  })

  // Group by team
  const tasksByAssignee = filteredTasks.reduce(
    (acc, task) => {
      const assigneeId = task.assignments[0]?.assigneeId || 'unassigned'
      if (!acc[assigneeId]) acc[assigneeId] = []
      acc[assigneeId].push(task)
      return acc
    },
    {} as Record<string, Array<PilotTask>>
  )

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-5 gap-3">
        <Card className="p-3">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-xs text-muted-foreground">Total Tasks</div>
        </Card>
        <Card className="p-3 border-red-500/30">
          <div className="text-2xl font-bold text-red-500">{stats.blocked}</div>
          <div className="text-xs text-muted-foreground">Blocked</div>
        </Card>
        <Card className="p-3 border-blue-500/30">
          <div className="text-2xl font-bold text-blue-500">{stats.inProgress}</div>
          <div className="text-xs text-muted-foreground">In Progress</div>
        </Card>
        <Card className="p-3 border-amber-500/30">
          <div className="text-2xl font-bold text-amber-500">{stats.pendingReview}</div>
          <div className="text-xs text-muted-foreground">Pending Review</div>
        </Card>
        <Card className="p-3 border-emerald-500/30">
          <div className="text-2xl font-bold text-emerald-500">{stats.completed}</div>
          <div className="text-xs text-muted-foreground">Completed</div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterTeam} onValueChange={(v) => setFilterTeam(v as TeamRole | 'all')}>
          <SelectTrigger className="w-32">
            <Users className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Teams</SelectItem>
            <SelectItem value="partner">Partner</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="wobot">Wobot</SelectItem>
            <SelectItem value="cv-team">CV Team</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filterStatus}
          onValueChange={(v) => setFilterStatus(v as PilotTask['status'] | 'all')}
        >
          <SelectTrigger className="w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="not-started">Not Started</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="pending-review">Pending Review</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Button>
          <Plus className="h-4 w-4 mr-1" />
          New Task
        </Button>
      </div>

      {/* Tasks List */}
      <ScrollArea className="h-125">
        <div className="space-y-3">
          {Object.entries(tasksByAssignee).map(([assigneeId, assigneeTasks]) => {
            const member = members.find((m) => m.id === assigneeId)
            return (
              <div key={assigneeId}>
                <div className="flex items-center gap-2 mb-2 sticky top-0 bg-background py-1">
                  {member ? (
                    <>
                      <MemberAvatar member={member} size="sm" />
                      <span className="font-medium text-sm">{member.name}</span>
                      <TeamBadge team={member.team} />
                    </>
                  ) : (
                    <>
                      <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-3 w-3 text-muted-foreground" />
                      </div>
                      <span className="font-medium text-sm text-muted-foreground">Unassigned</span>
                    </>
                  )}
                  <Badge variant="outline" className="ml-auto text-xs">
                    {assigneeTasks.length} task{assigneeTasks.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
                <div className="space-y-2 pl-8">
                  {assigneeTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      members={members}
                      onViewDetails={() => onTaskSelect?.(task.id)}
                      onAssign={() => onAssignTask?.(task.id)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
          {filteredTasks.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No tasks found</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ============================================
// Pending Actions Summary
// ============================================

interface PendingActionsSummaryProps {
  tasks: Array<PilotTask>
  members: Array<TeamMember>
  onViewTask?: (taskId: string) => void
}

export function PendingActionsSummary({ tasks, members: _members, onViewTask }: PendingActionsSummaryProps) {
  // Group pending tasks by team
  const pendingByTeam = tasks
    .filter((t) => t.status !== 'completed')
    .reduce(
      (acc, task) => {
        const team = task.assignments[0]?.assigneeTeam ?? 'unassigned'
        acc[team] = acc[team] ?? []
        acc[team].push(task)
        return acc
      },
      {} as Record<string, Array<PilotTask>>
    )

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Pending Actions by Team
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(pendingByTeam).map(([team, teamTasks]) => {
            const blockedCount = teamTasks.filter((t) => t.status === 'blocked').length
            return (
              <div key={team} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {team !== 'unassigned' ? (
                      <TeamBadge team={team as TeamRole} />
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        Unassigned
                      </span>
                    )}
                    <span className="text-sm font-medium">{teamTasks.length} pending</span>
                  </div>
                  {blockedCount > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {blockedCount} blocked
                    </Badge>
                  )}
                </div>
                <div className="space-y-1 pl-4">
                  {teamTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2 text-sm p-2 rounded hover:bg-accent cursor-pointer"
                      onClick={() => onViewTask?.(task.id)}
                    >
                      <TaskStatusBadge status={task.status} />
                      <span className="flex-1 truncate">{task.name}</span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </div>
                  ))}
                  {teamTasks.length > 3 && (
                    <p className="text-xs text-muted-foreground pl-2">
                      +{teamTasks.length - 3} more
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
