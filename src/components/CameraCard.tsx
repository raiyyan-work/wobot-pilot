import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit2,
  MessageSquare,
  MoreHorizontal,
  Settings,
  Sparkles,
  Target,
  Trash2,
  Video,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Progress } from './ui/progress'
import type { CameraConfiguration, ConfigurationStatus } from '@/data/pilot-types'

interface CameraCardProps {
  config: CameraConfiguration
  onClick: () => void
  onQuickAction?: (action: 'approve' | 'reject' | 'edit' | 'delete') => void
}

const statusConfig: Record<
  ConfigurationStatus,
  { label: string; color: string; bgColor: string; icon: typeof CheckCircle2 }
> = {
  'not-started': { 
    label: 'Not Started', 
    color: 'text-zinc-500', 
    bgColor: 'bg-zinc-500',
    icon: Clock 
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'text-blue-500', 
    bgColor: 'bg-blue-500',
    icon: Settings 
  },
  'pending-approval': { 
    label: 'Pending Approval', 
    color: 'text-amber-500', 
    bgColor: 'bg-amber-500',
    icon: Clock 
  },
  approved: { 
    label: 'Approved', 
    color: 'text-emerald-500', 
    bgColor: 'bg-emerald-500',
    icon: Check 
  },
  rejected: { 
    label: 'Needs Changes', 
    color: 'text-red-500', 
    bgColor: 'bg-red-500',
    icon: AlertTriangle 
  },
  'cv-team-queue': { 
    label: 'With CV Team', 
    color: 'text-purple-500', 
    bgColor: 'bg-purple-500',
    icon: Sparkles 
  },
  completed: { 
    label: 'Live', 
    color: 'text-emerald-500', 
    bgColor: 'bg-emerald-500',
    icon: CheckCircle2 
  },
}

