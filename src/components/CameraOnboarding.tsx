import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileQuestion,
  HelpCircle,
  Image,
  Send,
  Settings,
  Target,
  Video,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import { Textarea } from './ui/textarea'
import type {
  Account,
  CameraLocation,
  ClarificationItem,
  ClarificationType,
  Task,
} from '@/data/wobot-data'

interface CameraOnboardingProps {
  account: Account
  onClarificationResponse?: (
    locationId: string,
    taskId: string,
    clarificationId: string,
    response: string
  ) => void
}

const clarificationTypeConfig: Record<
  ClarificationType,
  { icon: React.ReactNode; label: string }
> = {
  'images-required': { icon: <Image className="h-4 w-4" />, label: 'Images Required' },
  'videos-required': { icon: <Video className="h-4 w-4" />, label: 'Videos Required' },
  'threshold-required': {
    icon: <Settings className="h-4 w-4" />,
    label: 'Threshold Required',
  },
  'roi-required': { icon: <Target className="h-4 w-4" />, label: 'ROI Required' },
  'workflow-details': {
    icon: <FileQuestion className="h-4 w-4" />,
    label: 'Workflow Details',
  },
  'camera-positioning': {
    icon: <Camera className="h-4 w-4" />,
    label: 'Camera Positioning',
  },
  other: { icon: <HelpCircle className="h-4 w-4" />, label: 'Other' },
}

function StatusIcon({ status }: { status: Task['status'] }) {
  switch (status) {
    case 'feasible':
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />
    case 'completed':
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />
    case 'clarification-needed':
      return <AlertCircle className="h-5 w-5 text-amber-500" />
    case 'in-progress':
      return <Clock className="h-5 w-5 text-blue-500" />
    case 'blocked':
      return <XCircle className="h-5 w-5 text-red-500" />
  }
}

function ClarificationCard({
  clarification,
  onRespond,
}: {
  clarification: ClarificationItem
  onRespond: (response: string) => void
}) {
  const [response, setResponse] = useState('')
  const [isExpanded, setIsExpanded] = useState(!clarification.resolved)
  const config = clarificationTypeConfig[clarification.type]

  return (
    <div
      className={`p-3 rounded-lg border ${
        clarification.resolved
          ? 'bg-emerald-500/5 border-emerald-500/20'
          : 'bg-amber-500/5 border-amber-500/20'
      }`}
    >
      <div
        className="flex items-start gap-3 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div
          className={
            clarification.resolved ? 'text-emerald-500' : 'text-amber-500'
          }
        >
          {config.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {config.label}
            </span>
            {clarification.resolved && (
              <Badge variant="success" className="text-[10px]">
                Resolved
              </Badge>
            )}
          </div>
          <p className="text-sm mt-1">{clarification.description}</p>
        </div>
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      {isExpanded && !clarification.resolved && (
        <div className="mt-3 pl-7 space-y-2">
          <Textarea
            placeholder="Provide your response or upload relevant files..."
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            className="min-h-[80px] text-sm"
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                onRespond(response)
                setResponse('')
              }}
              disabled={!response.trim()}
            >
              <Send className="h-3 w-3 mr-1" />
              Submit Response
            </Button>
            <Button size="sm" variant="outline">
              <Image className="h-3 w-3 mr-1" />
              Attach Files
            </Button>
          </div>
        </div>
      )}

      {clarification.resolved && clarification.response && (
        <div className="mt-2 pl-7">
          <p className="text-xs text-muted-foreground">Response:</p>
          <p className="text-sm text-emerald-600 dark:text-emerald-400">
            {clarification.response}
          </p>
        </div>
      )}
    </div>
  )
}

