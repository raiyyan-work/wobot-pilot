import {
  ArrowRight,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Progress } from './ui/progress'
import { Textarea } from './ui/textarea'
import type { Pilot, PilotStatus } from '@/data/pilot-types'
import {
  PIPELINE_STAGES,
} from '@/data/pilot-types'

const statusConfig: Record<PilotStatus, { label: string; color: string; bgColor: string }> = {
  draft: { label: 'Draft', color: 'text-zinc-600', bgColor: 'bg-zinc-100 dark:bg-zinc-800' },
  'partner-review': { label: 'Partner Review', color: 'text-amber-600', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
  'cv-team': { label: 'CV Team', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  testing: { label: 'Testing', color: 'text-purple-600', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
  live: { label: 'Live', color: 'text-emerald-600', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
  paused: { label: 'Paused', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' },
}

interface PilotListProps {
  pilots: Array<Pilot>
  onSelectPilot: (pilot: Pilot) => void
  onPilotsChange: (pilots: Array<Pilot>) => void
}

// Add New Pilot Modal Component
function AddPilotModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean
  onClose: () => void
  onSubmit: (pilot: Partial<Pilot>) => void
}) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    contact: '',
    email: '',
    partnerName: '',
    partnerEmail: '',
    totalCameras: '',
    notes: '',
  })

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString().split('T')[0]
    const partnerId = `partner-${Date.now()}`
    const customerId = `customer-${Date.now()}`
    
    onSubmit({
      id: `pilot-${Date.now()}`,
      name: formData.name,
      company: formData.company,
      contact: formData.contact,
      email: formData.email,
      partner: {
        id: partnerId,
        name: formData.partnerName,
        email: formData.partnerEmail,
      },
      status: 'draft',
      totalCameras: parseInt(formData.totalCameras) || 0,
      configuredCameras: 0,
      createdAt: now,
      lastUpdated: now,
      configurations: [],
      notes: formData.notes,
      // Initialize with default team members
      teamMembers: [
        {
          id: partnerId,
          name: formData.partnerName,
          email: formData.partnerEmail,
          team: 'partner',
          role: 'project-manager',
          isActive: true,
        },
        {
          id: customerId,
          name: formData.contact,
          email: formData.email,
          team: 'customer',
          role: 'project-manager',
          isActive: true,
        },
        {
          id: `wobot-${Date.now()}`,
          name: 'Wobot Support',
          email: 'support@wobot.ai',
          team: 'wobot',
          role: 'account-manager',
          isActive: true,
        },
        {
          id: `cv-${Date.now()}`,
          name: 'CV Team',
          email: 'cv-team@wobot.ai',
          team: 'cv-team',
          role: 'cv-engineer',
          isActive: true,
        },
      ],
      tasks: [],
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Start New Pilot
          </CardTitle>
          <CardDescription>
            Enter the customer and partner details to begin a new pilot configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4 pb-4 border-b">
              <h4 className="text-sm font-medium text-muted-foreground">Customer Details</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Pilot Name</Label>
                  <Input
                    placeholder="e.g., Acme Fisheries Pilot"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Label>Company Name</Label>
                  <Input
                    placeholder="e.g., Acme Fisheries Ltd"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Contact Person</Label>
                  <Input
                    placeholder="John Smith"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pb-4 border-b">
              <h4 className="text-sm font-medium text-muted-foreground">Partner Details</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Partner Name</Label>
                  <Input
                    placeholder="Partner contact name"
                    value={formData.partnerName}
                    onChange={(e) => setFormData({ ...formData, partnerName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Partner Email</Label>
                  <Input
                    type="email"
                    placeholder="partner@example.com"
                    value={formData.partnerEmail}
                    onChange={(e) => setFormData({ ...formData, partnerEmail: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground">Pilot Configuration</h4>
              <div>
                <Label>Expected Number of Cameras</Label>
                <Input
                  type="number"
                  placeholder="e.g., 10"
                  value={formData.totalCameras}
                  onChange={(e) => setFormData({ ...formData, totalCameras: e.target.value })}
                  min="1"
                  required
                />
              </div>
              <div>
                <Label>Notes (Optional)</Label>
                <Textarea
                  placeholder="Any additional notes about this pilot..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                <Plus className="h-4 w-4 mr-1" />
                Create Pilot
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

// Pilot Card Component
function PilotCard({ pilot, onClick }: { pilot: Pilot; onClick: () => void }) {
  const status = statusConfig[pilot.status]
  // Use actual configurations count if available, otherwise use configuredCameras
  const actualConfigured = pilot.configurations.length > 0 ? pilot.configurations.length : pilot.configuredCameras
  const progress = (actualConfigured / Math.max(pilot.totalCameras, 1)) * 100

  return (
    <Card
      className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all"
      onClick={onClick}
    >
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{pilot.name}</h3>
              <p className="text-sm text-muted-foreground">{pilot.company}</p>
            </div>
          </div>
          <Badge className={`${status.bgColor} ${status.color} border-0`}>
            {status.label}
          </Badge>
        </div>

        <div className="space-y-3">
          {/* Camera Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Cameras Configured</span>
              <span className="font-medium">
                {pilot.configurations.length > 0 ? pilot.configurations.length : pilot.configuredCameras}/{pilot.totalCameras}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Pipeline Progress */}
          <div className="flex items-center gap-1">
            {PIPELINE_STAGES.slice(0, -1).map((stage, index) => {
              const currentIndex = PIPELINE_STAGES.findIndex((s) => s.status === pilot.status)
              const isCompleted = index < currentIndex
              const isCurrent = index === currentIndex
              return (
                <div
                  key={stage.status}
                  className={`flex-1 h-1.5 rounded-full ${
                    isCompleted
                      ? 'bg-emerald-500'
                      : isCurrent
                        ? stage.color
                        : 'bg-muted'
                  }`}
                />
              )
            })}
          </div>

          {/* Meta Info */}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {pilot.contact}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {pilot.estimatedGoLive ? `Go Live: ${pilot.estimatedGoLive}` : `Created: ${pilot.createdAt}`}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Main Pilot List Component
export function PilotList({ pilots, onSelectPilot, onPilotsChange }: PilotListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<PilotStatus | 'all'>('all')
  const [showAddModal, setShowAddModal] = useState(false)

  const filteredPilots = pilots.filter((pilot) => {
    const matchesSearch =
      pilot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pilot.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pilot.contact.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || pilot.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleAddPilot = (newPilot: Partial<Pilot>) => {
    onPilotsChange([newPilot as Pilot, ...pilots])
  }

  // Stats
  const stats = {
    total: pilots.length,
    draft: pilots.filter((p) => p.status === 'draft').length,
    inProgress: pilots.filter((p) => ['partner-review', 'cv-team', 'testing'].includes(p.status)).length,
    live: pilots.filter((p) => p.status === 'live').length,
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Camera className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Pilots</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-zinc-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-zinc-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.draft}</p>
                <p className="text-xs text-muted-foreground">Draft</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <ArrowRight className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.live}</p>
                <p className="text-xs text-muted-foreground">Live</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search pilots by name, company, or contact..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1 border rounded-lg p-1">
            <Button
              size="sm"
              variant={statusFilter === 'all' ? 'default' : 'ghost'}
              onClick={() => setStatusFilter('all')}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'draft' ? 'default' : 'ghost'}
              onClick={() => setStatusFilter('draft')}
            >
              Draft
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'partner-review' ? 'default' : 'ghost'}
              onClick={() => setStatusFilter('partner-review')}
              className="hidden sm:inline-flex"
            >
              Review
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'live' ? 'default' : 'ghost'}
              onClick={() => setStatusFilter('live')}
            >
              Live
            </Button>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-1" />
            New Pilot
          </Button>
        </div>
      </div>

      {/* Pilot Grid */}
      {filteredPilots.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPilots.map((pilot) => (
            <PilotCard key={pilot.id} pilot={pilot} onClick={() => onSelectPilot(pilot)} />
          ))}
        </div>
      ) : (
        <Card className="py-12">
          <CardContent className="text-center">
            <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-1">No pilots found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Get started by creating your first pilot'}
            </p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Create New Pilot
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Pilot Modal */}
      <AddPilotModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddPilot}
      />
    </div>
  )
}
