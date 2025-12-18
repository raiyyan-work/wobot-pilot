import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit2,
  ExternalLink,
  Eye,
  FileQuestion,
  Image,
  MessageSquare,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Sparkles,
  Target,
  Trash2,
  Upload,
  Video,
  X,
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
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Switch } from './ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Textarea } from './ui/textarea'
import { ROIEditor, ROI_COLORS } from './ROIEditor'
import {
  ActivityLog,
  ApproveModal,
  CommunicationThread,
  CVTeamCompleteModal,
  GoLiveModal,
  RequestChangesModal,
  ResolveChangesModal,
  SendToCVTeamModal,
} from './CameraActions'
import type { ActivityLogEntry, CommunicationMessage } from './CameraActions'
import type { CameraConfiguration, ConfigurationStatus, ROIConfig, ROIMessage } from '@/data/pilot-types'
import { PREDEFINED_USE_CASES } from '@/data/use-cases'

interface CameraDetailProps {
  config: CameraConfiguration
  onUpdate: (config: CameraConfiguration) => void
  onClose: () => void
  onStatusChange?: (newStatus: ConfigurationStatus, notes?: string) => void
  onROITaskCreate?: (roi: ROIConfig, useCaseId: string, useCaseName: string) => void
}

const statusConfig: Record<
  ConfigurationStatus,
  { label: string; color: string; bgColor: string }
> = {
  'not-started': { label: 'Not Started', color: 'text-zinc-500', bgColor: 'bg-zinc-500' },
  'in-progress': { label: 'In Progress', color: 'text-blue-500', bgColor: 'bg-blue-500' },
  'pending-approval': { label: 'Pending Approval', color: 'text-amber-500', bgColor: 'bg-amber-500' },
  approved: { label: 'Approved', color: 'text-emerald-500', bgColor: 'bg-emerald-500' },
  rejected: { label: 'Needs Changes', color: 'text-red-500', bgColor: 'bg-red-500' },
  'cv-team-queue': { label: 'With CV Team', color: 'text-purple-500', bgColor: 'bg-purple-500' },
  completed: { label: 'Completed', color: 'text-emerald-500', bgColor: 'bg-emerald-500' },
}