function TaskCard({
  task,
  onClarificationResponse,
}: {
  task: Task
  locationId: string
  onClarificationResponse?: (
    taskId: string,
    clarificationId: string,
    response: string
  ) => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const pendingClarifications = task.clarifications.filter((c) => !c.resolved)

  return (
    <div className="border rounded-lg overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <StatusIcon status={task.status} />
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{task.name}</h4>
          <p className="text-xs text-muted-foreground truncate">
            {task.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingClarifications.length > 0 && (
            <Badge variant="warning" className="text-[10px]">
              {pendingClarifications.length} pending
            </Badge>
          )}
          {task.feasible ? (
            <Badge variant="success" className="text-[10px]">
              Feasible
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[10px]">
              TBD
            </Badge>
          )}
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-2 space-y-4 bg-muted/30">
          {task.proposedMethod && (
            <div>
              <h5 className="text-xs font-semibold text-muted-foreground mb-1">
                Proposed Method
              </h5>
              <p className="text-sm bg-primary/5 p-3 rounded-lg border border-primary/10">
                {task.proposedMethod}
              </p>
            </div>
          )}

          {task.requirements.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold text-muted-foreground mb-2">
                Requirements
              </h5>
              <ul className="space-y-1">
                {task.requirements.map((req, i) => (
                  <li
                    key={i}
                    className="text-sm flex items-start gap-2"
                  >
                    <span className="text-primary">•</span>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {task.notes && (
            <div>
              <h5 className="text-xs font-semibold text-muted-foreground mb-1">
                Notes
              </h5>
              <p className="text-sm text-muted-foreground italic">{task.notes}</p>
            </div>
          )}

          {task.clarifications.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold text-muted-foreground mb-2">
                Clarifications ({pendingClarifications.length} pending)
              </h5>
              <div className="space-y-2">
                {task.clarifications.map((clarification) => (
                  <ClarificationCard
                    key={clarification.id}
                    clarification={clarification}
                    onRespond={(response) =>
                      onClarificationResponse?.(task.id, clarification.id, response)
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function LocationCard({
  location,
  onClarificationResponse,
}: {
  location: CameraLocation
  onClarificationResponse?: (
    locationId: string,
    taskId: string,
    clarificationId: string,
    response: string
  ) => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const pendingTasks = location.tasks.filter(
    (t) => t.status === 'clarification-needed' || t.status === 'blocked'
  )

  return (
    <Card
      className={`overflow-hidden ${
        location.status === 'issue' ? 'border-red-500/50' : ''
      }`}
    >
      <CardHeader
        className="cursor-pointer hover:bg-accent/30 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-mono font-bold text-sm">
              {location.code}
            </div>
            <div>
              <CardTitle className="text-base">{location.name}</CardTitle>
              <CardDescription className="text-xs">
                {location.description}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingTasks.length > 0 && (
              <Badge variant="warning">{pendingTasks.length} pending</Badge>
            )}
            <div className="text-right">
              <div className="text-sm font-semibold">
                {location.onboardingProgress}%
              </div>
              <div className="text-xs text-muted-foreground">
                {location.tasks.length} tasks
              </div>
            </div>
            {isExpanded ? (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
        </div>
        <Progress value={location.onboardingProgress} className="mt-3" />
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-3">
          {location.cameraRequirements &&
            location.cameraRequirements.length > 0 && (
              <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <h5 className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                  Camera Requirements
                </h5>
                <ul className="space-y-1">
                  {location.cameraRequirements.map((req, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <Camera className="h-3 w-3 mt-1 text-blue-500" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

          <div className="space-y-2">
            {location.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                locationId={location.id}
                onClarificationResponse={(taskId, clarificationId, response) =>
                  onClarificationResponse?.(
                    location.id,
                    taskId,
                    clarificationId,
                    response
                  )
                }
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function CameraOnboarding({
  account,
  onClarificationResponse,
}: CameraOnboardingProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'issues'>('all')

  const filteredLocations = account.locations.filter((location) => {
    if (filter === 'pending') {
      return location.tasks.some(
        (t) => t.status === 'clarification-needed'
      )
    }
    if (filter === 'issues') {
      return location.status === 'issue' || location.tasks.some((t) => t.status === 'blocked')
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Camera Locations</h2>
          <p className="text-sm text-muted-foreground">
            {account.locations.length} locations · Click to expand and view
            tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('pending')}
          >
            Pending Action
          </Button>
          <Button
            variant={filter === 'issues' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('issues')}
          >
            Issues
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredLocations.map((location) => (
          <LocationCard
            key={location.id}
            location={location}
            onClarificationResponse={onClarificationResponse}
          />
        ))}
      </div>

      {filteredLocations.length === 0 && (
        <div className="text-center py-12">
          <Camera className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            No locations match the selected filter
          </p>
        </div>
      )}
    </div>
  )
}
