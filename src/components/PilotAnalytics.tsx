import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Pause,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Progress } from './ui/progress'
import { Badge } from './ui/badge'
import type {
  ConfigurationStatus,
  Pilot,
  PilotStatus,
  PilotTask,
} from '@/data/pilot-types'
import { PIPELINE_STAGES, getPipelineProgress } from '@/data/pilot-types'

interface PilotAnalyticsProps {
  pilots: Array<Pilot>
  onPilotClick?: (pilot: Pilot) => void
}

// Pilot status configuration
const pilotStatusConfig: Record<
  PilotStatus,
  { label: string; color: string; bgColor: string; icon: React.ReactNode }
> = {
  draft: {
    label: 'Draft',
    color: 'text-zinc-500',
    bgColor: 'bg-zinc-500',
    icon: <Clock className="h-4 w-4" />,
  },
  'partner-review': {
    label: 'Partner Review',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  'cv-team': {
    label: 'CV Team',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    icon: <Users className="h-4 w-4" />,
  },
  testing: {
    label: 'Testing',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500',
    icon: <TrendingUp className="h-4 w-4" />,
  },
  live: {
    label: 'Live',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  paused: {
    label: 'Paused',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    icon: <Pause className="h-4 w-4" />,
  },
}

// Camera configuration status config
const cameraStatusConfig: Record<
  ConfigurationStatus,
  { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'secondary' }
> = {
  'not-started': { label: 'Not Started', variant: 'secondary' },
  'in-progress': { label: 'In Progress', variant: 'info' },
  'pending-approval': { label: 'Pending Approval', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  'cv-team-queue': { label: 'CV Team', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
}

// Task status config
const taskStatusConfig: Record<
  PilotTask['status'],
  { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'secondary' }
> = {
  'not-started': { label: 'Not Started', variant: 'secondary' },
  'in-progress': { label: 'In Progress', variant: 'info' },
  'pending-review': { label: 'Pending Review', variant: 'warning' },
  blocked: { label: 'Blocked', variant: 'destructive' },
  completed: { label: 'Completed', variant: 'success' },
}

// Helper functions
function countPilotsByStatus(pilots: Array<Pilot>): Record<PilotStatus, number> {
  const counts: Record<PilotStatus, number> = {
    draft: 0,
    'partner-review': 0,
    'cv-team': 0,
    testing: 0,
    live: 0,
    paused: 0,
  }
  pilots.forEach(pilot => {
    counts[pilot.status]++
  })
  return counts
}

function countCamerasByStatus(pilots: Array<Pilot>): Record<ConfigurationStatus, number> {
  const counts: Record<ConfigurationStatus, number> = {
    'not-started': 0,
    'in-progress': 0,
    'pending-approval': 0,
    approved: 0,
    rejected: 0,
    'cv-team-queue': 0,
    completed: 0,
  }
  pilots.forEach(pilot => {
    pilot.configurations.forEach(camera => {
      counts[camera.configurationStatus]++
    })
  })
  return counts
}

function countTasksByStatus(pilots: Array<Pilot>): Record<PilotTask['status'], number> {
  const counts: Record<PilotTask['status'], number> = {
    'not-started': 0,
    'in-progress': 0,
    'pending-review': 0,
    blocked: 0,
    completed: 0,
  }
  pilots.forEach(pilot => {
    pilot.tasks.forEach(task => {
      counts[task.status]++
    })
  })
  return counts
}

function countTasksByType(pilots: Array<Pilot>): Record<PilotTask['type'], number> {
  const counts: Record<PilotTask['type'], number> = {
    'camera-config': 0,
    approval: 0,
    'cv-processing': 0,
    testing: 0,
    'go-live': 0,
    custom: 0,
    'roi-review': 0,
  }
  pilots.forEach(pilot => {
    pilot.tasks.forEach(task => {
      counts[task.type]++
    })
  })
  return counts
}

function countPendingROIChanges(pilots: Array<Pilot>): number {
  let count = 0
  pilots.forEach(pilot => {
    pilot.configurations.forEach(camera => {
      camera.useCases.forEach(uc => {
        uc.rois.forEach(roi => {
          if (roi.changeRequested && !roi.changeRequested.resolved) {
            count++
          }
        })
      })
    })
  })
  return count
}

function countRejectedConfigs(pilots: Array<Pilot>): number {
  let count = 0
  pilots.forEach(pilot => {
    pilot.configurations.forEach(camera => {
      if (camera.rejectionFeedback && !camera.rejectionFeedback.resolved) {
        count++
      }
    })
  })
  return count
}

function getTotalCameras(pilots: Array<Pilot>): number {
  return pilots.reduce((sum, p) => sum + p.configurations.length, 0)
}

function getTotalTasks(pilots: Array<Pilot>): number {
  return pilots.reduce((sum, p) => sum + p.tasks.length, 0)
}

function getBlockedTasks(pilots: Array<Pilot>): Array<{ pilot: Pilot; task: PilotTask }> {
  const blocked: Array<{ pilot: Pilot; task: PilotTask }> = []
  pilots.forEach(pilot => {
    pilot.tasks
      .filter(t => t.status === 'blocked')
      .forEach(task => blocked.push({ pilot, task }))
  })
  return blocked
}

function getUnassignedTasks(pilots: Array<Pilot>): Array<{ pilot: Pilot; task: PilotTask }> {
  const unassigned: Array<{ pilot: Pilot; task: PilotTask }> = []
  pilots.forEach(pilot => {
    pilot.tasks
      .filter(t => t.status !== 'completed' && t.assignments.length === 0)
      .forEach(task => unassigned.push({ pilot, task }))
  })
  return unassigned
}

function getOverdueTasks(pilots: Array<Pilot>): Array<{ pilot: Pilot; task: PilotTask }> {
  const now = new Date()
  const overdue: Array<{ pilot: Pilot; task: PilotTask }> = []
  pilots.forEach(pilot => {
    pilot.tasks
      .filter(t => {
        if (t.status === 'completed' || !t.dueDate) return false
        return new Date(t.dueDate) < now
      })
      .forEach(task => overdue.push({ pilot, task }))
  })
  return overdue
}

export function PilotAnalytics({ pilots, onPilotClick }: PilotAnalyticsProps) {
  const pilotCounts = countPilotsByStatus(pilots)
  const cameraCounts = countCamerasByStatus(pilots)
  const taskCounts = countTasksByStatus(pilots)
  const taskTypeCounts = countTasksByType(pilots)
  const totalCameras = getTotalCameras(pilots)
  const totalTasks = getTotalTasks(pilots)
  const pendingROIChanges = countPendingROIChanges(pilots)
  const rejectedConfigs = countRejectedConfigs(pilots)
  const blockedTasks = getBlockedTasks(pilots)
  const unassignedTasks = getUnassignedTasks(pilots)
  const overdueTasks = getOverdueTasks(pilots)

  // Calculate completion rates
  const completedCameras = cameraCounts.completed
  const cameraCompletionRate = totalCameras > 0 ? Math.round((completedCameras / totalCameras) * 100) : 0
  const completedTasks = taskCounts.completed
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const livePilots = pilotCounts.live
  const pilotSuccessRate = pilots.length > 0 ? Math.round((livePilots / pilots.length) * 100) : 0

  // Items needing attention
  const needsAttention = blockedTasks.length + pendingROIChanges + rejectedConfigs + unassignedTasks.length

  if (pilots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Pilots Yet</h2>
        <p className="text-muted-foreground max-w-md">
          Start by creating a new pilot from the Pilots page. Analytics will appear here once you have active pilots.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-linear-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pilots</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pilots.length}</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="success">{livePilots} Live</Badge>
              <Badge variant="info">{pilotCounts['cv-team'] + pilotCounts.testing} Active</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {pilotSuccessRate}% success rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Cameras</CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalCameras}</div>
            <Progress value={cameraCompletionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {completedCameras} completed ({cameraCompletionRate}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTasks}</div>
            <Progress value={taskCompletionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {completedTasks} completed ({taskCompletionRate}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-500">{needsAttention}</div>
            <div className="text-xs text-muted-foreground mt-2 space-y-1">
              {blockedTasks.length > 0 && (
                <p className="flex items-center gap-1">
                  <XCircle className="h-3 w-3 text-red-500" />
                  {blockedTasks.length} blocked tasks
                </p>
              )}
              {unassignedTasks.length > 0 && (
                <p className="flex items-center gap-1">
                  <Users className="h-3 w-3 text-zinc-500" />
                  {unassignedTasks.length} unassigned
                </p>
              )}
              {pendingROIChanges > 0 && (
                <p className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 text-amber-500" />
                  {pendingROIChanges} ROI changes
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Overview & Task Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pipeline Overview</CardTitle>
            <CardDescription>
              Distribution of pilots across stages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {PIPELINE_STAGES.map(stage => {
                const count = pilotCounts[stage.status] || 0
                const percentage = pilots.length > 0 ? (count / pilots.length) * 100 : 0
                return (
                  <div key={stage.status} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${stage.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{stage.label}</span>
                        <span className="text-sm text-muted-foreground">{count}</span>
                      </div>
                      <Progress value={percentage} className="mt-1 h-1.5" />
                    </div>
                  </div>
                )
              })}
              {pilotCounts.paused > 0 && (
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Paused</span>
                      <span className="text-sm text-muted-foreground">{pilotCounts.paused}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Task Status</CardTitle>
            <CardDescription>
              Overview of all tasks across pilots
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(Object.entries(taskCounts) as Array<[PilotTask['status'], number]>)
                .filter(([, count]) => count > 0)
                .map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <Badge variant={taskStatusConfig[status].variant}>
                      {taskStatusConfig[status].label}
                    </Badge>
                    <span className="text-lg font-semibold">{count}</span>
                  </div>
                ))}
              {totalTasks === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No tasks yet</p>
              )}
            </div>

            {blockedTasks.length > 0 && (
              <div className="mt-6 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Blocked Tasks</span>
                  <div className="flex items-center gap-1">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="font-medium text-red-500">{blockedTasks.length}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Camera Status & Task Types */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Camera Configuration Status</CardTitle>
            <CardDescription>
              Status of camera configurations across all pilots
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(Object.entries(cameraCounts) as Array<[ConfigurationStatus, number]>)
                .filter(([, count]) => count > 0)
                .map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <Badge variant={cameraStatusConfig[status].variant}>
                      {cameraStatusConfig[status].label}
                    </Badge>
                    <span className="text-lg font-semibold">{count}</span>
                  </div>
                ))}
              {totalCameras === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No cameras configured yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Task Types</CardTitle>
            <CardDescription>
              Breakdown by task category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(Object.entries(taskTypeCounts) as Array<[PilotTask['type'], number]>)
                .filter(([, count]) => count > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([type, count]) => {
                  const typeLabels: Record<PilotTask['type'], string> = {
                    'camera-config': 'Camera Config',
                    approval: 'Approval',
                    'cv-processing': 'CV Processing',
                    testing: 'Testing',
                    'go-live': 'Go Live',
                    custom: 'Custom',
                    'roi-review': 'ROI Review',
                  }
                  return (
                    <div key={type} className="flex items-center justify-between">
                      <span className="text-sm">{typeLabels[type]}</span>
                      <span className="text-sm font-semibold">{count}</span>
                    </div>
                  )
                })}
              {totalTasks === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No tasks yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Individual Pilot Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pilot Progress</CardTitle>
          <CardDescription>
            Individual pilot onboarding status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pilots.map((pilot) => {
              const progress = getPipelineProgress(pilot.status)
              const pilotCameraCount = pilot.configurations.length
              const pilotCompletedCameras = pilot.configurations.filter(c => c.configurationStatus === 'completed').length
              const pilotTaskCount = pilot.tasks.length
              const pilotCompletedTasks = pilot.tasks.filter(t => t.status === 'completed').length
              const pilotBlockedTasks = pilot.tasks.filter(t => t.status === 'blocked').length
              
              return (
                <div
                  key={pilot.id}
                  className={`p-4 rounded-lg border bg-card transition-colors ${onPilotClick ? 'hover:bg-accent/50 cursor-pointer' : ''}`}
                  onClick={() => onPilotClick?.(pilot)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{pilot.name}</span>
                    </div>
                    <Badge 
                      variant={pilot.status === 'live' ? 'success' : pilot.status === 'paused' ? 'warning' : 'default'}
                      className="text-xs"
                    >
                      {pilotStatusConfig[pilot.status].label}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mb-2 truncate">
                    {pilot.company}
                  </p>
                  
                  <Progress value={progress} className="h-2 mb-2" />
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{pilotCompletedCameras}/{pilotCameraCount} cameras</span>
                    <span>{pilotCompletedTasks}/{pilotTaskCount} tasks</span>
                  </div>
                  
                  {pilotBlockedTasks > 0 && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-red-500">
                      <AlertCircle className="h-3 w-3" />
                      {pilotBlockedTasks} blocked
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Overdue Tasks Alert */}
      {overdueTasks.length > 0 && (
        <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-red-600 dark:text-red-400">
              <Clock className="h-5 w-5" />
              Overdue Tasks ({overdueTasks.length})
            </CardTitle>
            <CardDescription>
              Tasks that have passed their due date
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueTasks.slice(0, 5).map(({ pilot, task }) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-2 rounded bg-background/50"
                >
                  <div>
                    <p className="text-sm font-medium">{task.name}</p>
                    <p className="text-xs text-muted-foreground">{pilot.name}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">Overdue</Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Due: {task.dueDate}
                    </p>
                  </div>
                </div>
              ))}
              {overdueTasks.length > 5 && (
                <p className="text-xs text-muted-foreground text-center pt-2">
                  +{overdueTasks.length - 5} more overdue tasks
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