export function CameraCard({ config, onClick, onQuickAction }: CameraCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const status = statusConfig[config.configurationStatus]
  const StatusIcon = status.icon

  const pendingClarifications = config.useCases.reduce(
    (sum, uc) => sum + uc.clarifications.filter((c) => !c.answer).length,
    0
  )
  const totalRois = config.useCases.reduce((sum, uc) => sum + uc.rois.length, 0)
  const completedUseCases = config.useCases.filter(uc => uc.status === 'completed').length
  const completionPercent = Math.round(
    (completedUseCases / Math.max(config.useCases.length, 1)) * 100
  )

  return (
    <Card 
      className="col-span-1 group hover:shadow-lg transition-all duration-200 cursor-pointer "
      style={{ borderLeftColor: `var(--${status.color.replace('text-', '')})` }}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Thumbnail/Preview */}
          <div className="h-20 w-28 rounded-lg bg-muted overflow-hidden shrink-0 relative">
            {config.streamSnapshot ? (
              <img
                src={config.streamSnapshot}
                alt={config.cameraName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Camera className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            {config.rtspUrl && (
              <div className="absolute bottom-1 left-1">
                <Badge className="text-[8px] px-1 py-0 bg-black/60">
                  <Video className="h-2 w-2 mr-0.5" />
                  Live
                </Badge>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-sm truncate">{config.cameraName}</h3>
                <p className="text-xs text-muted-foreground truncate">
                  {config.locationId}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 ${status.color}`}
                >
                  <StatusIcon className="h-2.5 w-2.5 mr-0.5" />
                  {status.label}
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowMenu(!showMenu)
                  }}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Use Cases */}
            <div className="flex flex-wrap gap-1 mt-2">
              {config.useCases.slice(0, 3).map((uc) => (
                <Badge key={uc.useCaseId} variant="secondary" className="text-[10px]">
                  {uc.useCaseName}
                </Badge>
              ))}
              {config.useCases.length > 3 && (
                <Badge variant="outline" className="text-[10px]">
                  +{config.useCases.length - 3} more
                </Badge>
              )}
            </div>

            {/* Stats Row */}
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Settings className="h-3 w-3" />
                <span>{config.useCases.length} use cases</span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-3 w-3" />
                <span>{totalRois} ROIs</span>
              </div>
              {pendingClarifications > 0 && (
                <div className="flex items-center gap-1 text-amber-500">
                  <MessageSquare className="h-3 w-3" />
                  <span>{pendingClarifications} pending</span>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mt-3 flex items-center gap-2">
              <Progress value={completionPercent} className="h-1.5 flex-1" />
              <span className="text-[10px] text-muted-foreground w-8">
                {completionPercent}%
              </span>
            </div>

            {/* Status-specific message */}
            {config.configurationStatus === 'rejected' && (
              <div className="mt-2 flex items-center gap-1 text-xs text-red-500">
                <AlertTriangle className="h-3 w-3" />
                <span>Changes requested - click to view feedback</span>
              </div>
            )}
            {config.configurationStatus === 'cv-team-queue' && (
              <div className="mt-2 flex items-center gap-1 text-xs text-purple-500">
                <Sparkles className="h-3 w-3 animate-pulse" />
                <span>Processing by CV Team...</span>
              </div>
            )}
            {config.configurationStatus === 'pending-approval' && (
              <div className="mt-2 flex items-center gap-1 text-xs text-amber-500">
                <Clock className="h-3 w-3" />
                <span>Awaiting approval</span>
              </div>
            )}
          </div>

          {/* Quick Action Arrow */}
          <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-6 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Quick Actions Menu */}
        {showMenu && (
          <div className="absolute right-2 top-12 z-10 bg-popover border rounded-lg shadow-lg p-1 min-w-32">
            <button
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded hover:bg-accent"
              onClick={(e) => {
                e.stopPropagation()
                onQuickAction?.('edit')
                setShowMenu(false)
              }}
            >
              <Edit2 className="h-3 w-3" />
              Edit
            </button>
            {config.configurationStatus === 'pending-approval' && (
              <button
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded hover:bg-accent text-emerald-500"
                onClick={(e) => {
                  e.stopPropagation()
                  onQuickAction?.('approve')
                  setShowMenu(false)
                }}
              >
                <Check className="h-3 w-3" />
                Approve
              </button>
            )}
            <button
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded hover:bg-accent text-destructive"
              onClick={(e) => {
                e.stopPropagation()
                onQuickAction?.('delete')
                setShowMenu(false)
              }}
            >
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Camera list with filtering and stats
interface CameraListSectionProps {
  cameras: Array<CameraConfiguration>
  onCameraClick: (camera: CameraConfiguration) => void
  onAddCamera: () => void
  onQuickAction?: (camera: CameraConfiguration, action: 'approve' | 'reject' | 'edit' | 'delete') => void
}

export function CameraListSection({
  cameras,
  onCameraClick,
  onAddCamera,
  onQuickAction,
}: CameraListSectionProps) {
  const [filter, setFilter] = useState<ConfigurationStatus | 'all'>('all')
  const [sortBy] = useState<'name' | 'status' | 'updated'>('updated')

  const statusCounts = cameras.reduce((acc, cam) => {
    acc[cam.configurationStatus] = (acc[cam.configurationStatus] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const filteredCameras = cameras
    .filter((cam) => filter === 'all' || cam.configurationStatus === filter)
    .sort((a, b) => {
      if (sortBy === 'name') return a.cameraName.localeCompare(b.cameraName)
      if (sortBy === 'status') return a.configurationStatus.localeCompare(b.configurationStatus)
      return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
    })

  const pendingApproval = cameras.filter(c => c.configurationStatus === 'pending-approval').length
  const needsAttention = cameras.reduce(
    (sum, c) => sum + c.useCases.filter(uc => uc.clarifications.some(cl => !cl.answer)).length,
    0
  )

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="flex items-center gap-4">
        <Card className="flex-1">
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Camera className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{cameras.length}</p>
                <p className="text-[10px] text-muted-foreground">Total Cameras</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{pendingApproval}</p>
                <p className="text-[10px] text-muted-foreground">Pending Approval</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{needsAttention}</p>
                <p className="text-[10px] text-muted-foreground">Need Attention</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Zap className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-xl font-bold">
                  {cameras.filter(c => c.configurationStatus === 'completed').length}
                </p>
                <p className="text-[10px] text-muted-foreground">Live</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            All ({cameras.length})
          </Button>
          {Object.entries(statusCounts).map(([status, count]) => (
            <Button
              key={status}
              size="sm"
              variant={filter === status ? 'default' : 'outline'}
              onClick={() => setFilter(status as ConfigurationStatus)}
              className="text-xs"
            >
              {statusConfig[status as ConfigurationStatus].label} ({count})
            </Button>
          ))}
        </div>
        <Button onClick={onAddCamera}>
          <Camera className="h-4 w-4 mr-1" />
          Add Camera
        </Button>
      </div>

      {/* Camera List */}
      {filteredCameras.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {filteredCameras.map((camera) => (
            <CameraCard
              key={camera.id}
              config={camera}
              onClick={() => onCameraClick(camera)}
              onQuickAction={(action) => onQuickAction?.(camera, action)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-medium mb-1">
              {filter === 'all' ? 'No Cameras Added' : 'No Cameras Match Filter'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {filter === 'all'
                ? 'Start by adding your first camera'
                : 'Try a different filter'}
            </p>
            {filter === 'all' && (
              <Button onClick={onAddCamera}>
                <Camera className="h-4 w-4 mr-1" />
                Add First Camera
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