// Clarification Response Component
function ClarificationThread({
  clarification,
  onAnswer,
}: {
  clarification: {
    id: string
    question: string
    answer?: string
    answeredAt?: string
    answeredBy?: string
  }
  onAnswer: (answer: string) => void
}) {
  const [response, setResponse] = useState('')
  const [isExpanded, setIsExpanded] = useState(!clarification.answer)

  return (
    <div className={`p-3 rounded-lg border ${clarification.answer ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
      <div
        className="flex items-start gap-2 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <FileQuestion className={`h-4 w-4 mt-0.5 ${clarification.answer ? 'text-emerald-500' : 'text-amber-500'}`} />
        <div className="flex-1">
          <p className="text-sm font-medium">{clarification.question}</p>
          {clarification.answer && !isExpanded && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 truncate">
              A: {clarification.answer}
            </p>
          )}
        </div>
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      {isExpanded && (
        <div className="mt-3 pl-6 space-y-2">
          {clarification.answer ? (
            <div className="space-y-1">
              <p className="text-sm text-emerald-600 dark:text-emerald-400">
                {clarification.answer}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Answered by {clarification.answeredBy} on{' '}
                {new Date(clarification.answeredAt || '').toLocaleDateString()}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Textarea
                placeholder="Type your response..."
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                className="min-h-20 text-sm"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    onAnswer(response)
                    setResponse('')
                  }}
                  disabled={!response.trim()}
                >
                  <Send className="h-3 w-3 mr-1" />
                  Submit Answer
                </Button>
                <Button size="sm" variant="outline">
                  <Image className="h-3 w-3 mr-1" />
                  Attach
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ROI Detail Modal Component - View/Edit ROI with comments and change requests
interface ROIDetailModalProps {
  roi: ROIConfig
  useCaseName: string
  streamSnapshot?: string
  onClose: () => void
  onUpdate: (updatedRoi: ROIConfig) => void
  onRequestChange: (roi: ROIConfig, comment: string) => void
  onDelete: () => void
}

function ROIDetailModal({
  roi,
  useCaseName,
  streamSnapshot,
  onClose,
  onUpdate,
  onRequestChange,
  onDelete,
}: ROIDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [label, setLabel] = useState(roi.label)
  const [comment, setComment] = useState(roi.comment ?? '')
  const [changeComment, setChangeComment] = useState('')
  const [showChangeRequest, setShowChangeRequest] = useState(false)
  const [isDrawingMode, setIsDrawingMode] = useState(false)
  const [editedCoordinates, setEditedCoordinates] = useState(roi.coordinates ?? [])
  const [selectedColor, setSelectedColor] = useState(roi.color)
  const [messages, setMessages] = useState<Array<ROIMessage>>(roi.messages ?? [])
  const [newMessage, setNewMessage] = useState('')

  // TODO: Get actual current user from auth context
  const currentUser = { name: 'Current User', team: 'partner' as const }

  const teamColors: Record<string, string> = {
    partner: 'bg-amber-500',
    customer: 'bg-blue-500',
    wobot: 'bg-emerald-500',
    'cv-team': 'bg-purple-500',
  }

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: ROIMessage = {
        id: `msg-${Date.now()}`,
        content: newMessage.trim(),
        sender: currentUser.name,
        senderTeam: currentUser.team,
        timestamp: new Date().toISOString(),
      }
      setMessages([...messages, message])
      setNewMessage('')
    }
  }

  const handleSave = () => {
    onUpdate({
      ...roi,
      label,
      comment: comment.trim() || undefined,
      color: selectedColor,
      coordinates: editedCoordinates.length > 0 ? editedCoordinates : roi.coordinates,
      messages,
    })
    setIsEditing(false)
  }

  const handleRequestChange = () => {
    if (changeComment.trim()) {
      onRequestChange(roi, changeComment.trim())
      setChangeComment('')
      setShowChangeRequest(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="pb-4 border-b">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <div className="relative group">
                    <div 
                      className="w-5 h-5 rounded cursor-pointer ring-2 ring-offset-1 ring-offset-background transition-all"
                      style={{ backgroundColor: selectedColor }}
                    />
                    <div className="absolute left-0 top-7 z-10 hidden group-hover:flex gap-1.5 p-2 bg-popover border rounded-lg shadow-lg">
                      {ROI_COLORS.map(color => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setSelectedColor(color.value)}
                          className={`w-6 h-6 rounded transition-all hover:scale-110 ${
                            selectedColor === color.value ? 'ring-2 ring-foreground' : ''
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    className="w-5 h-5 rounded shadow-sm"
                    style={{ backgroundColor: selectedColor }}
                  />
                )}
                {isEditing ? (
                  <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    className="h-7 text-sm font-medium w-48"
                  />
                ) : (
                  <CardTitle className="text-lg">{roi.label}</CardTitle>
                )}
                <Badge variant="outline" className="text-xs">
                  {roi.type}
                </Badge>
              </div>
              <CardDescription>
                {useCaseName} • {roi.coordinates?.length ?? 0} points
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="space-y-4 p-4">
            {/* ROI Preview with Drawing */}
            {streamSnapshot && (
              <div>
                <Label className="text-sm font-medium mb-2 block">ROI Preview</Label>
                <div
                  className={`relative rounded-lg overflow-hidden border-2 aspect-video ${
                    isDrawingMode ? 'border-primary cursor-crosshair' : 'border-muted'
                  }`}
                  onClick={(e) => {
                    if (!isDrawingMode) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    const x = ((e.clientX - rect.left) / rect.width) * 100
                    const y = ((e.clientY - rect.top) / rect.height) * 100
                    setEditedCoordinates([...editedCoordinates, { x, y }])
                  }}
                >
                  <img
                    src={streamSnapshot}
                    alt="Camera snapshot"
                    className="w-full h-full object-cover"
                  />
                  <svg
                    className="absolute inset-0 w-full h-full"
                    style={{ pointerEvents: 'none' }}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {/* Current ROI polygon */}
                    {((isDrawingMode ? editedCoordinates : roi.coordinates) ?? []).length >= 3 && (
                      <g>
                        <polygon
                          points={(isDrawingMode ? editedCoordinates : roi.coordinates ?? [])
                            .map((p) => `${p.x},${p.y}`)
                            .join(' ')}
                          fill={`${selectedColor}40`}
                          stroke={selectedColor}
                          strokeWidth="0.8"
                          vectorEffect="non-scaling-stroke"
                        />
                        {/* Corner points */}
                        {(isDrawingMode ? editedCoordinates : roi.coordinates ?? []).map((p, idx) => (
                          <circle
                            key={idx}
                            cx={p.x}
                            cy={p.y}
                            r="1.2"
                            fill={selectedColor}
                            stroke="white"
                            strokeWidth="0.4"
                            vectorEffect="non-scaling-stroke"
                          />
                        ))}
                        {/* Label background */}
                        {!isDrawingMode && roi.coordinates && roi.coordinates.length > 0 && (
                          <>
                            <rect
                              x={roi.coordinates[0].x}
                              y={roi.coordinates[0].y - 5}
                              width={label.length * 2.5 + 2}
                              height="5"
                              fill={selectedColor}
                              rx="1"
                            />
                            <text
                              x={roi.coordinates[0].x + 1}
                              y={roi.coordinates[0].y - 1.5}
                              fill="white"
                              fontSize="3"
                              fontWeight="700"
                            >
                              {label}
                            </text>
                          </>
                        )}
                      </g>
                    )}
                    {/* Drawing points */}
                    {isDrawingMode &&
                      editedCoordinates.map((point, idx) => (
                        <circle
                          key={idx}
                          cx={point.x}
                          cy={point.y}
                          r="1.8"
                          fill={selectedColor}
                          stroke="white"
                          strokeWidth="0.5"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                  </svg>
                  {isDrawingMode && (
                    <div 
                      className="absolute bottom-2 left-2 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg"
                      style={{ backgroundColor: selectedColor }}
                    >
                      Click to add points ({editedCoordinates.length} placed)
                    </div>
                  )}
                </div>
                {isEditing && (
                  <div className="flex gap-2 mt-2">
                    {isDrawingMode ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditedCoordinates(roi.coordinates ?? [])
                            setIsDrawingMode(false)
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditedCoordinates([])}
                        >
                          Clear
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setIsDrawingMode(false)}
                          disabled={editedCoordinates.length < 3}
                        >
                          Done ({editedCoordinates.length} pts)
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditedCoordinates(roi.coordinates ?? [])
                          setIsDrawingMode(true)
                        }}
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Redraw ROI
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Comment Section */}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                <MessageSquare className="h-4 w-4 inline mr-1" />
                Notes / Comments
              </Label>
              {isEditing ? (
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add notes about this ROI (e.g., coverage area, special instructions)..."
                  className="min-h-20"
                />
              ) : roi.comment ? (
                <div className="p-3 rounded-lg bg-muted/50 border text-sm">
                  {roi.comment}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No comments added</p>
              )}
            </div>

            {/* Discussion Thread */}
            <div>
              <Label className="text-sm font-medium mb-2 block">
                <MessageSquare className="h-4 w-4 inline mr-1" />
                Discussion ({messages.length})
              </Label>
              <div className="max-h-40 overflow-y-auto space-y-2 bg-muted/30 rounded-lg p-3 border">
                {messages.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-2">
                    No messages yet. Start a discussion about this ROI.
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="flex gap-2 text-sm">
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${teamColors[msg.senderTeam] || 'bg-gray-500'}`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="font-medium truncate">{msg.sender}</span>
                          <Badge variant="outline" className="text-[9px] px-1 py-0 capitalize">
                            {msg.senderTeam === 'cv-team' ? 'CV Team' : msg.senderTeam}
                          </Badge>
                          <span className="text-muted-foreground text-xs">
                            {new Date(msg.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground break-words">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="Add a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  className="text-sm"
                />
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Change Request Section */}
            {roi.changeRequested && !roi.changeRequested.resolved && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-red-600 dark:text-red-400 mb-1">
                      Change Requested
                    </h4>
                    <p className="text-sm">{roi.changeRequested.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      By {roi.changeRequested.requestedBy} • {roi.changeRequested.requestedAt}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Request Change Form */}
            {showChangeRequest && (
              <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <Label className="text-sm font-medium mb-2 block">
                  Request Changes to this ROI
                </Label>
                <Textarea
                  value={changeComment}
                  onChange={(e) => setChangeComment(e.target.value)}
                  placeholder="Describe what changes are needed for this ROI..."
                  className="min-h-20 mb-3"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowChangeRequest(false)
                      setChangeComment('')
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleRequestChange}
                    disabled={!changeComment.trim()}
                    className="bg-amber-500 hover:bg-amber-600"
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Submit Request
                  </Button>
                </div>
              </div>
            )}

            {/* ROI Details */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Details</Label>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Type</p>
                  <p className="font-medium capitalize">{roi.type.replace('-', ' ')}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Points</p>
                  <p className="font-medium">{roi.coordinates?.length ?? 0}</p>
                </div>
                {roi.direction && (
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Direction</p>
                    <p className="font-medium capitalize">{roi.direction}</p>
                  </div>
                )}
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Color</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: roi.color }}
                    />
                    <span className="font-mono text-xs">{roi.color}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t flex items-center gap-2 shrink-0">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <div className="flex-1" />
              <Button onClick={handleSave} className="bg-emerald-500 hover:bg-emerald-600">
                <Check className="h-4 w-4 mr-1" />
                Save Changes
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <div className="flex-1" />
              {!showChangeRequest && (
                <Button
                  variant="outline"
                  onClick={() => setShowChangeRequest(true)}
                  className="text-amber-600 border-amber-500/50 hover:bg-amber-500/10"
                >
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Request Change
                </Button>
              )}
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit2 className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={onDelete}
                className="text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  )
}

// Use Case Configuration Component
function UseCaseConfig({
  useCase,
  streamSnapshot,
  onUpdate,
  onROIClick,
  onROIDelete,
}: {
  useCase: CameraConfiguration['useCases'][0]
  streamSnapshot?: string
  onUpdate: (updates: Partial<CameraConfiguration['useCases'][0]>) => void
  onROIClick?: (roi: ROIConfig) => void
  onROIDelete?: (roiId: string) => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showAddROI, setShowAddROI] = useState(false)
  const useCaseInfo = PREDEFINED_USE_CASES.find((uc) => uc.id === useCase.useCaseId)
  const pendingClarifications = useCase.clarifications.filter((c) => !c.answer).length

  return (
    <Card>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <Switch
            checked={useCase.enabled}
            onClick={(e) => e.stopPropagation()}
            onCheckedChange={(enabled) => onUpdate({ enabled })}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{useCase.useCaseName}</span>
              <Badge
                variant={
                  useCase.status === 'completed'
                    ? 'success'
                    : useCase.status === 'pending-approval'
                      ? 'warning'
                      : 'default'
                }
                className="text-[10px]"
              >
                {useCase.status.replace('-', ' ')}
              </Badge>
            </div>
            {useCaseInfo && (
              <p className="text-xs text-muted-foreground">{useCaseInfo.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {pendingClarifications > 0 && (
            <Badge variant="warning" className="text-[10px]">
              {pendingClarifications} pending
            </Badge>
          )}
          {useCase.rois.length > 0 && (
            <Badge variant="outline" className="text-[10px]">
              {useCase.rois.length} ROI(s)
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
        <CardContent className="border-t pt-4 space-y-4">
          {/* ROI Section */}
          <div>
            <Label className="text-xs font-medium flex items-center gap-1 mb-2">
              <Target className="h-3 w-3" />
              Regions of Interest
            </Label>
            {useCase.rois.length > 0 ? (
              <div className="space-y-2">
                {useCase.rois.map((roi) => (
                  <div
                    key={roi.id}
                    className="flex items-center justify-between p-2 rounded border bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => onROIClick?.(roi)}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: roi.color }}
                      />
                      <span className="text-sm">{roi.label}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {roi.type}
                      </Badge>
                      {roi.changeRequested && !roi.changeRequested.resolved && (
                        <Badge variant="destructive" className="text-[10px]">
                          Change Requested
                        </Badge>
                      )}
                      {roi.comment && (
                        <MessageSquare className="h-3 w-3 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation()
                          onROIClick?.(roi)
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          onROIDelete?.(roi.id)
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded border-2 border-dashed text-center">
                <Target className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No ROIs defined yet</p>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => setShowAddROI(true)}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add ROI
                </Button>
              </div>
            )}
            
            {/* Add ROI inline editor */}
            {showAddROI && streamSnapshot && (
              <div className="mt-3 p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs font-medium">Draw New ROI</Label>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-5 w-5"
                    onClick={() => setShowAddROI(false)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                <ROIEditor
                  rois={useCase.rois}
                  onRoisChange={(newRois) => {
                    onUpdate({ rois: newRois })
                    if (newRois.length > useCase.rois.length) {
                      // A new ROI was added, close the editor
                      setShowAddROI(false)
                    }
                  }}
                  streamSnapshot={streamSnapshot}
                  compact
                />
              </div>
            )}
            
            {/* Add ROI button when there are existing ROIs */}
            {useCase.rois.length > 0 && !showAddROI && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => setShowAddROI(true)}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add ROI
              </Button>
            )}
          </div>

          {/* Thresholds */}
          {useCaseInfo && useCaseInfo.requiredInputs.length > 0 && (
            <div>
              <Label className="text-xs font-medium flex items-center gap-1 mb-2">
                <Settings className="h-3 w-3" />
                Configuration
              </Label>
              <div className="space-y-2">
                {useCaseInfo.requiredInputs.map((input) => (
                  <div key={input.id} className="flex items-center gap-2">
                    <Label className="text-xs w-32 shrink-0">{input.label}</Label>
                    <Input
                      type={input.type === 'number' ? 'number' : 'text'}
                      placeholder={input.placeholder}
                      value={(useCase.inputs[input.id] as string) || ''}
                      onChange={(e) =>
                        onUpdate({
                          inputs: { ...useCase.inputs, [input.id]: e.target.value },
                        })
                      }
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Schedule */}
          <div>
            <Label className="text-xs font-medium flex items-center gap-1 mb-2">
              <Clock className="h-3 w-3" />
              Schedule
            </Label>
            <div className="flex items-center gap-2">
              <Switch
                checked={useCase.schedule?.enabled}
                onCheckedChange={(enabled) =>
                  onUpdate({ schedule: { ...useCase.schedule, enabled } })
                }
              />
              <span className="text-xs text-muted-foreground">Enable scheduling</span>
            </div>
            {useCase.schedule?.enabled && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <Label className="text-[10px]">Start Time</Label>
                  <Input
                    type="time"
                    value={useCase.schedule.startTime || ''}
                    onChange={(e) =>
                      onUpdate({
                        schedule: { ...useCase.schedule, enabled: true, startTime: e.target.value },
                      })
                    }
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-[10px]">End Time</Label>
                  <Input
                    type="time"
                    value={useCase.schedule.endTime || ''}
                    onChange={(e) =>
                      onUpdate({
                        schedule: { ...useCase.schedule, enabled: true, endTime: e.target.value },
                      })
                    }
                    className="h-8"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Clarifications */}
          {useCase.clarifications.length > 0 && (
            <div>
              <Label className="text-xs font-medium flex items-center gap-1 mb-2">
                <MessageSquare className="h-3 w-3" />
                Clarifications
              </Label>
              <div className="space-y-2">
                {useCase.clarifications.map((clar) => (
                  <ClarificationThread
                    key={clar.id}
                    clarification={clar}
                    onAnswer={(answer) => {
                      const updatedClarifications = useCase.clarifications.map((c) =>
                        c.id === clar.id
                          ? {
                              ...c,
                              answer,
                              answeredAt: new Date().toISOString(),
                              answeredBy: 'You',
                            }
                          : c
                      )
                      onUpdate({ clarifications: updatedClarifications })
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Add Clarification */}
          <Button size="sm" variant="outline" className="w-full">
            <MessageSquare className="h-3 w-3 mr-1" />
            Ask Question
          </Button>
        </CardContent>
      )}
    </Card>
  )
}

// Main Camera Detail Component
export function CameraDetail({
  config,
  onUpdate,
  onClose,
  onStatusChange,
  onROITaskCreate,
}: CameraDetailProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [newNote, setNewNote] = useState('')
  
  // Modal states
  const [showRequestChanges, setShowRequestChanges] = useState(false)
  const [showApprove, setShowApprove] = useState(false)
  const [showSendToCVTeam, setShowSendToCVTeam] = useState(false)
  const [showCVComplete, setShowCVComplete] = useState(false)
  const [showResolveChanges, setShowResolveChanges] = useState(false)
  const [showGoLive, setShowGoLive] = useState(false)
  const [lastRequestedChanges, setLastRequestedChanges] = useState<string | undefined>()
  
  // ROI Detail Modal state
  const [selectedROI, setSelectedROI] = useState<{
    roi: ROIConfig
    useCaseId: string
    useCaseName: string
  } | null>(null)
  
  // Activity log
  const [activityLog, setActivityLog] = useState<Array<ActivityLogEntry>>([
    { 
      id: '1', 
      action: 'Camera configuration created', 
      by: 'System', 
      role: 'system',
      timestamp: config.lastUpdated,
      newStatus: 'in-progress'
    },
    { 
      id: '2', 
      action: 'Use cases configured', 
      by: 'John Smith',
      role: 'partner', 
      timestamp: config.lastUpdated,
      details: `${config.useCases.length} use cases added`
    },
    { 
      id: '3', 
      action: 'Submitted for review', 
      by: 'John Smith',
      role: 'partner', 
      timestamp: config.lastUpdated,
      previousStatus: 'in-progress',
      newStatus: 'pending-approval'
    },
  ])
  
  // Communication messages
  const [messages, setMessages] = useState<Array<CommunicationMessage>>([
    {
      id: '1',
      timestamp: config.lastUpdated,
      from: 'System',
      role: 'wobot',
      message: 'Camera configuration has been submitted for review.',
    }
  ])

  const status = statusConfig[config.configurationStatus]
  const totalClarifications = config.useCases.reduce(
    (sum, uc) => sum + uc.clarifications.length,
    0
  )
  const pendingClarifications = config.useCases.reduce(
    (sum, uc) => sum + uc.clarifications.filter((c) => !c.answer).length,
    0
  )
  const completionPercent = Math.round(
    (config.useCases.filter((uc) => uc.status === 'completed').length /
      Math.max(config.useCases.length, 1)) *
      100
  )

  const handleUseCaseUpdate = (
    useCaseId: string,
    updates: Partial<CameraConfiguration['useCases'][0]>
  ) => {
    const updatedUseCases = config.useCases.map((uc) =>
      uc.useCaseId === useCaseId ? { ...uc, ...updates } : uc
    )
    onUpdate({ ...config, useCases: updatedUseCases })
  }

  // ROI handlers
  const handleROIUpdate = (useCaseId: string, updatedRoi: ROIConfig) => {
    const updatedUseCases = config.useCases.map((uc) =>
      uc.useCaseId === useCaseId
        ? { ...uc, rois: uc.rois.map((r) => (r.id === updatedRoi.id ? updatedRoi : r)) }
        : uc
    )
    onUpdate({ ...config, useCases: updatedUseCases })
    setSelectedROI(null)
  }

  const handleROIDelete = (useCaseId: string, roiId: string) => {
    const updatedUseCases = config.useCases.map((uc) =>
      uc.useCaseId === useCaseId
        ? { ...uc, rois: uc.rois.filter((r) => r.id !== roiId) }
        : uc
    )
    onUpdate({ ...config, useCases: updatedUseCases })
    setSelectedROI(null)
  }

  const handleROIChangeRequest = (useCaseId: string, roi: ROIConfig, comment: string) => {
    const updatedRoi: ROIConfig = {
      ...roi,
      changeRequested: {
        comment,
        requestedBy: 'Current User',
        requestedAt: new Date().toLocaleDateString(),
      },
    }
    handleROIUpdate(useCaseId, updatedRoi)

    // Get use case name
    const useCase = config.useCases.find(uc => uc.useCaseId === useCaseId)
    const useCaseName = useCase?.useCaseName ?? 'Unknown Use Case'

    // Create an ROI review task
    if (onROITaskCreate) {
      onROITaskCreate(updatedRoi, useCaseId, useCaseName)
    }

    // Add to activity log
    setActivityLog((prev) => [
      {
        id: `activity-${Date.now()}`,
        action: `Change requested for ROI "${roi.label}"`,
        by: 'Current User',
        role: 'partner',
        timestamp: new Date().toISOString(),
        details: comment,
      },
      ...prev,
    ])

    // Add message
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'Partner',
        role: 'partner',
        message: `ROI Change Request for "${roi.label}": ${comment}`,
      },
    ])
  }

  // Action handlers
  const handleRequestChanges = (data: { comment: string; affectedUseCases: Array<string>; priority: 'low' | 'medium' | 'high' }) => {
    // Save the requested changes for later reference
    setLastRequestedChanges(data.comment)
    
    // Add to activity log
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: 'Changes requested',
        by: 'Reviewer',
        role: 'wobot',
        timestamp: new Date().toISOString(),
        details: data.comment,
        previousStatus: config.configurationStatus,
        newStatus: 'rejected',
      },
      ...prev,
    ])
    
    // Add message
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'Wobot Team',
        role: 'wobot',
        message: `Changes requested (${data.priority} priority): ${data.comment}`,
      }
    ])
    
    // Update status
    onStatusChange?.('rejected', data.comment)
    setShowRequestChanges(false)
  }

  const handleResolveChanges = (data: { resolution: string; changesDescription: string }) => {
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: 'Changes resolved and resubmitted',
        by: 'Partner',
        role: 'partner',
        timestamp: new Date().toISOString(),
        details: data.changesDescription,
        previousStatus: config.configurationStatus,
        newStatus: 'pending-approval',
      },
      ...prev,
    ])
    
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'Partner',
        role: 'partner',
        message: `✅ Changes addressed: ${data.changesDescription}${data.resolution ? `\n\nAdditional notes: ${data.resolution}` : ''}`,
      }
    ])
    
    // Clear the last requested changes
    setLastRequestedChanges(undefined)
    
    // Update status back to pending-approval
    onStatusChange?.('pending-approval', data.changesDescription)
    setShowResolveChanges(false)
  }

  const handleApprove = (notes: string) => {
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: 'Configuration approved',
        by: 'Reviewer',
        role: 'wobot',
        timestamp: new Date().toISOString(),
        details: notes || 'Approved without additional notes',
        previousStatus: config.configurationStatus,
        newStatus: 'approved',
      },
      ...prev,
    ])
    
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'Wobot Team',
        role: 'wobot',
        message: `Configuration has been approved! ${notes ? `Notes: ${notes}` : ''}`,
      }
    ])
    
    onStatusChange?.('approved', notes)
    setShowApprove(false)
  }

  const handleSendToCVTeam = (data: { priority: 'normal' | 'urgent'; notes: string; estimatedDate?: string }) => {
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: `Sent to CV Team (${data.priority} priority)`,
        by: 'Wobot Team',
        role: 'wobot',
        timestamp: new Date().toISOString(),
        details: data.notes || undefined,
        previousStatus: config.configurationStatus,
        newStatus: 'cv-team-queue',
      },
      ...prev,
    ])
    
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'Wobot Team',
        role: 'wobot',
        message: `Configuration sent to CV Team for processing. ${data.estimatedDate ? `Expected completion: ${data.estimatedDate}` : ''}`,
      }
    ])
    
    onStatusChange?.('cv-team-queue', data.notes)
    setShowSendToCVTeam(false)
  }

  const handleCVComplete = (data: { summary: string; roiAdjustments: boolean; thresholdUpdates: boolean; readyForTesting: boolean }) => {
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: 'CV Team processing completed',
        by: 'CV Team',
        role: 'cv-team',
        timestamp: new Date().toISOString(),
        details: data.summary,
        previousStatus: config.configurationStatus,
        newStatus: 'completed',
      },
      ...prev,
    ])
    
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'CV Team',
        role: 'cv-team',
        message: `✅ CV processing complete! ${data.summary}`,
      }
    ])
    
    onStatusChange?.('completed', data.summary)
    setShowCVComplete(false)
  }

  const handleGoLive = () => {
    setActivityLog(prev => [
      {
        id: `activity-${Date.now()}`,
        action: 'Camera is now LIVE',
        by: 'System',
        role: 'system',
        timestamp: new Date().toISOString(),
        previousStatus: config.configurationStatus,
        newStatus: 'completed',
      },
      ...prev,
    ])
    
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'System',
        role: 'wobot',
        message: '🎉 Camera is now live in production!',
      }
    ])
    
    onStatusChange?.('completed')
    setShowGoLive(false)
  }

  const handleSendMessage = (message: string, isInternal: boolean) => {
    setMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: 'You',
        role: 'partner',
        message,
        isInternal,
      }
    ])
  }

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="border-b p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Camera className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold">{config.cameraName}</h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${status.bgColor}`} />
                <span className={`text-xs ${status.color}`}>{status.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {config.configurationStatus === 'pending-approval' && (
            <>
              <Button variant="outline" size="sm" onClick={() => setShowRequestChanges(true)}>
                <X className="h-3 w-3 mr-1" />
                Request Changes
              </Button>
              <Button size="sm" onClick={() => setShowApprove(true)} className="bg-emerald-500 hover:bg-emerald-600">
                <Check className="h-3 w-3 mr-1" />
                Approve
              </Button>
            </>
          )}
          {config.configurationStatus === 'approved' && (
            <>
              <Button variant="outline" size="sm" onClick={() => setShowRequestChanges(true)}>
                <X className="h-3 w-3 mr-1" />
                Request Changes
              </Button>
              <Button size="sm" onClick={() => setShowSendToCVTeam(true)} className="bg-purple-500 hover:bg-purple-600">
                <Send className="h-3 w-3 mr-1" />
                Send to CV Team
              </Button>
            </>
          )}
          {config.configurationStatus === 'cv-team-queue' && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-purple-500 animate-pulse">
                <Sparkles className="h-3 w-3 mr-1" />
                With CV Team
              </Badge>
              <Button size="sm" variant="outline" onClick={() => setShowRequestChanges(true)}>
                <MessageSquare className="h-3 w-3 mr-1" />
                Add Note
              </Button>
              <Button size="sm" onClick={() => setShowCVComplete(true)} className="bg-emerald-500 hover:bg-emerald-600">
                <Check className="h-3 w-3 mr-1" />
                Mark Complete
              </Button>
            </div>
          )}
          {config.configurationStatus === 'completed' && (
            <Button size="sm" onClick={() => setShowGoLive(true)} className="bg-emerald-500 hover:bg-emerald-600">
              <Zap className="h-3 w-3 mr-1" />
              Go Live
            </Button>
          )}
          {config.configurationStatus === 'rejected' && (
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Changes Requested
              </Badge>
              <Button size="sm" onClick={() => setShowResolveChanges(true)} className="bg-blue-500 hover:bg-blue-600">
                <RefreshCw className="h-3 w-3 mr-1" />
                Resolve & Resubmit
              </Button>
            </div>
          )}
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="border-b px-4 shrink-0">
            <TabsList className="h-12 bg-transparent">
              <TabsTrigger value="overview" className="data-[state=active]:bg-accent">
                <Eye className="h-4 w-4 mr-1" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="usecases" className="data-[state=active]:bg-accent">
                <Settings className="h-4 w-4 mr-1" />
                Use Cases ({config.useCases.length})
              </TabsTrigger>
              <TabsTrigger value="stream" className="data-[state=active]:bg-accent">
                <Video className="h-4 w-4 mr-1" />
                Stream & ROI
              </TabsTrigger>
              <TabsTrigger value="ai" className="data-[state=active]:bg-accent">
                <Sparkles className="h-4 w-4 mr-1" />
                AI Insights
              </TabsTrigger>
              <TabsTrigger value="activity" className="data-[state=active]:bg-accent">
                <Clock className="h-4 w-4 mr-1" />
                Activity & Messages
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            <div className="p-6 max-w-5xl mx-auto">
              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-0 space-y-6">
                {/* Pipeline Progress */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Configuration Progress</CardTitle>
                    <CardDescription>Track the camera through the onboarding pipeline</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      {/* Progress Line */}
                      <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-border" />
                      
                      {/* Pipeline Stages */}
                      <div className="space-y-4">
                        {[
                          { 
                            stage: 'Configuration', 
                            status: 'in-progress',
                            description: 'Camera setup and use case selection',
                            completed: ['in-progress', 'pending-approval', 'approved', 'cv-team-queue', 'completed'].includes(config.configurationStatus)
                          },
                          { 
                            stage: 'Partner Review', 
                            status: 'pending-approval',
                            description: 'Awaiting partner approval',
                            completed: ['approved', 'cv-team-queue', 'completed'].includes(config.configurationStatus),
                            current: config.configurationStatus === 'pending-approval'
                          },
                          { 
                            stage: 'CV Team Processing', 
                            status: 'cv-team-queue',
                            description: 'AI model configuration',
                            completed: config.configurationStatus === 'completed',
                            current: config.configurationStatus === 'cv-team-queue'
                          },
                          { 
                            stage: 'Testing & Validation', 
                            status: 'testing',
                            description: 'Verify detection accuracy',
                            completed: false,
                            current: false
                          },
                          { 
                            stage: 'Live', 
                            status: 'completed',
                            description: 'Camera is active in production',
                            completed: false,
                            current: config.configurationStatus === 'completed'
                          },
                        ].map((item, index) => (
                          <div key={item.stage} className="flex items-start gap-4 relative">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center z-10 shrink-0
                              ${item.completed 
                                ? 'bg-emerald-500 text-white' 
                                : item.current 
                                  ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' 
                                  : 'bg-muted text-muted-foreground'
                              }`}
                            >
                              {item.completed ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <span className="text-xs font-medium">{index + 1}</span>
                              )}
                            </div>
                            <div className="flex-1 pt-1">
                              <div className="flex items-center gap-2">
                                <span className={`font-medium text-sm ${item.current ? 'text-primary' : item.completed ? 'text-foreground' : 'text-muted-foreground'}`}>
                                  {item.stage}
                                </span>
                                {item.current && (
                                  <Badge variant="default" className="text-[10px] animate-pulse">
                                    Current
                                  </Badge>
                                )}
                                {config.configurationStatus === 'rejected' && item.status === 'pending-approval' && (
                                  <Badge variant="destructive" className="text-[10px]">
                                    Changes Requested
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Settings className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{config.useCases.length}</p>
                          <p className="text-xs text-muted-foreground">Use Cases</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                          <Target className="h-5 w-5 text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">
                            {config.useCases.reduce((sum, uc) => sum + uc.rois.length, 0)}
                          </p>
                          <p className="text-xs text-muted-foreground">ROIs Defined</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg ${pendingClarifications > 0 ? 'bg-amber-500/10' : 'bg-emerald-500/10'} flex items-center justify-center`}>
                          <MessageSquare className={`h-5 w-5 ${pendingClarifications > 0 ? 'text-amber-500' : 'text-emerald-500'}`} />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">
                            {pendingClarifications}/{totalClarifications}
                          </p>
                          <p className="text-xs text-muted-foreground">Pending Q&A</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <CheckCircle2 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{completionPercent}%</p>
                          <p className="text-xs text-muted-foreground">Complete</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Camera Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Camera Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Camera Name</Label>
                        <Input value={config.cameraName} className="mt-1" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">RTSP URL</Label>
                        <Input value={config.rtspUrl || 'Not provided'} className="mt-1" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Location ID</Label>
                      <Input value={config.locationId} className="mt-1" readOnly />
                    </div>
                    {config.notes && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Notes</Label>
                        <Textarea value={config.notes} className="mt-1" readOnly />
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recent Activity Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Recent Activity</CardTitle>
                      <Button size="sm" variant="ghost" onClick={() => setActiveTab('activity')}>
                        View All
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {activityLog.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0
                            ${activity.role === 'wobot' ? 'bg-primary/10 text-primary' : 
                              activity.role === 'partner' ? 'bg-blue-500/10 text-blue-500' :
                              activity.role === 'cv-team' ? 'bg-purple-500/10 text-purple-500' :
                              'bg-zinc-500/10 text-zinc-500'}`}
                          >
                            {activity.by.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{activity.action}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{activity.by}</span>
                              <span>•</span>
                              <span>{new Date(activity.timestamp).toLocaleDateString()}</span>
                            </div>
                          </div>
                          {activity.newStatus && (
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {activity.newStatus.replace('-', ' ')}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Messages Summary */}
                {messages.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Recent Messages</CardTitle>
                        <Button size="sm" variant="ghost" onClick={() => setActiveTab('activity')}>
                          View All
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {messages.slice(-3).reverse().map((msg) => (
                          <div key={msg.id} className={`p-3 rounded-lg border
                            ${msg.role === 'wobot' ? 'border-primary/20 bg-primary/5' :
                              msg.role === 'partner' ? 'border-blue-500/20 bg-blue-500/5' :
                              msg.role === 'cv-team' ? 'border-purple-500/20 bg-purple-500/5' :
                              'border-emerald-500/20 bg-emerald-500/5'}`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{msg.from}</span>
                                <Badge variant="outline" className="text-[10px]">
                                  {msg.role}
                                </Badge>
                              </div>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(msg.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Pending Actions */}
                {pendingClarifications > 0 && (
                  <Card className="border-amber-500/30 bg-amber-500/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-amber-500">
                        <AlertTriangle className="h-4 w-4" />
                        Action Required
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        {pendingClarifications} clarification(s) are awaiting response.
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActiveTab('usecases')}
                      >
                        View & Respond
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Changes Requested Alert */}
                {config.configurationStatus === 'rejected' && (
                  <Card className="border-red-500/30 bg-red-500/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-red-500">
                        <AlertTriangle className="h-4 w-4" />
                        Changes Requested
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        {config.notes || 'Please review the feedback and make the necessary changes.'}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActiveTab('activity')}
                        >
                          View Feedback
                        </Button>
                        <Button size="sm">
                          <Send className="h-3 w-3 mr-1" />
                          Resubmit for Review
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* CV Team Processing Status */}
                {config.configurationStatus === 'cv-team-queue' && (
                  <Card className="border-purple-500/30 bg-purple-500/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-purple-500">
                        <Sparkles className="h-4 w-4 animate-pulse" />
                        Processing by CV Team
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        Your configuration is being processed by the CV team. You will be notified when it's ready.
                      </p>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        Send Message to CV Team
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Add Note */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Add Note</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="Add a note about this camera configuration..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                    />
                    <Button size="sm" className="mt-2" disabled={!newNote.trim()}>
                      <Send className="h-3 w-3 mr-1" />
                      Add Note
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Use Cases Tab */}
              <TabsContent value="usecases" className="mt-0 space-y-4">
                {config.useCases.length > 0 ? (
                  config.useCases.map((uc) => (
                    <UseCaseConfig
                      key={uc.useCaseId}
                      useCase={uc}
                      streamSnapshot={config.streamSnapshot}
                      onUpdate={(updates) => handleUseCaseUpdate(uc.useCaseId, updates)}
                      onROIClick={(roi) =>
                        setSelectedROI({
                          roi,
                          useCaseId: uc.useCaseId,
                          useCaseName: uc.useCaseName,
                        })
                      }
                      onROIDelete={(roiId) => handleROIDelete(uc.useCaseId, roiId)}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-medium mb-1">No Use Cases Configured</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Add use cases to start monitoring
                      </p>
                      <Button>
                        <Settings className="h-4 w-4 mr-1" />
                        Add Use Case
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Button variant="outline" className="w-full">
                  <Settings className="h-4 w-4 mr-1" />
                  Add Another Use Case
                </Button>
              </TabsContent>

              {/* Stream & ROI Tab */}
              <TabsContent value="stream" className="mt-0 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Camera Stream</CardTitle>
                    <CardDescription>
                      Connect to the live stream or view snapshot
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {config.streamSnapshot ? (
                      <div className="relative">
                        <img
                          src={config.streamSnapshot}
                          alt="Camera snapshot"
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          <Button size="sm" variant="secondary">
                            <Play className="h-3 w-3 mr-1" />
                            Live View
                          </Button>
                          <Button size="sm" variant="secondary">
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Refresh
                          </Button>
                        </div>
                      </div>
                    ) : config.rtspUrl ? (
                      <div className="h-64 rounded-lg bg-muted flex items-center justify-center">
                        <div className="text-center">
                          <Video className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                          <p className="text-sm text-muted-foreground mb-3">
                            Stream not connected
                          </p>
                          <Button>
                            <Play className="h-4 w-4 mr-1" />
                            Connect Stream
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="h-64 rounded-lg border-2 border-dashed flex items-center justify-center">
                        <div className="text-center">
                          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                          <p className="text-sm text-muted-foreground mb-3">
                            No stream URL or image provided
                          </p>
                          <div className="flex gap-2 justify-center">
                            <Button variant="outline">
                              <Upload className="h-4 w-4 mr-1" />
                              Upload Image
                            </Button>
                            <Button>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Add RTSP URL
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* All ROIs */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">All Regions of Interest</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {config.useCases.some((uc) => uc.rois.length > 0) ? (
                      <div className="space-y-2">
                        {config.useCases.flatMap((uc) =>
                          uc.rois.map((roi) => (
                            <div
                              key={roi.id}
                              className="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md"
                              style={{
                                backgroundColor: `${roi.color}08`,
                                borderColor: `${roi.color}30`,
                              }}
                              onClick={() =>
                                setSelectedROI({
                                  roi,
                                  useCaseId: uc.useCaseId,
                                  useCaseName: uc.useCaseName,
                                })
                              }
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-5 h-5 rounded shadow-sm"
                                  style={{ backgroundColor: roi.color }}
                                />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-semibold">{roi.label}</p>
                                    {roi.changeRequested && !roi.changeRequested.resolved && (
                                      <Badge variant="destructive" className="text-[10px]">
                                        Change Requested
                                      </Badge>
                                    )}
                                    {roi.comment && (
                                      <MessageSquare className="h-3 w-3 text-muted-foreground" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {uc.useCaseName} • {roi.type} • {roi.coordinates?.length ?? 0} points
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedROI({
                                      roi,
                                      useCaseId: uc.useCaseId,
                                      useCaseName: uc.useCaseName,
                                    })
                                  }}
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive hover:bg-destructive/10"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleROIDelete(uc.useCaseId, roi.id)
                                  }}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <Target className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No ROIs defined</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* AI Insights Tab */}
              <TabsContent value="ai" className="mt-0 space-y-4">
                {config.aiSuggestions.length > 0 ? (
                  config.aiSuggestions.map((suggestion) => (
                    <Card
                      key={suggestion.id}
                      className={
                        suggestion.severity === 'warning'
                          ? 'border-amber-500/30 bg-amber-500/5'
                          : suggestion.severity === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'border-blue-500/30 bg-blue-500/5'
                      }
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-3">
                          <Sparkles
                            className={`h-5 w-5 ${
                              suggestion.severity === 'warning'
                                ? 'text-amber-500'
                                : suggestion.severity === 'success'
                                  ? 'text-emerald-500'
                                  : 'text-blue-500'
                            }`}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-sm">{suggestion.title}</h4>
                              <Badge variant="outline" className="text-[10px]">
                                AI
                              </Badge>
                              {suggestion.accepted && (
                                <Badge variant="success" className="text-[10px]">
                                  Accepted
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {suggestion.description}
                            </p>
                            {!suggestion.accepted && !suggestion.dismissedAt && (
                              <div className="flex gap-2 mt-3">
                                <Button size="sm" variant="outline">
                                  <Check className="h-3 w-3 mr-1" />
                                  Accept
                                </Button>
                                <Button size="sm" variant="ghost">
                                  Dismiss
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-medium mb-1">No AI Insights Yet</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        AI recommendations will appear once the camera stream is analyzed
                      </p>
                      <Button variant="outline">
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Analyze Stream
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Activity Tab */}
              <TabsContent value="activity" className="mt-0 space-y-6">
                {/* Communication Thread */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Communication
                    </CardTitle>
                    <CardDescription>
                      Messages between partner, customer, and Wobot team
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CommunicationThread
                      messages={messages}
                      onSendMessage={handleSendMessage}
                    />
                  </CardContent>
                </Card>

                {/* Activity Log */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Activity Log</CardTitle>
                    <CardDescription>
                      Complete history of all actions and status changes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ActivityLog activities={activityLog} />
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </div>
        </Tabs>
      </div>

      {/* Modals */}
      {showRequestChanges && (
        <RequestChangesModal
          config={config}
          onSubmit={handleRequestChanges}
          onClose={() => setShowRequestChanges(false)}
        />
      )}
      {showApprove && (
        <ApproveModal
          config={config}
          onSubmit={handleApprove}
          onClose={() => setShowApprove(false)}
        />
      )}
      {showSendToCVTeam && (
        <SendToCVTeamModal
          config={config}
          onSubmit={handleSendToCVTeam}
          onClose={() => setShowSendToCVTeam(false)}
        />
      )}
      {showCVComplete && (
        <CVTeamCompleteModal
          config={config}
          onSubmit={handleCVComplete}
          onClose={() => setShowCVComplete(false)}
        />
      )}
      {showResolveChanges && (
        <ResolveChangesModal
          config={config}
          requestedChanges={lastRequestedChanges}
          onSubmit={handleResolveChanges}
          onClose={() => setShowResolveChanges(false)}
        />
      )}
      {showGoLive && (
        <GoLiveModal
          config={config}
          onSubmit={handleGoLive}
          onClose={() => setShowGoLive(false)}
        />
      )}
      {selectedROI && (
        <ROIDetailModal
          roi={selectedROI.roi}
          useCaseName={selectedROI.useCaseName}
          streamSnapshot={config.streamSnapshot}
          onClose={() => setSelectedROI(null)}
          onUpdate={(updatedRoi) => handleROIUpdate(selectedROI.useCaseId, updatedRoi)}
          onRequestChange={(roi, comment) =>
            handleROIChangeRequest(selectedROI.useCaseId, roi, comment)
          }
          onDelete={() => handleROIDelete(selectedROI.useCaseId, selectedROI.roi.id)}
        />
      )}
    </div>
  )
}
