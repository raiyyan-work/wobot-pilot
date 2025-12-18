import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  TestTube,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { ScrollArea } from './ui/scroll-area'
import type { CameraConfiguration, ConfigurationStatus } from '@/data/pilot-types'

// Activity/Audit Log Entry
export interface ActivityLogEntry {
  id: string
  timestamp: string
  action: string
  by: string
  role: 'partner' | 'wobot' | 'cv-team' | 'customer' | 'system'
  details?: string
  previousStatus?: ConfigurationStatus
  newStatus?: ConfigurationStatus
}

// Communication Thread
export interface CommunicationMessage {
  id: string
  timestamp: string
  from: string
  role: 'partner' | 'wobot' | 'cv-team' | 'customer'
  message: string
  attachments?: Array<{ name: string; url: string }>
  isInternal?: boolean
}

// Request Changes Modal
interface RequestChangesModalProps {
  config: CameraConfiguration
  onSubmit: (changes: {
    comment: string
    affectedUseCases: Array<string>
    priority: 'low' | 'medium' | 'high'
  }) => void
  onClose: () => void
}

export function RequestChangesModal({
  config,
  onSubmit,
  onClose,
}: RequestChangesModalProps) {
  const [comment, setComment] = useState('')
  const [selectedUseCases, setSelectedUseCases] = useState<Array<string>>([])
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-500">
            <AlertTriangle className="h-5 w-5" />
            Request Changes
          </CardTitle>
          <CardDescription>
            Describe the changes required for {config.cameraName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Priority Selection */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Priority</Label>
            <div className="flex gap-2">
              {(['low', 'medium', 'high'] as const).map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={priority === p ? 'default' : 'outline'}
                  onClick={() => setPriority(p)}
                  className={
                    priority === p
                      ? p === 'high'
                        ? 'bg-red-500 hover:bg-red-600'
                        : p === 'medium'
                          ? 'bg-amber-500 hover:bg-amber-600'
                          : 'bg-blue-500 hover:bg-blue-600'
                      : ''
                  }
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Affected Use Cases */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Affected Use Cases (optional)
            </Label>
            <div className="flex flex-wrap gap-2">
              {config.useCases.map((uc) => (
                <Badge
                  key={uc.useCaseId}
                  variant={selectedUseCases.includes(uc.useCaseId) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    if (selectedUseCases.includes(uc.useCaseId)) {
                      setSelectedUseCases(selectedUseCases.filter((id) => id !== uc.useCaseId))
                    } else {
                      setSelectedUseCases([...selectedUseCases, uc.useCaseId])
                    }
                  }}
                >
                  {uc.useCaseName}
                </Badge>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Describe the changes needed *
            </Label>
            <Textarea
              placeholder="Please describe what changes are required..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-32"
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
                  comment,
                  affectedUseCases: selectedUseCases,
                  priority,
                })
              }
              disabled={!comment.trim()}
              className="flex-1 bg-amber-500 hover:bg-amber-600"
            >
              <Send className="h-4 w-4 mr-1" />
              Request Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Resolve Changes Modal - When changes were requested and user wants to resubmit
interface ResolveChangesModalProps {
  config: CameraConfiguration
  requestedChanges?: string
  onSubmit: (data: { resolution: string; changesDescription: string }) => void
  onClose: () => void
}

export function ResolveChangesModal({
  config,
  requestedChanges,
  onSubmit,
  onClose,
}: ResolveChangesModalProps) {
  const [resolution, setResolution] = useState('')
  const [changesDescription, setChangesDescription] = useState('')

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-500">
            <RefreshCw className="h-5 w-5" />
            Resolve & Resubmit
          </CardTitle>
          <CardDescription>
            Address the requested changes for {config.cameraName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Show requested changes */}
          {requestedChanges && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <h4 className="font-medium text-sm mb-2 text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Requested Changes
              </h4>
              <p className="text-sm text-muted-foreground">{requestedChanges}</p>
            </div>
          )}

          {/* Describe what was changed */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              What changes did you make? *
            </Label>
            <Textarea
              placeholder="Describe the changes you made to address the feedback..."
              value={changesDescription}
              onChange={(e) => setChangesDescription(e.target.value)}
              className="min-h-24"
            />
          </div>

          {/* Resolution notes */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Additional Notes (optional)
            </Label>
            <Textarea
              placeholder="Any additional context or notes for the reviewer..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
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
                  resolution,
                  changesDescription,
                })
              }
              disabled={!changesDescription.trim()}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              <Send className="h-4 w-4 mr-1" />
              Resubmit for Approval
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Approve Modal
interface ApproveModalProps {
  config: CameraConfiguration
  onSubmit: (notes: string) => void
  onClose: () => void
}

export function ApproveModal({ config, onSubmit, onClose }: ApproveModalProps) {
  const [notes, setNotes] = useState('')

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
            Approve Configuration
          </CardTitle>
          <CardDescription>
            Approve {config.cameraName} to proceed to CV Team
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Summary */}
          <div className="p-3 rounded-lg bg-muted">
            <h4 className="font-medium text-sm mb-2">Configuration Summary</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>• {config.useCases.length} use cases configured</p>
              <p>
                • {config.useCases.reduce((sum, uc) => sum + uc.rois.length, 0)} ROIs
                defined
              </p>
              <p>
                •{' '}
                {config.useCases.reduce(
                  (sum, uc) =>
                    sum + uc.clarifications.filter((c) => c.answer).length,
                  0
                )}{' '}
                clarifications answered
              </p>
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Approval Notes (optional)
            </Label>
            <Textarea
              placeholder="Add any notes for the CV team..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-20"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() => onSubmit(notes)}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              <Check className="h-4 w-4 mr-1" />
              Approve & Send to CV Team
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Send to CV Team Modal
interface SendToCVTeamModalProps {
  config: CameraConfiguration
  onSubmit: (data: {
    priority: 'normal' | 'urgent'
    notes: string
    estimatedDate?: string
  }) => void
  onClose: () => void
}

