import { useCallback, useState } from 'react'
import {
  Check,
  Edit2,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Badge } from './ui/badge'
import type { ROIConfig, ROIMessage, TeamRole } from '@/data/pilot-types'

// ROI Color Palette - shared across all ROI editors
export const ROI_COLORS = [
  { name: 'Blue', value: '#2563EB' },
  { name: 'Green', value: '#16A34A' },
  { name: 'Orange', value: '#EA580C' },
  { name: 'Red', value: '#DC2626' },
  { name: 'Purple', value: '#9333EA' },
  { name: 'Cyan', value: '#0891B2' },
  { name: 'Pink', value: '#DB2777' },
  { name: 'Yellow', value: '#CA8A04' },
]

interface ROIEditorProps {
  rois: Array<ROIConfig>
  onRoisChange: (rois: Array<ROIConfig>) => void
  streamSnapshot?: string | null
  isReadOnly?: boolean
  showChat?: boolean
  currentUser?: {
    name: string
    team: TeamRole
  }
  compact?: boolean
  useCaseLabel?: string
}

// Color picker component
function ColorPicker({
  selectedColor,
  onColorChange,
  compact = false,
}: {
  selectedColor: string
  onColorChange: (color: string) => void
  compact?: boolean
}) {
  return (
    <div className={`flex gap-1 ${compact ? 'flex-wrap' : ''}`}>
      {ROI_COLORS.map((color) => (
        <button
          key={color.value}
          type="button"
          onClick={() => onColorChange(color.value)}
          className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} rounded transition-all hover:scale-110 ${
            selectedColor === color.value ? 'ring-2 ring-foreground ring-offset-1' : ''
          }`}
          style={{ backgroundColor: color.value }}
          title={color.name}
        />
      ))}
    </div>
  )
}

// ROI Chat Component
function ROIChat({
  messages,
  onSendMessage,
  currentUser,
}: {
  messages: Array<ROIMessage>
  onSendMessage: (content: string) => void
  currentUser?: { name: string; team: TeamRole }
}) {
  const [newMessage, setNewMessage] = useState('')

  const handleSend = () => {
    if (newMessage.trim() && currentUser) {
      onSendMessage(newMessage.trim())
      setNewMessage('')
    }
  }

  const teamColors: Record<TeamRole, string> = {
    partner: 'bg-amber-500',
    customer: 'bg-blue-500',
    wobot: 'bg-emerald-500',
    'cv-team': 'bg-purple-500',
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs flex items-center gap-1">
        <MessageSquare className="h-3 w-3" />
        Discussion ({messages.length})
      </Label>
      
      {/* Messages list */}
      <div className="max-h-32 overflow-y-auto space-y-2 bg-muted/30 rounded-lg p-2">
        {messages.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-2">
            No messages yet. Start a discussion about this ROI.
          </p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex gap-2 text-xs">
              <div
                className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${teamColors[msg.senderTeam] || 'bg-gray-500'}`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-medium truncate">{msg.sender}</span>
                  <span className="text-muted-foreground text-[10px]">
                    {new Date(msg.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground break-words">{msg.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* New message input */}
      {currentUser && (
        <div className="flex gap-2">
          <Input
            placeholder="Add a comment..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            className="h-7 text-xs"
          />
          <Button
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={handleSend}
            disabled={!newMessage.trim()}
          >
            <Send className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  )
}

// Single ROI Card Component
function ROICard({
  roi,
  onUpdate,
  onDelete,
  showChat,
  currentUser,
  isSelected,
  onSelect,
}: {
  roi: ROIConfig
  onUpdate: (roi: ROIConfig) => void
  onDelete: () => void
  showChat?: boolean
  currentUser?: { name: string; team: TeamRole }
  isSelected?: boolean
  onSelect?: () => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editLabel, setEditLabel] = useState(roi.label)

  const handleSendMessage = (content: string) => {
    if (!currentUser) return
    const newMessage: ROIMessage = {
      id: `msg-${Date.now()}`,
      content,
      sender: currentUser.name,
      senderTeam: currentUser.team,
      timestamp: new Date().toISOString(),
    }
    onUpdate({
      ...roi,
      messages: [...(roi.messages ?? []), newMessage],
    })
  }

  const handleColorChange = (color: string) => {
    onUpdate({ ...roi, color })
  }

  const handleLabelSave = () => {
    if (editLabel.trim()) {
      onUpdate({ ...roi, label: editLabel.trim() })
    }
    setIsEditing(false)
  }

  return (
    <div
      className={`rounded-lg border transition-all ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      style={{
        backgroundColor: `${roi.color}08`,
        borderColor: `${roi.color}40`,
      }}
    >
      <div
        className="p-3 cursor-pointer"
        onClick={() => onSelect?.()}
      >
        <div className="flex items-center gap-2">
          {/* Color picker on hover */}
          <div className="relative group">
            <div
              className="w-4 h-4 rounded cursor-pointer ring-1 ring-offset-1"
              style={{ backgroundColor: roi.color }}
            />
            <div className="absolute left-0 top-6 z-20 hidden group-hover:block p-1.5 bg-popover border rounded-lg shadow-lg">
              <ColorPicker
                selectedColor={roi.color}
                onColorChange={handleColorChange}
                compact
              />
            </div>
          </div>

          {/* Label */}
          {isEditing ? (
            <div className="flex items-center gap-1 flex-1">
              <Input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="h-6 text-xs w-24"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLabelSave()
                  if (e.key === 'Escape') setIsEditing(false)
                }}
              />
              <Button size="icon" variant="ghost" className="h-5 w-5" onClick={handleLabelSave}>
                <Check className="h-3 w-3 text-green-500" />
              </Button>
              <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => setIsEditing(false)}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <span
              className="flex-1 font-semibold text-sm cursor-pointer hover:underline"
              onClick={(e) => {
                e.stopPropagation()
                setIsEditing(true)
              }}
            >
              {roi.label}
            </span>
          )}

          {/* Info badges */}
          <span className="text-xs text-muted-foreground">
            {roi.coordinates?.length ?? 0} pts
          </span>
          {(roi.messages?.length ?? 0) > 0 && (
            <Badge variant="secondary" className="text-[10px] gap-1">
              <MessageSquare className="h-2 w-2" />
              {roi.messages?.length}
            </Badge>
          )}
          {roi.changeRequested && !roi.changeRequested.resolved && (
            <Badge variant="destructive" className="text-[10px]">!</Badge>
          )}

          {/* Actions */}
          <Button
            size="icon"
            variant="ghost"
            className="h-5 w-5"
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
          >
            {isExpanded ? <X className="h-3 w-3" /> : <Edit2 className="h-3 w-3" />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-5 w-5 hover:bg-red-500/20"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-0 border-t space-y-3" style={{ borderColor: `${roi.color}30` }}>
          {/* Comment */}
          <div>
            <Label className="text-xs">Quick Note</Label>
            <Input
              placeholder="Add a note about this ROI..."
              value={roi.comment ?? ''}
              onChange={(e) => onUpdate({ ...roi, comment: e.target.value || undefined })}
              className="h-7 text-xs mt-1"
            />
          </div>

          {/* Chat section */}
          {showChat && (
            <ROIChat
              messages={roi.messages ?? []}
              onSendMessage={handleSendMessage}
              currentUser={currentUser}
            />
          )}
        </div>
      )}
    </div>
  )
}

// Main ROI Editor Component
export function ROIEditor({
  rois,
  onRoisChange,
  streamSnapshot,
  isReadOnly = false,
  showChat = false,
  currentUser,
  compact = false,
  useCaseLabel,
}: ROIEditorProps) {
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentPoints, setCurrentPoints] = useState<Array<{ x: number; y: number }>>([])
  const [selectedColor, setSelectedColor] = useState(ROI_COLORS[rois.length % ROI_COLORS.length].value)
  const [selectedRoiId, setSelectedRoiId] = useState<string | null>(null)
  const [newRoiLabel, setNewRoiLabel] = useState('')

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDrawing) return
      const rect = e.currentTarget.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      setCurrentPoints((prev) => [...prev, { x, y }])
    },
    [isDrawing]
  )

  const handleCompleteROI = () => {
    if (currentPoints.length >= 3) {
      const newROI: ROIConfig = {
        id: `roi-${Date.now()}`,
        label: newRoiLabel.trim() || `ROI ${rois.length + 1}`,
        type: 'polygon',
        coordinates: currentPoints,
        color: selectedColor,
        messages: [],
      }
      onRoisChange([...rois, newROI])
      setSelectedColor(ROI_COLORS[(rois.length + 1) % ROI_COLORS.length].value)
      setNewRoiLabel('')
    }
    setCurrentPoints([])
    setIsDrawing(false)
  }

  const handleCancelDrawing = () => {
    setCurrentPoints([])
    setIsDrawing(false)
  }

  const handleUpdateROI = (updatedRoi: ROIConfig) => {
    onRoisChange(rois.map((r) => (r.id === updatedRoi.id ? updatedRoi : r)))
  }

  const handleDeleteROI = (roiId: string) => {
    onRoisChange(rois.filter((r) => r.id !== roiId))
    if (selectedRoiId === roiId) setSelectedRoiId(null)
  }

  const handleUndoPoint = () => {
    setCurrentPoints((prev) => prev.slice(0, -1))
  }

  return (
    <div className="space-y-3">
      {/* Canvas/Image Area */}
      {streamSnapshot ? (
        <div className="space-y-2">
          {/* Drawing controls */}
          {!isReadOnly && (
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {isDrawing ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <Input
                    placeholder="ROI Label (optional)"
                    value={newRoiLabel}
                    onChange={(e) => setNewRoiLabel(e.target.value)}
                    className="h-7 text-xs w-32"
                  />
                  <ColorPicker
                    selectedColor={selectedColor}
                    onColorChange={setSelectedColor}
                    compact
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleUndoPoint}
                      disabled={currentPoints.length === 0}
                      className="h-7"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Undo
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelDrawing}
                      className="h-7"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleCompleteROI}
                      disabled={currentPoints.length < 3}
                      className="h-7 bg-emerald-500 hover:bg-emerald-600"
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Complete ({currentPoints.length} pts)
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {useCaseLabel && (
                    <span className="text-xs text-muted-foreground">{useCaseLabel}</span>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsDrawing(true)}
                    className="h-7"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add ROI
                  </Button>
                </div>
              )}
              {rois.length > 0 && !isDrawing && (
                <Badge variant="secondary" className="text-xs">
                  {rois.length} ROI{rois.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          )}

          {/* Canvas */}
          <div
            className={`relative rounded-lg overflow-hidden border-2 aspect-video ${
              isDrawing ? 'border-primary cursor-crosshair' : 'border-muted-foreground/30'
            }`}
            onClick={handleCanvasClick}
          >
            <img
              src={streamSnapshot}
              alt="Camera view"
              className="w-full h-full object-cover"
            />

            {/* SVG Overlay */}
            <svg
              className="absolute inset-0 w-full h-full"
              style={{ pointerEvents: 'none' }}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {/* Existing ROIs */}
              {rois.map((roi) => (
                roi.coordinates && roi.coordinates.length >= 3 && (
                  <g key={roi.id} opacity={selectedRoiId && selectedRoiId !== roi.id ? 0.4 : 1}>
                    <polygon
                      points={roi.coordinates.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill={`${roi.color}40`}
                      stroke={roi.color}
                      strokeWidth={selectedRoiId === roi.id ? '1.2' : '0.8'}
                      vectorEffect="non-scaling-stroke"
                    />
                    {/* Corner points */}
                    {roi.coordinates.map((p, idx) => (
                      <circle
                        key={idx}
                        cx={p.x}
                        cy={p.y}
                        r="1.2"
                        fill={roi.color}
                        stroke="white"
                        strokeWidth="0.4"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    {/* Label */}
                    <rect
                      x={roi.coordinates[0].x}
                      y={roi.coordinates[0].y - 5}
                      width={roi.label.length * 2.5 + 2}
                      height="5"
                      fill={roi.color}
                      rx="1"
                    />
                    <text
                      x={roi.coordinates[0].x + 1}
                      y={roi.coordinates[0].y - 1.5}
                      fill="white"
                      fontSize="3"
                      fontWeight="700"
                    >
                      {roi.label}
                    </text>
                  </g>
                )
              ))}

              {/* Current drawing */}
              {isDrawing && currentPoints.length > 0 && (
                <g>
                  <polyline
                    points={currentPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke={selectedColor}
                    strokeWidth="0.8"
                    strokeDasharray="2,1"
                    vectorEffect="non-scaling-stroke"
                  />
                  {currentPoints.map((point, idx) => (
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
                </g>
              )}
            </svg>

            {/* Drawing mode indicator */}
            {isDrawing && (
              <div
                className="absolute bottom-2 left-2 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg"
                style={{ backgroundColor: selectedColor }}
              >
                Click to add points ({currentPoints.length} placed)
              </div>
            )}

            {/* ROI count badge when not drawing */}
            {!isDrawing && rois.length > 0 && (
              <div className="absolute bottom-2 left-2">
                <Badge variant="secondary" className="bg-background/80 text-[10px]">
                  <Target className="h-2 w-2 mr-1" />
                  {rois.length} ROI{rois.length !== 1 ? 's' : ''} defined
                </Badge>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-40 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/20">
          <div className="text-center space-y-2">
            <Target className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-xs text-muted-foreground">
              Upload a camera snapshot to draw ROIs
            </p>
          </div>
        </div>
      )}

      {/* ROI List */}
      {rois.length > 0 && (
        <div className={`space-y-2 ${compact ? '' : 'mt-3'}`}>
          {!compact && (
            <Label className="text-xs font-medium">
              Regions of Interest ({rois.length})
            </Label>
          )}
          {rois.map((roi) => (
            <ROICard
              key={roi.id}
              roi={roi}
              onUpdate={handleUpdateROI}
              onDelete={() => handleDeleteROI(roi.id)}
              showChat={showChat}
              currentUser={currentUser}
              isSelected={selectedRoiId === roi.id}
              onSelect={() => setSelectedRoiId(selectedRoiId === roi.id ? null : roi.id)}
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {rois.length === 0 && !isDrawing && streamSnapshot && (
        <p className="text-xs text-muted-foreground text-center py-2">
          No ROIs defined yet. Click "Add ROI" to start drawing.
        </p>
      )}
    </div>
  )
}

// Export a simplified version for quick use in modals
export function QuickROIEditor({
  rois,
  onRoisChange,
  streamSnapshot,
}: {
  rois: Array<ROIConfig>
  onRoisChange: (rois: Array<ROIConfig>) => void
  streamSnapshot?: string | null
}) {
  return (
    <ROIEditor
      rois={rois}
      onRoisChange={onRoisChange}
      streamSnapshot={streamSnapshot}
      compact
    />
  )
}
