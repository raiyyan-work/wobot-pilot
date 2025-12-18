import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  Plus,
  Send,
  Settings,
  Sparkles,
  Target,
  Upload,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Progress } from './ui/progress'
import { ScrollArea } from './ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'
import { Switch } from './ui/switch'
import { Textarea } from './ui/textarea'
import { ROIEditor } from './ROIEditor'
import type { AISuggestion, CameraConfiguration, ROIConfig } from '@/data/pilot-types'
import type { UseCase } from '@/data/use-cases'
import {
  PREDEFINED_USE_CASES,
  USE_CASE_CATEGORIES,
} from '@/data/use-cases'

// AI Suggestion Card Component
function AISuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
}: {
  suggestion: AISuggestion
  onAccept?: () => void
  onDismiss?: () => void
}) {
  const severityConfig = {
    info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Lightbulb },
    warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: AlertCircle },
    success: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: CheckCircle2 },
    error: { bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertCircle },
  }

  const config = severityConfig[suggestion.severity]
  const SeverityIcon = config.icon

  return (
    <div className={`p-3 rounded-lg border ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          <SeverityIcon className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{suggestion.title}</span>
            <Badge variant="outline" className="text-[10px]">
              AI
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {suggestion.description}
          </p>
          {!suggestion.accepted && !suggestion.dismissedAt && (
            <div className="flex gap-2 mt-2">
              <Button size="sm" variant="outline" onClick={onAccept}>
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Accept
              </Button>
              <Button size="sm" variant="ghost" onClick={onDismiss}>
                Dismiss
              </Button>
            </div>
          )}
          {suggestion.accepted && (
            <Badge variant="success" className="mt-2 text-[10px]">
              Accepted
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}

// Use Case Selector Component
function UseCaseSelector({
  selectedUseCases,
  onSelect,
  onRemove,
}: {
  selectedUseCases: Array<string>
  onSelect: (useCase: UseCase) => void
  onRemove: (useCaseId: string) => void
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [showCustom, setShowCustom] = useState(false)
  const [customName, setCustomName] = useState('')

  const filteredUseCases = selectedCategory
    ? PREDEFINED_USE_CASES.filter((uc) => uc.category === selectedCategory)
    : PREDEFINED_USE_CASES

  return (
    <div className="space-y-4">
      {/* Selected Use Cases */}
      {selectedUseCases.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedUseCases.map((ucId) => {
            const uc = PREDEFINED_USE_CASES.find((u) => u.id === ucId)
            if (!uc) return null
            return (
              <Badge key={ucId} variant="secondary" className="pl-2 pr-1 py-1">
                {uc.name}
                <button
                  onClick={() => onRemove(ucId)}
                  className="ml-1 hover:bg-muted rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )
          })}
        </div>
      )}

      {/* Category Filter */}
      <div className="flex gap-2">
        <Select value={selectedCategory || 'all'} onValueChange={(val) => setSelectedCategory(val === 'all' ? '' : val)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {USE_CASE_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Use Case Grid */}
      <ScrollArea className="h-[200px]">
        <div className="grid gap-2">
          {filteredUseCases
            .filter((uc) => !selectedUseCases.includes(uc.id))
            .map((uc) => (
              <div
                key={uc.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                onClick={() => onSelect(uc)}
              >
                <div>
                  <p className="text-sm font-medium">{uc.name}</p>
                  <p className="text-xs text-muted-foreground">{uc.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {uc.category}
                  </Badge>
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
        </div>
      </ScrollArea>

      {/* Custom Use Case (Hidden by default) */}
      <div className="pt-2 border-t">
        {!showCustom ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => setShowCustom(true)}
          >
            <Plus className="h-3 w-3 mr-1" />
            Request Custom Use Case
          </Button>
        ) : (
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">
              Custom use cases require additional review and may delay configuration
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Describe your custom use case..."
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="text-sm"
              />
              <Button size="sm" variant="outline">
                Request
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowCustom(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface PilotWizardProps {
  pilot?: { id: string; name?: string }
  onCameraAdded?: (camera: CameraConfiguration) => void
  onCancel?: () => void
}

// Main Pilot Wizard Component - Focused on Camera Addition
export function PilotWizard({ onCameraAdded, onCancel }: PilotWizardProps) {
  const [newCameraStep, setNewCameraStep] = useState(1)
  const [selectedUseCases, setSelectedUseCases] = useState<Array<string>>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Camera configuration state
  const [cameraName, setCameraName] = useState('')
  const [rtspUrl, setRtspUrl] = useState('')
  const [locationDescription, setLocationDescription] = useState('')
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isStreamConnected, setIsStreamConnected] = useState(false)
  
  // ROI state - managed by ROIEditor component
  const [roisByUseCase, setRoisByUseCase] = useState<Record<string, Array<ROIConfig>>>({})
  
  // Helper function to get ROIs for a specific use case
  const getRoisForUseCase = (ucId: string) => roisByUseCase[ucId] ?? []
  
  // Helper function to update ROIs for a specific use case
  const updateRoisForUseCase = (ucId: string, rois: Array<ROIConfig>) => {
    setRoisByUseCase(prev => ({ ...prev, [ucId]: rois }))
  }

  const addUseCase = (uc: UseCase) => {
    setSelectedUseCases([...selectedUseCases, uc.id])
  }

  const removeUseCase = (ucId: string) => {
    setSelectedUseCases(selectedUseCases.filter((id) => id !== ucId))
  }

  const resetCameraForm = () => {
    setCameraName('')
    setRtspUrl('')
    setLocationDescription('')
    setUploadedImage(null)
    setIsStreamConnected(false)
    setRoisByUseCase({})
    setSelectedUseCases([])
    setNewCameraStep(1)
    setSubmitSuccess(false)
  }

  const handleSubmitCamera = () => {
    setIsSubmitting(true)
    
    // Simulate API call
    setTimeout(() => {
      // Create new camera configuration
      const newConfig: CameraConfiguration = {
        id: `config-${Date.now()}`,
        cameraName: cameraName || 'New Camera',
        rtspUrl: rtspUrl || undefined,
        streamSnapshot: uploadedImage || undefined,
        locationId: `loc-${Date.now()}`,
        configurationStatus: 'pending-approval',
        lastUpdated: new Date().toISOString().split('T')[0],
        aiSuggestions: [],
        useCases: selectedUseCases.map((ucId) => {
          const uc = PREDEFINED_USE_CASES.find((u) => u.id === ucId)
          return {
            useCaseId: ucId,
            useCaseName: uc?.name || 'Unknown',
            enabled: true,
            rois: getRoisForUseCase(ucId),
            thresholds: {},
            excludeStaff: false,
            inputs: {},
            status: 'pending-approval' as const,
            clarifications: [],
          }
        }),
      }

      // Call the callback if provided
      if (onCameraAdded) {
        onCameraAdded(newConfig)
      }

      setIsSubmitting(false)
      setSubmitSuccess(true)
    }, 1500)
  }

  // Step titles for the wizard
  const stepTitles = ['Camera Details', 'Select Use Cases', 'Configure Settings', 'Review & Submit']

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Configure New Camera
        </CardTitle>
        <CardDescription>
          Step {newCameraStep} of 4: {stepTitles[newCameraStep - 1]}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            {stepTitles.map((title, i) => (
              <span key={i} className={i + 1 === newCameraStep ? 'text-primary font-medium' : ''}>
                {i + 1}. {title}
              </span>
            ))}
          </div>
          <Progress value={(newCameraStep / 4) * 100} className="h-2" />
        </div>

        {/* Step 1: Camera Details */}
        {newCameraStep === 1 && (
          <div className="space-y-4">
            <div>
              <Label>Camera Name</Label>
              <Input 
                placeholder="e.g., BootWash Corridor Cam 1" 
                value={cameraName}
                onChange={(e) => setCameraName(e.target.value)}
              />
            </div>
            <div>
              <Label>RTSP URL (Optional)</Label>
              <Input 
                placeholder="rtsp://192.168.1.100:554/stream" 
                value={rtspUrl}
                onChange={(e) => setRtspUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the RTSP stream URL to enable live stream connection and AI analysis
              </p>
            </div>
            
            {/* Image Upload Option */}
            <div>
              <Label>Or Upload Camera Snapshot</Label>
              <div className="mt-2">
                {uploadedImage ? (
                  <div className="relative">
                    <img 
                      src={uploadedImage} 
                      alt="Camera snapshot" 
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="absolute top-2 right-2"
                      onClick={() => setUploadedImage(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors">
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload image</span>
                    <span className="text-xs text-muted-foreground">(PNG, JPG up to 10MB)</span>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onloadend = () => {
                            setUploadedImage(reader.result as string)
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                    />
                  </label>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Upload a snapshot from the camera to draw ROIs without live stream
              </p>
            </div>
            
            <div>
              <Label>Location Description</Label>
              <Textarea 
                placeholder="Describe where this camera is located..." 
                value={locationDescription}
                onChange={(e) => setLocationDescription(e.target.value)}
              />
            </div>

            {/* AI Preview Box */}
            <div className="p-4 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">AI Camera Analysis</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Once you provide an RTSP URL, our AI will analyze the camera feed and suggest:
              </p>
              <ul className="text-xs text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                <li>Optimal camera angle assessment</li>
                <li>Lighting and glare detection</li>
                <li>Suitable use cases based on visible elements</li>
                <li>Potential issues or recommendations</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 2: Select Use Cases */}
        {newCameraStep === 2 && (
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">Select Use Cases</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Choose from predefined use cases. Custom use cases require additional review.
              </p>
              <UseCaseSelector
                selectedUseCases={selectedUseCases}
                onSelect={addUseCase}
                onRemove={removeUseCase}
              />
            </div>
          </div>
        )}

        {/* Step 3: Configure Settings */}
        {newCameraStep === 3 && (
          <div className="space-y-4">
            {selectedUseCases.length === 0 ? (
              <div className="text-center py-8">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-1">No Use Cases Selected</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Go back to Step 2 to select at least one use case.
                </p>
                <Button variant="outline" onClick={() => setNewCameraStep(2)}>
                  <ArrowRight className="h-4 w-4 mr-1 rotate-180" />
                  Back to Use Cases
                </Button>
              </div>
            ) : (
              selectedUseCases.map((ucId) => {
                const uc = PREDEFINED_USE_CASES.find((u) => u.id === ucId)
                if (!uc) return null
                return (
                  <Card key={ucId}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{uc.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {uc.requiredInputs.length > 0 ? (
                        uc.requiredInputs.map((input) => (
                          <div key={input.id}>
                            <Label className="text-xs">
                              {input.label}
                              {input.required && <span className="text-red-500">*</span>}
                            </Label>
                            {input.type === 'text' && (
                              <Input placeholder={input.placeholder} />
                            )}
                            {input.type === 'number' && (
                              <Input type="number" placeholder={input.placeholder} />
                            )}
                            {input.type === 'boolean' && (
                              <div className="flex items-center gap-2 mt-1">
                                <Switch />
                                <span className="text-xs text-muted-foreground">
                                  {input.placeholder}
                                </span>
                              </div>
                            )}
                            {input.type === 'select' && (
                              <Select>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {input.options?.map((opt) => (
                                    <SelectItem key={opt} value={opt}>
                                      {opt}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground">No additional configuration required for this use case.</p>
                      )}

                      {uc.supportsStaffExclusion && (
                        <div className="flex items-center justify-between pt-2 border-t">
                          <Label className="text-xs">Exclude Staff</Label>
                          <Switch />
                        </div>
                      )}

                      <div className="pt-2 border-t">
                        <Label className="text-xs">Schedule (Optional)</Label>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <Input type="time" placeholder="Start Time" />
                          <Input type="time" placeholder="End Time" />
                        </div>
                      </div>

                      {/* ROI Drawing Section */}
                      <div className="pt-2 border-t">
                        <Label className="text-xs flex items-center gap-1 mb-2">
                          <Target className="h-3 w-3" />
                          Region of Interest (ROI)
                          {uc.requiredROI && (
                            <Badge variant="outline" className="ml-1 text-[9px]">
                              {uc.requiredROI === 'line-crossing' ? 'Line Crossing' : uc.requiredROI === 'polygon' ? 'Polygon' : 'Zone'}
                            </Badge>
                          )}
                        </Label>
                        
                        {uploadedImage || isStreamConnected ? (
                          <ROIEditor
                            rois={getRoisForUseCase(ucId)}
                            onRoisChange={(rois) => updateRoisForUseCase(ucId, rois)}
                            streamSnapshot={uploadedImage || '/stream-placeholder.jpg'}
                            compact
                          />
                        ) : (
                          <div className="mt-2 h-40 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/20">
                            <div className="text-center space-y-3">
                              <Target className="h-8 w-8 text-muted-foreground mx-auto" />
                              <p className="text-xs text-muted-foreground">
                                {rtspUrl 
                                  ? 'Connect to stream to draw ROI' 
                                  : 'Upload an image in Step 1 or provide RTSP URL to draw ROI'
                                }
                              </p>
                              <div className="flex gap-2 justify-center">
                                {rtspUrl && (
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => setIsStreamConnected(true)}
                                  >
                                    <Play className="h-3 w-3 mr-1" />
                                    Connect Stream
                                  </Button>
                                )}
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => { setNewCameraStep(1) }}
                                >
                                  <Upload className="h-3 w-3 mr-1" />
                                  Upload Image
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        )}

        {/* Step 4: Review */}
        {newCameraStep === 4 && !submitSuccess && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">Configuration Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Camera Name</span>
                  <span className="font-medium">{cameraName || 'Unnamed Camera'}</span>
                </div>
                {rtspUrl && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">RTSP URL</span>
                    <span className="font-mono text-xs truncate max-w-50">{rtspUrl}</span>
                  </div>
                )}
                {uploadedImage && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Snapshot</span>
                    <Badge variant="success" className="text-[10px]">Uploaded</Badge>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Use Cases</span>
                  <span>{selectedUseCases.length}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedUseCases.map((ucId) => {
                    const uc = PREDEFINED_USE_CASES.find((u) => u.id === ucId)
                    return uc ? (
                      <Badge key={ucId} variant="secondary" className="text-[10px]">
                        {uc.name}
                      </Badge>
                    ) : null
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
              <div className="flex items-center gap-2 text-amber-500">
                <Clock className="h-4 w-4" />
                <span className="text-sm font-medium">What Happens Next?</span>
              </div>
              <ul className="text-xs text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                <li>Configuration will be sent to Partner for review</li>
                <li>Partner approves and sends to Wobot CV Team</li>
                <li>CV Team configures ROIs and finalizes setup</li>
                <li>Testing phase begins before Go Live</li>
              </ul>
            </div>
          </div>
        )}

        {/* Success State */}
        {newCameraStep === 4 && submitSuccess && (
          <div className="text-center py-8 space-y-4">
            <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Camera Submitted Successfully!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                "{cameraName || 'New Camera'}" has been added and is pending partner review.
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-4">
              <Button variant="outline" onClick={() => { resetCameraForm(); }}>
                <Plus className="h-4 w-4 mr-1" />
                Add Another Camera
              </Button>
              <Button onClick={() => { resetCameraForm(); onCancel?.(); }}>
                <Camera className="h-4 w-4 mr-1" />
                View All Cameras
              </Button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {!submitSuccess && (
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                if (newCameraStep === 1) {
                  onCancel?.()
                } else {
                  setNewCameraStep(Math.max(1, newCameraStep - 1))
                }
              }}
              disabled={isSubmitting}
            >
              {newCameraStep === 1 ? 'Cancel' : 'Back'}
            </Button>
            {newCameraStep < 4 ? (
              <Button
                onClick={() => setNewCameraStep(newCameraStep + 1)}
                disabled={newCameraStep === 2 && selectedUseCases.length === 0}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmitCamera} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Clock className="h-4 w-4 mr-1 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1" />
                    Submit for Review
                  </>
                )}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