export function SendToCVTeamModal({
  config,
  onSubmit,
  onClose,
}: SendToCVTeamModalProps) {
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal')
  const [notes, setNotes] = useState('')
  const [estimatedDate, setEstimatedDate] = useState('')

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-500">
            <Sparkles className="h-5 w-5" />
            Send to CV Team
          </CardTitle>
          <CardDescription>
            Queue {config.cameraName} for CV team processing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Priority */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Priority</Label>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={priority === 'normal' ? 'default' : 'outline'}
                onClick={() => setPriority('normal')}
              >
                <Clock className="h-3 w-3 mr-1" />
                Normal
              </Button>
              <Button
                size="sm"
                variant={priority === 'urgent' ? 'default' : 'outline'}
                onClick={() => setPriority('urgent')}
                className={priority === 'urgent' ? 'bg-red-500 hover:bg-red-600' : ''}
              >
                <Zap className="h-3 w-3 mr-1" />
                Urgent
              </Button>
            </div>
          </div>

          {/* Estimated Date */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Expected Completion Date
            </Label>
            <input
              type="date"
              value={estimatedDate}
              onChange={(e) => setEstimatedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md border bg-background text-sm"
            />
          </div>

          {/* Notes */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Notes for CV Team
            </Label>
            <Textarea
              placeholder="Any specific instructions for the CV team..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-20"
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
                  priority,
                  notes,
                  estimatedDate: estimatedDate || undefined,
                })
              }
              className="flex-1 bg-purple-500 hover:bg-purple-600"
            >
              <Send className="h-4 w-4 mr-1" />
              Send to CV Team
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// CV Team Complete Modal - When CV team finishes processing
interface CVTeamCompleteModalProps {
  config: CameraConfiguration
  onSubmit: (data: {
    summary: string
    roiAdjustments: boolean
    thresholdUpdates: boolean
    readyForTesting: boolean
  }) => void
  onClose: () => void
}

export function CVTeamCompleteModal({
  config,
  onSubmit,
  onClose,
}: CVTeamCompleteModalProps) {
  const [summary, setSummary] = useState('')
  const [roiAdjustments, setRoiAdjustments] = useState(false)
  const [thresholdUpdates, setThresholdUpdates] = useState(false)
  const [readyForTesting, setReadyForTesting] = useState(true)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
            Mark CV Processing Complete
          </CardTitle>
          <CardDescription>
            Complete CV team processing for {config.cameraName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Work Completed Checklist */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Work Completed</Label>
            {[
              { key: 'roiAdjustments', label: 'ROIs verified and adjusted as needed', checked: roiAdjustments, setChecked: setRoiAdjustments },
              { key: 'thresholdUpdates', label: 'Thresholds configured and optimized', checked: thresholdUpdates, setChecked: setThresholdUpdates },
              { key: 'readyForTesting', label: 'Configuration ready for testing phase', checked: readyForTesting, setChecked: setReadyForTesting },
            ].map(({ key, label, checked, setChecked }) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>

          {/* Summary Notes */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Processing Summary
            </Label>
            <Textarea
              placeholder="Describe what was done, any adjustments made, and notes for testing..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="min-h-24"
            />
          </div>

          {/* Use Cases Summary */}
          <div className="p-3 rounded-lg bg-muted">
            <h4 className="font-medium text-sm mb-2">Configuration Summary</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>• {config.useCases.length} use cases processed</p>
              <p>
                • {config.useCases.reduce((sum, uc) => sum + uc.rois.length, 0)} ROIs
                configured
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() =>
                onSubmit({
                  summary,
                  roiAdjustments,
                  thresholdUpdates,
                  readyForTesting,
                })
              }
              disabled={!summary.trim()}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              <Check className="h-4 w-4 mr-1" />
              Mark Complete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Mark Ready for Testing Modal
interface MarkTestingModalProps {
  config: CameraConfiguration
  onSubmit: (data: { testPlan: string; duration: string }) => void
  onClose: () => void
}

export function MarkTestingModal({
  config,
  onSubmit,
  onClose,
}: MarkTestingModalProps) {
  const [testPlan, setTestPlan] = useState('')
  const [duration, setDuration] = useState('7')

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-500">
            <TestTube className="h-5 w-5" />
            Start Testing Phase
          </CardTitle>
          <CardDescription>
            Begin testing for {config.cameraName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test Duration */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Testing Duration (days)
            </Label>
            <div className="flex gap-2">
              {['3', '7', '14', '30'].map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={duration === d ? 'default' : 'outline'}
                  onClick={() => setDuration(d)}
                >
                  {d} days
                </Button>
              ))}
            </div>
          </div>

          {/* Test Plan */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Test Plan</Label>
            <Textarea
              placeholder="Describe the testing criteria and success metrics..."
              value={testPlan}
              onChange={(e) => setTestPlan(e.target.value)}
              className="min-h-24"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() => onSubmit({ testPlan, duration })}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              <Play className="h-4 w-4 mr-1" />
              Start Testing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Go Live Modal
interface GoLiveModalProps {
  config: CameraConfiguration
  onSubmit: (data: { confirmChecklist: boolean }) => void
  onClose: () => void
}

export function GoLiveModal({ config, onSubmit, onClose }: GoLiveModalProps) {
  const [checklist, setChecklist] = useState({
    roisVerified: false,
    thresholdsSet: false,
    scheduleConfirmed: false,
    customerNotified: false,
  })

  const allChecked = Object.values(checklist).every(Boolean)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-500">
            <Zap className="h-5 w-5" />
            Go Live
          </CardTitle>
          <CardDescription>
            Make {config.cameraName} live in production
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Checklist */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Pre-Launch Checklist</Label>
            {[
              { key: 'roisVerified', label: 'ROIs have been verified and tested' },
              { key: 'thresholdsSet', label: 'All thresholds are properly configured' },
              { key: 'scheduleConfirmed', label: 'Operating schedule is confirmed' },
              { key: 'customerNotified', label: 'Customer has been notified' },
            ].map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent"
              >
                <input
                  type="checkbox"
                  checked={checklist[key as keyof typeof checklist]}
                  onChange={(e) =>
                    setChecklist({ ...checklist, [key]: e.target.checked })
                  }
                  className="h-4 w-4"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>

          {/* Warning */}
          {!allChecked && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
              <p className="text-sm text-amber-600 dark:text-amber-400">
                Complete all checklist items before going live
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() => onSubmit({ confirmChecklist: true })}
              disabled={!allChecked}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              <Zap className="h-4 w-4 mr-1" />
              Go Live
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Activity Log Component
interface ActivityLogProps {
  activities: Array<ActivityLogEntry>
}

export function ActivityLog({ activities }: ActivityLogProps) {
  const roleColors = {
    partner: 'text-blue-500 bg-blue-500/10',
    wobot: 'text-primary bg-primary/10',
    'cv-team': 'text-purple-500 bg-purple-500/10',
    customer: 'text-emerald-500 bg-emerald-500/10',
    system: 'text-zinc-500 bg-zinc-500/10',
  }

  return (
    <ScrollArea className="h-80">
      <div className="space-y-4 pr-4">
        {activities.map((activity, index) => (
          <div key={activity.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium ${roleColors[activity.role]}`}
              >
                {activity.by.charAt(0).toUpperCase()}
              </div>
              {index < activities.length - 1 && (
                <div className="w-px flex-1 bg-border mt-2" />
              )}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{activity.by}</span>
                <Badge variant="outline" className="text-[10px]">
                  {activity.role}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{activity.action}</p>
              {activity.details && (
                <p className="text-xs text-muted-foreground mt-1 p-2 bg-muted rounded">
                  {activity.details}
                </p>
              )}
              {activity.newStatus && (
                <div className="flex items-center gap-1 mt-1 text-xs">
                  {activity.previousStatus && (
                    <>
                      <Badge variant="outline" className="text-[10px]">
                        {activity.previousStatus}
                      </Badge>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </>
                  )}
                  <Badge variant="default" className="text-[10px]">
                    {activity.newStatus}
                  </Badge>
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-1">
                {new Date(activity.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}

// Communication Thread Component
interface CommunicationThreadProps {
  messages: Array<CommunicationMessage>
  onSendMessage: (message: string, isInternal: boolean) => void
}

export function CommunicationThread({
  messages,
  onSendMessage,
}: CommunicationThreadProps) {
  const [newMessage, setNewMessage] = useState('')
  const [isInternal, setIsInternal] = useState(false)

  const roleColors = {
    partner: 'border-blue-500/30 bg-blue-500/5',
    wobot: 'border-primary/30 bg-primary/5',
    'cv-team': 'border-purple-500/30 bg-purple-500/5',
    customer: 'border-emerald-500/30 bg-emerald-500/5',
  }

  return (
    <div className="space-y-4">
      <ScrollArea className="h-64">
        <div className="space-y-3 pr-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded-lg border ${roleColors[msg.role]}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{msg.from}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {msg.role}
                  </Badge>
                  {msg.isInternal && (
                    <Badge variant="secondary" className="text-[10px]">
                      Internal
                    </Badge>
                  )}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(msg.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm">{msg.message}</p>
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {msg.attachments.map((att) => (
                    <a
                      key={att.url}
                      href={att.url}
                      className="text-xs text-primary hover:underline"
                    >
                      📎 {att.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* New Message Input */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="h-3 w-3"
            />
            Internal note (not visible to customer)
          </label>
        </div>
        <div className="flex gap-2">
          <Textarea
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="min-h-16"
          />
          <Button
            onClick={() => {
              onSendMessage(newMessage, isInternal)
              setNewMessage('')
            }}
            disabled={!newMessage.trim()}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// Camera Action Bar - shows available actions based on status
interface CameraActionBarProps {
  config: CameraConfiguration
  onRequestChanges: () => void
  onApprove: () => void
  onSendToCVTeam: () => void
  onMarkCVComplete: () => void
  onResolveChanges: () => void
  onStartTesting: () => void
  onGoLive: () => void
}

export function CameraActionBar({
  config,
  onRequestChanges,
  onApprove,
  onSendToCVTeam,
  onMarkCVComplete,
  onResolveChanges,
  onStartTesting,
  onGoLive,
}: CameraActionBarProps) {
  const status = config.configurationStatus

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Pending Approval Actions */}
      {status === 'pending-approval' && (
        <>
          <Button variant="outline" size="sm" onClick={onRequestChanges}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Request Changes
          </Button>
          <Button size="sm" onClick={onApprove} className="bg-emerald-500 hover:bg-emerald-600">
            <Check className="h-3 w-3 mr-1" />
            Approve
          </Button>
        </>
      )}

      {/* Approved Actions */}
      {status === 'approved' && (
        <>
          <Button variant="outline" size="sm" onClick={onRequestChanges}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Request Changes
          </Button>
          <Button size="sm" onClick={onSendToCVTeam} className="bg-purple-500 hover:bg-purple-600">
            <Sparkles className="h-3 w-3 mr-1" />
            Send to CV Team
          </Button>
        </>
      )}

      {/* In CV Team Queue */}
      {status === 'cv-team-queue' && (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-purple-500">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span className="text-sm font-medium">With CV Team</span>
          </div>
          <Button variant="outline" size="sm" onClick={onRequestChanges}>
            <MessageSquare className="h-3 w-3 mr-1" />
            Add Note
          </Button>
          <Button size="sm" onClick={onMarkCVComplete} className="bg-emerald-500 hover:bg-emerald-600">
            <Check className="h-3 w-3 mr-1" />
            Mark Complete
          </Button>
        </div>
      )}

      {/* Ready for Testing */}
      {status === 'completed' && (
        <>
          <Button variant="outline" size="sm" onClick={onStartTesting}>
            <TestTube className="h-3 w-3 mr-1" />
            Start Testing
          </Button>
          <Button size="sm" onClick={onGoLive} className="bg-emerald-500 hover:bg-emerald-600">
            <Zap className="h-3 w-3 mr-1" />
            Go Live
          </Button>
        </>
      )}

      {/* Rejected - needs revision */}
      {status === 'rejected' && (
        <div className="flex items-center gap-2">
          <Badge variant="destructive" className="text-xs">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Changes Requested
          </Badge>
          <Button size="sm" onClick={onResolveChanges} className="bg-blue-500 hover:bg-blue-600">
            <RefreshCw className="h-3 w-3 mr-1" />
            Resolve & Resubmit
          </Button>
        </div>
      )}

      {/* In Progress */}
      {status === 'in-progress' && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span className="text-sm">Configuration in progress</span>
        </div>
      )}
    </div>
  )
}
