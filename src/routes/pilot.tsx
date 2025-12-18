import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import { Building2, Camera, ChevronRight, ClipboardList, Home, Plus, Users } from 'lucide-react'
import type { Assignment, CameraConfiguration, Pilot, PilotTask, ROIConfig, TaskDependency, TeamMember, TeamRole } from '@/data/pilot-types'
import { PilotWizard } from '@/components/PilotWizard'
import { PilotList } from '@/components/PilotList'
import { CameraDetail } from '@/components/CameraDetail'
import { CameraListSection } from '@/components/CameraCard'
import { AssignTaskModal, PendingActionsSummary, TaskDetailModal, TasksDashboard, TeamMembersPanel } from '@/components/TeamAssignments'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export const Route = createFileRoute('/pilot')({ component: PilotPage })

type ViewMode = 'list' | 'add-camera' | 'camera-detail'

// Key for localStorage to persist and share state
const PILOTS_STORAGE_KEY = 'wobot-pilots'

// Breadcrumb component for better navigation context
function Breadcrumb({ 
  items 
}: { 
  items: Array<{ label: string; onClick?: () => void; icon?: React.ReactNode }> 
}) {
  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && <ChevronRight className="h-3 w-3" />}
          {item.onClick ? (
            <button 
              onClick={item.onClick}
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {item.icon}
              {item.label}
            </button>
          ) : (
            <span className="flex items-center gap-1 text-foreground font-medium">
              {item.icon}
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}

function PilotPage() {
  // Pilots state with localStorage persistence
  const [pilots, setPilots] = useState<Array<Pilot>>(() => {
    const stored = localStorage.getItem(PILOTS_STORAGE_KEY)
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        return []
      }
    }
    return []
  })
  
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedCamera, setSelectedCamera] = useState<CameraConfiguration | null>(null)
  const [activeTab, setActiveTab] = useState<'cameras' | 'tasks' | 'team' | 'overview'>('cameras')
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedTaskForAssign, setSelectedTaskForAssign] = useState<PilotTask | null>(null)
  const [showTaskDetail, setShowTaskDetail] = useState(false)
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<PilotTask | null>(null)

  // Persist pilots to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(PILOTS_STORAGE_KEY, JSON.stringify(pilots))
  }, [pilots])

  // Helper function that updates both selectedPilot and pilots array
  const updateSelectedPilot = useCallback((updatedPilot: Pilot) => {
    setSelectedPilot(updatedPilot)
    setPilots(prev => prev.map(p => p.id === updatedPilot.id ? updatedPilot : p))
  }, [])

  // ============================================
  // Task-Camera Connection System
  // ============================================
  
  // Generate task for specific camera status transitions
  const generateTaskForStatus = (
    camera: CameraConfiguration, 
    newStatus: CameraConfiguration['configurationStatus'],
    previousStatus?: CameraConfiguration['configurationStatus']
  ): PilotTask | null => {
    const now = new Date().toISOString()
    const baseTask = {
      createdAt: now,
      updatedAt: now,
      assignments: [] as Array<Assignment>,
      dependencies: [] as Array<TaskDependency>,
      relatedCameraId: camera.id,
    }

    // Task generation based on status transition
    switch (newStatus) {
      case 'pending-approval':
        return {
          ...baseTask,
          id: `task-review-${camera.id}-${Date.now()}`,
          name: `Review: ${camera.cameraName}`,
          description: `Review and approve configuration for ${camera.cameraName}. Check ROIs, thresholds, and use case settings.`,
          type: 'approval',
          status: 'pending-review',
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days
        }
      
      case 'rejected':
        return {
          ...baseTask,
          id: `task-resolve-${camera.id}-${Date.now()}`,
          name: `Resolve Changes: ${camera.cameraName}`,
          description: `Address requested changes for ${camera.cameraName} and resubmit for approval.`,
          type: 'custom',
          status: 'blocked',
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days
        }
      
      case 'cv-team-queue':
        return {
          ...baseTask,
          id: `task-cv-${camera.id}-${Date.now()}`,
          name: `CV Processing: ${camera.cameraName}`,
          description: `Fine-tune ROIs, calibrate detection thresholds, and validate model performance for ${camera.cameraName}.`,
          type: 'cv-processing',
          status: 'in-progress',
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days
        }
      
      case 'completed':
        // If coming from CV team, create testing task
        if (previousStatus === 'cv-team-queue') {
          return {
            ...baseTask,
            id: `task-test-${camera.id}-${Date.now()}`,
            name: `Testing: ${camera.cameraName}`,
            description: `Validate detection accuracy, test alert thresholds, and verify integration for ${camera.cameraName}.`,
            type: 'testing',
            status: 'not-started',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days
          }
        }
        return null
      
      default:
        return null
    }
  }

  // Get default assignee team for a task type
  const getDefaultAssigneeTeam = (taskType: PilotTask['type']): TeamRole => {
    const teamMap: Record<PilotTask['type'], TeamRole> = {
      'camera-config': 'partner',
      'approval': 'wobot',
      'cv-processing': 'cv-team',
      'testing': 'customer',
      'go-live': 'wobot',
      'custom': 'partner',
      'roi-review': 'cv-team',
    }
    return teamMap[taskType]
  }

  // Auto-assign task to first available member of the appropriate team
  const autoAssignTask = (task: PilotTask): PilotTask => {
    if (!selectedPilot || task.assignments.length > 0) return task
    
    const targetTeam = getDefaultAssigneeTeam(task.type)
    const availableMember = selectedPilot.teamMembers.find(m => m.team === targetTeam && m.isActive)
    
    if (availableMember) {
      const now = new Date().toISOString()
      const assignment: Assignment = {
        id: `assign-auto-${Date.now()}`,
        assigneeId: availableMember.id,
        assigneeName: availableMember.name,
        assigneeTeam: availableMember.team,
        assignedById: 'system',
        assignedByName: 'System (Auto-assigned)',
        assignedAt: now,
        priority: task.type === 'approval' || task.type === 'cv-processing' ? 'high' : 'medium',
        status: 'pending',
        dueDate: task.dueDate,
      }
      return { ...task, assignments: [assignment] }
    }
    return task
  }

  // Mark related tasks as complete when camera reaches certain status
  const completeRelatedTasks = (
    tasks: Array<PilotTask>, 
    cameraId: string, 
    taskTypes: Array<PilotTask['type']>
  ): Array<PilotTask> => {
    const now = new Date().toISOString()
    return tasks.map(t => {
      if (t.relatedCameraId === cameraId && taskTypes.includes(t.type) && t.status !== 'completed') {
        return {
          ...t,
          status: 'completed' as const,
          completedAt: now,
          updatedAt: now,
          assignments: t.assignments.map(a => ({ ...a, status: 'completed' as const })),
        }
      }
      return t
    })
  }

  // Main function: Sync camera status changes with task system
  const syncCameraWithTasks = (
    camera: CameraConfiguration, 
    newStatus: CameraConfiguration['configurationStatus'],
    previousStatus: CameraConfiguration['configurationStatus']
  ) => {
    if (!selectedPilot) return
    
    let updatedTasks = [...selectedPilot.tasks]

    // 1. Complete previous stage tasks based on new status
    switch (newStatus) {
      case 'approved':
        // Complete approval tasks
        updatedTasks = completeRelatedTasks(updatedTasks, camera.id, ['approval'])
        break
      
      case 'pending-approval':
        // Complete config tasks if resubmitting
        if (previousStatus === 'rejected') {
          updatedTasks = completeRelatedTasks(updatedTasks, camera.id, ['custom'])
        } else {
          updatedTasks = completeRelatedTasks(updatedTasks, camera.id, ['camera-config'])
        }
        break
      
      case 'cv-team-queue':
        // Complete approval tasks
        updatedTasks = completeRelatedTasks(updatedTasks, camera.id, ['approval'])
        break
      
      case 'completed':
        // Complete CV processing tasks
        if (previousStatus === 'cv-team-queue') {
          updatedTasks = completeRelatedTasks(updatedTasks, camera.id, ['cv-processing'])
        }
        break
    }

    // 2. Check if we need to create a new task for this status
    const existingTaskForStatus = updatedTasks.find(t => {
      if (t.relatedCameraId !== camera.id) return false
      
      // Map status to expected task type
      const statusTaskMap: Partial<Record<CameraConfiguration['configurationStatus'], PilotTask['type']>> = {
        'pending-approval': 'approval',
        'rejected': 'custom',
        'cv-team-queue': 'cv-processing',
        'completed': 'testing',
      }
      
      return t.type === statusTaskMap[newStatus] && t.status !== 'completed'
    })

    // 3. Generate and add new task if needed
    if (!existingTaskForStatus) {
      const newTask = generateTaskForStatus(camera, newStatus, previousStatus)
      if (newTask) {
        const assignedTask = autoAssignTask(newTask)
        updatedTasks.push(assignedTask)
      }
    }

    // 4. Update pilot state
    setSelectedPilot(prev => prev ? { ...prev, tasks: updatedTasks } : null)
  }

  // Manually assign a task to a member
  const assignTask = (taskId: string, member: TeamMember, priority: Assignment['priority'] = 'medium', notes?: string) => {
    if (!selectedPilot) return
    
    const now = new Date().toISOString()
    const newAssignment: Assignment = {
      id: `assign-${Date.now()}`,
      assigneeId: member.id,
      assigneeName: member.name,
      assigneeTeam: member.team,
      assignedById: 'current-user',
      assignedByName: 'Current User',
      assignedAt: now,
      priority,
      status: 'pending',
      notes,
    }
    
    const updatedTasks = selectedPilot.tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          assignments: [...t.assignments, newAssignment],
          status: t.status === 'not-started' ? 'in-progress' as const : t.status,
          updatedAt: now,
        }
      }
      return t
    })
    
    updateSelectedPilot({ ...selectedPilot, tasks: updatedTasks })
  }

  // ============================================
  // Camera Management Functions
  // ============================================

  // Handle camera update
  const handleCameraUpdate = (updatedCamera: CameraConfiguration) => {
    if (!selectedPilot) return
    const updatedConfigs = selectedPilot.configurations.map((cam) =>
      cam.id === updatedCamera.id ? updatedCamera : cam
    )
    updateSelectedPilot({ ...selectedPilot, configurations: updatedConfigs })
    setSelectedCamera(updatedCamera)
  }

  // Handle camera status change
  const handleCameraStatusChange = (
    camera: CameraConfiguration,
    newStatus: CameraConfiguration['configurationStatus']
  ) => {
    const previousStatus = camera.configurationStatus
    const updatedCamera = {
      ...camera,
      configurationStatus: newStatus,
      lastUpdated: new Date().toISOString(),
    }
    handleCameraUpdate(updatedCamera)
    
    // Sync tasks with the new camera status (creates/completes tasks automatically)
    syncCameraWithTasks(camera, newStatus, previousStatus)
  }

  // Handle ROI task creation (for request changes on existing cameras)
  const handleROITaskCreate = (
    cameraId: string,
    cameraName: string,
    roi: ROIConfig,
    useCaseId: string,
    useCaseName: string
  ) => {
    if (!selectedPilot) return

    const now = new Date().toISOString()
    const changeComment = roi.changeRequested?.comment ?? roi.comment ?? ''
    
    const roiTask: PilotTask = {
      id: `task-roi-${roi.id}-${Date.now()}`,
      name: `ROI Change Request: ${roi.label}`,
      description: `Change requested for ROI "${roi.label}" on ${useCaseName} (${cameraName}). Review and adjust the ROI based on partner feedback.`,
      type: 'roi-review',
      relatedCameraId: cameraId,
      relatedUseCaseId: useCaseId,
      relatedROIId: roi.id,
      relatedROI: { ...roi }, // Store the full ROI data with changeRequested
      status: 'blocked', // Blocked status for request changes
      createdAt: now,
      updatedAt: now,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assignments: [],
      dependencies: [],
    }

    // Auto-assign to CV team member if available with blocked status
    const cvMember = selectedPilot.teamMembers.find(m => m.team === 'cv-team' && m.isActive)
    if (cvMember) {
      roiTask.assignments.push({
        id: `assign-roi-${Date.now()}`,
        assigneeId: cvMember.id,
        assigneeName: cvMember.name,
        assigneeTeam: 'cv-team',
        assignedById: 'system',
        assignedByName: 'System (Auto-assigned)',
        assignedAt: now,
        priority: 'high', // High priority for change requests
        status: 'blocked', // Blocked status matching task
        blockedReason: changeComment, // The change request description
        notes: `ROI Change Request: ${changeComment}`,
      })
    }

    updateSelectedPilot({
      ...selectedPilot,
      tasks: [...selectedPilot.tasks, roiTask],
    })
  }

  // Handle quick action from camera card
  const handleQuickAction = (
    camera: CameraConfiguration,
    action: 'approve' | 'reject' | 'edit' | 'delete'
  ) => {
    if (!selectedPilot) return

    switch (action) {
      case 'approve':
        handleCameraStatusChange(camera, 'approved')
        break
      case 'reject':
        handleCameraStatusChange(camera, 'rejected')
        break
      case 'edit':
        setSelectedCamera(camera)
        setViewMode('camera-detail')
        break
      case 'delete': {
        const updatedConfigs = selectedPilot.configurations.filter((c) => c.id !== camera.id)
        updateSelectedPilot({ ...selectedPilot, configurations: updatedConfigs })
        break
      }
    }
  }

  // Handle camera added from wizard
  const handleCameraAdded = (newCamera: CameraConfiguration) => {
    if (!selectedPilot) return
    
    const now = new Date().toISOString()
    
    // Create a configuration task for the new camera
    const configTask: PilotTask = {
      id: `task-config-${newCamera.id}-${Date.now()}`,
      name: `Configure: ${newCamera.cameraName}`,
      description: `Complete camera setup, select use cases, define ROIs, and configure thresholds for ${newCamera.cameraName}.`,
      type: 'camera-config',
      relatedCameraId: newCamera.id,
      status: newCamera.configurationStatus === 'pending-approval' ? 'completed' : 'in-progress',
      createdAt: now,
      updatedAt: now,
      assignments: [],
      dependencies: [],
    }
    
    // Auto-assign to a partner member if available
    const partnerMember = selectedPilot.teamMembers.find(m => m.team === 'partner' && m.isActive)
    if (partnerMember) {
      configTask.assignments.push({
        id: `assign-config-${Date.now()}`,
        assigneeId: partnerMember.id,
        assigneeName: partnerMember.name,
        assigneeTeam: 'partner',
        assignedById: 'system',
        assignedByName: 'System (Auto-assigned)',
        assignedAt: now,
        priority: 'high',
        status: 'in-progress',
      })
    }
    
    // Build the new tasks array
    const newTasks = [...selectedPilot.tasks, configTask]
    
    // If camera is already submitted for approval, also create review task
    if (newCamera.configurationStatus === 'pending-approval') {
      const reviewTask: PilotTask = {
        id: `task-review-${newCamera.id}-${Date.now()}`,
        name: `Review: ${newCamera.cameraName}`,
        description: `Review and approve configuration for ${newCamera.cameraName}. Check ROIs, thresholds, and use case settings.`,
        type: 'approval',
        relatedCameraId: newCamera.id,
        status: 'pending-review',
        createdAt: now,
        updatedAt: now,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        assignments: [],
        dependencies: [{ 
          id: `dep-${Date.now()}`, 
          taskId: `task-review-${newCamera.id}-${Date.now()}`, 
          dependsOnTaskId: configTask.id, 
          dependsOnTaskName: configTask.name,
          type: 'blocking',
          status: 'satisfied'
        }],
      }
      
      // Auto-assign to Wobot team member
      const wobotMember = selectedPilot.teamMembers.find(m => m.team === 'wobot' && m.isActive)
      if (wobotMember) {
        reviewTask.assignments.push({
          id: `assign-review-${Date.now()}`,
          assigneeId: wobotMember.id,
          assigneeName: wobotMember.name,
          assigneeTeam: 'wobot',
          assignedById: 'system',
          assignedByName: 'System (Auto-assigned)',
          assignedAt: now,
          priority: 'high',
          status: 'pending',
        })
      }
      
      newTasks.push(reviewTask)
    }
    
    // Create ROI review tasks for each ROI that has a comment (from wizard)
    // Treat these as "Request Changes" with blocked status requiring CV team action
    newCamera.useCases.forEach(uc => {
      uc.rois.forEach(roi => {
        if (roi.comment) {
          // Mark the ROI as having a change requested (same as request change flow)
          roi.changeRequested = {
            comment: roi.comment,
            requestedBy: 'Partner (during setup)',
            requestedAt: new Date().toLocaleDateString(),
          }
          
          const roiTask: PilotTask = {
            id: `task-roi-${roi.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: `ROI Change Request: ${roi.label}`,
            description: `Change requested for ROI "${roi.label}" on ${uc.useCaseName} (${newCamera.cameraName}). Review and adjust the ROI based on partner feedback.`,
            type: 'roi-review',
            relatedCameraId: newCamera.id,
            relatedUseCaseId: uc.useCaseId,
            relatedROIId: roi.id,
            relatedROI: { ...roi }, // Store the full ROI data with changeRequested
            status: 'blocked', // Blocked status for request changes
            createdAt: now,
            updatedAt: now,
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            assignments: [],
            dependencies: [],
          }

          // Auto-assign to CV team member if available with blocked status
          const cvMember = selectedPilot.teamMembers.find(m => m.team === 'cv-team' && m.isActive)
          if (cvMember) {
            roiTask.assignments.push({
              id: `assign-roi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              assigneeId: cvMember.id,
              assigneeName: cvMember.name,
              assigneeTeam: 'cv-team',
              assignedById: 'system',
              assignedByName: 'System (Auto-assigned)',
              assignedAt: now,
              priority: 'high', // High priority for change requests
              status: 'blocked', // Blocked status matching task
              blockedReason: roi.comment, // The change request description
              notes: `ROI Change Request: ${roi.comment}`,
            })
          }

          newTasks.push(roiTask)
        }
      })
    })

    updateSelectedPilot({
      ...selectedPilot,
      configurations: [...selectedPilot.configurations, newCamera],
      tasks: newTasks,
      configuredCameras: selectedPilot.configuredCameras + 1,
    })
  }

  // If viewing camera detail
  if (selectedPilot && viewMode === 'camera-detail' && selectedCamera) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-6 max-w-7xl">
          <Breadcrumb items={[
            { label: 'Pilots', onClick: () => { setSelectedPilot(null); setViewMode('list') }, icon: <Home className="h-3 w-3" /> },
            { label: selectedPilot.name, onClick: () => { setViewMode('list'); setSelectedCamera(null) }, icon: <Building2 className="h-3 w-3" /> },
            { label: selectedCamera.cameraName, icon: <Camera className="h-3 w-3" /> },
          ]} />
          
          <CameraDetail
            config={selectedCamera}
            onUpdate={handleCameraUpdate}
            onClose={() => {
              setViewMode('list')
              setSelectedCamera(null)
            }}
            onStatusChange={(newStatus, notes) => {
              handleCameraStatusChange(selectedCamera, newStatus)
              // Update selected camera with new status
              setSelectedCamera({
                ...selectedCamera,
                configurationStatus: newStatus,
                notes: notes || selectedCamera.notes,
                lastUpdated: new Date().toISOString(),
              })
            }}
            onROITaskCreate={(roi, useCaseId, useCaseName) => {
              handleROITaskCreate(selectedCamera.id, selectedCamera.cameraName, roi, useCaseId, useCaseName)
            }}
          />
        </main>
      </div>
    )
  }

  // If a pilot is selected, show pilot management view
  if (selectedPilot) {
    const pilotProgress = (selectedPilot.configurations.length / Math.max(selectedPilot.totalCameras, 1)) * 100
    const pendingApproval = selectedPilot.configurations.filter(c => c.configurationStatus === 'pending-approval').length
    const approved = selectedPilot.configurations.filter(c => c.configurationStatus === 'approved' || c.configurationStatus === 'completed').length
    const inProgress = selectedPilot.configurations.filter(c => c.configurationStatus === 'in-progress').length
    
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-6 max-w-7xl">
          {/* Breadcrumb Navigation */}
          <Breadcrumb items={
            viewMode === 'add-camera' 
              ? [
                  { label: 'Pilots', onClick: () => { setSelectedPilot(null); setViewMode('list') }, icon: <Home className="h-3 w-3" /> },
                  { label: selectedPilot.name, onClick: () => setViewMode('list'), icon: <Building2 className="h-3 w-3" /> },
                  { label: 'Add Camera', icon: <Plus className="h-3 w-3" /> },
                ]
              : [
                  { label: 'Pilots', onClick: () => setSelectedPilot(null), icon: <Home className="h-3 w-3" /> },
                  { label: selectedPilot.name, icon: <Building2 className="h-3 w-3" /> },
                ]
          } />

          {/* Pilot Header Card */}
          <Card className="mb-6 bg-linear-to-br from-primary/5 via-background to-background border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl font-bold">{selectedPilot.name}</h1>
                      <Badge
                        variant={
                          selectedPilot.status === 'live'
                            ? 'success'
                            : selectedPilot.status === 'draft'
                              ? 'secondary'
                              : selectedPilot.status === 'testing'
                                ? 'default'
                                : 'warning'
                        }
                      >
                        {selectedPilot.status.replace('-', ' ')}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm mt-1">
                      {selectedPilot.company} • Partner: {selectedPilot.partner.name}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-3xl font-bold">
                    {selectedPilot.configurations.length}<span className="text-lg text-muted-foreground">/{selectedPilot.totalCameras}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Cameras Configured</p>
                  <Progress value={pilotProgress} className="h-1.5 w-32 mt-2" />
                </div>
              </div>

              {/* Quick Stats */}
              <div className="flex items-center gap-6 mt-6 pt-4 border-t text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-muted-foreground">Pending:</span>
                  <span className="font-medium">{pendingApproval}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Approved:</span>
                  <span className="font-medium">{approved}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="text-muted-foreground">In Progress:</span>
                  <span className="font-medium">{inProgress}</span>
                </div>
                <div className="ml-auto">
                  {viewMode !== 'add-camera' && (
                    <Button onClick={() => setViewMode('add-camera')}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Camera
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add Camera Mode */}
          {viewMode === 'add-camera' && (
            <PilotWizard 
              pilot={selectedPilot} 
              onCameraAdded={(camera) => {
                handleCameraAdded(camera)
                // Stay in add mode to allow adding more cameras
              }}
              onCancel={() => setViewMode('list')}
            />
          )}

          {/* List Mode - Show cameras */}
          {viewMode === 'list' && (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'cameras' | 'tasks' | 'team' | 'overview')}>
              <TabsList className="mb-6">
                <TabsTrigger value="cameras">
                  <Camera className="h-4 w-4 mr-1" />
                  Cameras ({selectedPilot.configurations.length})
                </TabsTrigger>
                <TabsTrigger value="tasks">
                  <ClipboardList className="h-4 w-4 mr-1" />
                  Tasks ({selectedPilot.tasks.length})
                </TabsTrigger>
                <TabsTrigger value="team">
                  <Users className="h-4 w-4 mr-1" />
                  Team ({selectedPilot.teamMembers.length})
                </TabsTrigger>
                <TabsTrigger value="overview">Overview</TabsTrigger>
              </TabsList>

              <TabsContent value="cameras">
                <CameraListSection
                  cameras={selectedPilot.configurations}
                  onCameraClick={(camera) => {
                    setSelectedCamera(camera)
                    setViewMode('camera-detail')
                  }}
                  onAddCamera={() => setViewMode('add-camera')}
                  onQuickAction={handleQuickAction}
                />
              </TabsContent>

              <TabsContent value="tasks">
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-8">
                    <TasksDashboard
                      tasks={selectedPilot.tasks}
                      members={selectedPilot.teamMembers}
                      onTaskSelect={(taskId) => {
                        const task = selectedPilot.tasks.find(t => t.id === taskId)
                        if (task) {
                          setSelectedTaskForDetail(task)
                          setShowTaskDetail(true)
                        }
                      }}
                      onAssignTask={(taskId) => {
                        const task = selectedPilot.tasks.find(t => t.id === taskId)
                        if (task) {
                          setSelectedTaskForAssign(task)
                          setShowAssignModal(true)
                        }
                      }}
                    />
                  </div>
                  <div className="col-span-4">
                    <PendingActionsSummary
                      tasks={selectedPilot.tasks}
                      members={selectedPilot.teamMembers}
                      onViewTask={(taskId) => {
                        const task = selectedPilot.tasks.find(t => t.id === taskId)
                        if (task) {
                          setSelectedTaskForDetail(task)
                          setShowTaskDetail(true)
                        }
                      }}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="team">
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-8">
                    <Card>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold mb-4">Team Overview</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {(['partner', 'customer', 'wobot', 'cv-team'] as const).map((team) => {
                            const teamMembers = selectedPilot.teamMembers.filter(m => m.team === team)
                            const teamTasks = selectedPilot.tasks.filter(t => t.assignments[0]?.assigneeTeam === team)
                            const pendingTasks = teamTasks.filter(t => t.status !== 'completed')
                            
                            const teamLabels: Record<string, { label: string; color: string }> = {
                              partner: { label: 'Partner', color: 'bg-blue-500' },
                              customer: { label: 'Customer', color: 'bg-green-500' },
                              wobot: { label: 'Wobot', color: 'bg-purple-500' },
                              'cv-team': { label: 'CV Team', color: 'bg-orange-500' },
                            }
                            
                            return (
                              <Card key={team} className="p-4">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className={`h-3 w-3 rounded-full ${teamLabels[team].color}`} />
                                  <span className="font-medium">{teamLabels[team].label}</span>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Members</span>
                                    <span className="font-medium">{teamMembers.length}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Pending Tasks</span>
                                    <span className="font-medium">{pendingTasks.length}</span>
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t space-y-1">
                                  {teamMembers.slice(0, 3).map(member => (
                                    <div key={member.id} className="flex items-center gap-2 text-sm">
                                      <div className={`h-6 w-6 rounded-full ${teamLabels[team].color} flex items-center justify-center text-white text-xs`}>
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                      </div>
                                      <span className="truncate">{member.name}</span>
                                    </div>
                                  ))}
                                  {teamMembers.length > 3 && (
                                    <p className="text-xs text-muted-foreground">+{teamMembers.length - 3} more</p>
                                  )}
                                </div>
                              </Card>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="col-span-4">
                    <TeamMembersPanel
                      members={selectedPilot.teamMembers}
                      onAssign={(memberId) => {
                        // Find a task to assign to this member (e.g., first unassigned task)
                        const unassignedTask = selectedPilot.tasks.find(t => t.assignments.length === 0)
                        if (unassignedTask) {
                          const member = selectedPilot.teamMembers.find(m => m.id === memberId)
                          if (member) {
                            assignTask(unassignedTask.id, member, 'medium')
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="overview">
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Pilot Info */}
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <h3 className="font-semibold">Pilot Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Company</span>
                        <span>{selectedPilot.company}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Contact</span>
                        <span>{selectedPilot.contact}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Email</span>
                        <span className="text-primary">{selectedPilot.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Partner</span>
                        <span>{selectedPilot.partner.name || 'Direct'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created</span>
                        <span>{new Date(selectedPilot.createdAt).toLocaleDateString()}</span>
                      </div>
                      {selectedPilot.estimatedGoLive && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Est. Go Live</span>
                          <span className="text-emerald-500 font-medium">{selectedPilot.estimatedGoLive}</span>
                        </div>
                      )}
                    </div>
                    </CardContent>
                  </Card>

                  {/* Pipeline Progress */}
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <h3 className="font-semibold">Pipeline Progress</h3>
                      <div className="space-y-3">
                        {['draft', 'partner-review', 'cv-team', 'testing', 'live'].map((stage, i) => {
                          const stageLabels: Record<string, string> = {
                            'draft': 'Configuration',
                            'partner-review': 'Partner Review',
                            'cv-team': 'CV Team',
                            'testing': 'Testing',
                            'live': 'Live',
                          }
                          const statusIndex = ['draft', 'partner-review', 'cv-team', 'testing', 'live'].indexOf(selectedPilot.status)
                          const isCompleted = i < statusIndex
                          const isCurrent = i === statusIndex
                          
                          return (
                            <div key={stage} className="flex items-center gap-3">
                              <div
                                className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-medium
                                  ${isCompleted ? 'bg-emerald-500 text-white' : isCurrent ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
                              >
                                {isCompleted ? '✓' : i + 1}
                              </div>
                              <span className={isCompleted || isCurrent ? 'font-medium' : 'text-muted-foreground'}>
                                {stageLabels[stage]}
                              </span>
                              {isCurrent && (
                                <Badge variant="outline" className="text-[10px] ml-auto">Current</Badge>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}

          {/* Assign Task Modal */}
          {showAssignModal && (
            <AssignTaskModal
              task={selectedTaskForAssign || undefined}
              members={selectedPilot.teamMembers}
              onSubmit={(data) => {
                if (selectedTaskForAssign) {
                  const member = selectedPilot.teamMembers.find(m => m.id === data.assigneeId)
                  if (member) {
                    assignTask(selectedTaskForAssign.id, member, data.priority, data.notes)
                  }
                }
                setShowAssignModal(false)
                setSelectedTaskForAssign(null)
              }}
              onClose={() => {
                setShowAssignModal(false)
                setSelectedTaskForAssign(null)
              }}
            />
          )}

          {/* Task Detail Modal */}
          {showTaskDetail && selectedTaskForDetail && (
            <TaskDetailModal
              task={selectedTaskForDetail}
              members={selectedPilot.teamMembers}
              relatedCameraName={
                selectedTaskForDetail.relatedCameraId
                  ? selectedPilot.configurations.find((c: CameraConfiguration) => c.id === selectedTaskForDetail.relatedCameraId)?.cameraName
                  : undefined
              }
              relatedCamera={
                selectedTaskForDetail.relatedCameraId
                  ? selectedPilot.configurations.find((c: CameraConfiguration) => c.id === selectedTaskForDetail.relatedCameraId)
                  : undefined
              }
              onClose={() => {
                setShowTaskDetail(false)
                setSelectedTaskForDetail(null)
              }}
              onAssign={() => {
                setSelectedTaskForAssign(selectedTaskForDetail)
                setShowAssignModal(true)
              }}
              onMarkComplete={() => {
                // Mark task as complete
                const updatedTasks = selectedPilot.tasks.map(t => 
                  t.id === selectedTaskForDetail.id 
                    ? { 
                        ...t, 
                        status: 'completed' as const, 
                        completedAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                      }
                    : t
                )
                // Update the selected task for detail to reflect changes
                const updatedTask = updatedTasks.find(t => t.id === selectedTaskForDetail.id)
                updateSelectedPilot({ ...selectedPilot, tasks: updatedTasks })
                if (updatedTask) {
                  setSelectedTaskForDetail(updatedTask)
                }
              }}
              onViewCamera={
                selectedTaskForDetail.relatedCameraId
                  ? () => {
                      const camera = selectedPilot.configurations.find((c: CameraConfiguration) => c.id === selectedTaskForDetail.relatedCameraId)
                      if (camera) {
                        setSelectedCamera(camera)
                        setViewMode('camera-detail')
                        setShowTaskDetail(false)
                        setSelectedTaskForDetail(null)
                      }
                    }
                  : undefined
              }
              onResolveSubmit={
                selectedTaskForDetail.status === 'blocked'
                  ? (data) => {
                      // Update the task status from blocked to pending-review
                      const updatedTasks = selectedPilot.tasks.map(t => {
                        if (t.id === selectedTaskForDetail.id) {
                          return {
                            ...t,
                            status: 'pending-review' as const,
                            updatedAt: new Date().toISOString(),
                            assignments: t.assignments.map((a, idx) => 
                              idx === 0 
                                ? { ...a, notes: `Resolution: ${data.resolutionNotes}`, blockedReason: undefined, status: 'in-progress' as const }
                                : a
                            )
                          }
                        }
                        return t
                      })
                      
                      // If there's a related camera, also update its status and snapshot/ROIs
                      let updatedConfigs = selectedPilot.configurations
                      if (selectedTaskForDetail.relatedCameraId) {
                        updatedConfigs = selectedPilot.configurations.map((c: CameraConfiguration) => {
                          if (c.id === selectedTaskForDetail.relatedCameraId && c.configurationStatus === 'rejected') {
                            return {
                              ...c,
                              configurationStatus: 'pending-approval' as const,
                              lastUpdated: new Date().toISOString(),
                              streamSnapshot: data.uploadedImage ?? c.streamSnapshot,
                              useCases: c.useCases.map((uc, idx) => 
                                idx === 0 && data.rois 
                                  ? { ...uc, rois: data.rois }
                                  : uc
                              ),
                              rejectionFeedback: c.rejectionFeedback 
                                ? { 
                                    ...c.rejectionFeedback, 
                                    resolved: true, 
                                    resolvedAt: new Date().toISOString(),
                                    resolutionNotes: data.resolutionNotes
                                  }
                                : undefined
                            }
                          }
                          return c
                        })
                      }
                      
                      updateSelectedPilot({ 
                        ...selectedPilot, 
                        tasks: updatedTasks,
                        configurations: updatedConfigs
                      })
                      setShowTaskDetail(false)
                      setSelectedTaskForDetail(null)
                    }
                  : undefined
              }
            />
          )}
        </main>
      </div>
    )
  }

  // Show the pilot list
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Pilot Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage and configure camera pilots for your customers
          </p>
        </div>

        <PilotList 
          pilots={pilots} 
          onSelectPilot={setSelectedPilot} 
          onPilotsChange={setPilots}
        />
      </main>
    </div>
  )
}
