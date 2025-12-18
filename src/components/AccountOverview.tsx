import {
  AlertCircle,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  TrendingUp,
  User,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card'
import { Badge } from './ui/badge'
import type { Account } from '@/data/wobot-data'
import {
  calculateOverallProgress,
  countPendingClarifications,
  countTasksByStatus,
} from '@/data/wobot-data'

interface AccountOverviewProps {
  account: Account
  unreadMessages: number
}

export function AccountOverview({
  account,
  unreadMessages,
}: AccountOverviewProps) {
  const overallProgress = calculateOverallProgress(account)
  const taskCounts = countTasksByStatus(account)
  const pendingClarifications = countPendingClarifications(account)

  const getStatusInfo = () => {
    switch (account.status) {
      case 'onboarding':
        return {
          label: 'Onboarding',
          variant: 'info' as const,
          icon: <Clock className="h-4 w-4" />,
          description: 'Account is being set up and configured',
        }
      case 'active':
        return {
          label: 'Active',
          variant: 'success' as const,
          icon: <CheckCircle2 className="h-4 w-4" />,
          description: 'All systems operational',
        }
      case 'paused':
        return {
          label: 'Paused',
          variant: 'warning' as const,
          icon: <AlertCircle className="h-4 w-4" />,
          description: 'Account temporarily paused',
        }
      case 'completed':
        return {
          label: 'Completed',
          variant: 'success' as const,
          icon: <CheckCircle2 className="h-4 w-4" />,
          description: 'Onboarding complete',
        }
    }
  }

  const statusInfo = getStatusInfo()

  const milestones = [
    {
      name: 'Account Created',
      completed: true,
      date: account.createdAt,
    },
    {
      name: 'Feasibility Assessment',
      completed: overallProgress >= 25,
      date: overallProgress >= 25 ? '2025-12-10' : null,
    },
    {
      name: 'Camera Configuration',
      completed: overallProgress >= 50,
      date: overallProgress >= 50 ? '2025-12-15' : null,
    },
    {
      name: 'Testing Phase',
      completed: overallProgress >= 75,
      date: overallProgress >= 75 ? '2025-12-20' : null,
    },
    {
      name: 'Go Live',
      completed: overallProgress >= 100,
      date: overallProgress >= 100 ? '2025-12-25' : null,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Account Header */}
      <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{account.name}</h1>
                  <p className="text-muted-foreground">{account.company}</p>
                </div>
              </div>
            </div>
            <Badge variant={statusInfo.variant} className="text-sm px-3 py-1">
              {statusInfo.icon}
              <span className="ml-1">{statusInfo.label}</span>
            </Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>{account.contact}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{account.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Started {account.createdAt}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Updated {account.lastUpdated}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overallProgress}%</p>
                <p className="text-xs text-muted-foreground">Overall Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Camera className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{account.locations.length}</p>
                <p className="text-xs text-muted-foreground">Camera Locations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingClarifications}</p>
                <p className="text-xs text-muted-foreground">
                  Pending Clarifications
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{unreadMessages}</p>
                <p className="text-xs text-muted-foreground">Unread Messages</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Milestones</CardTitle>
          <CardDescription>
            Track progress through key onboarding stages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-muted" />
            <div
              className="absolute left-4 top-4 w-0.5 bg-primary transition-all duration-500"
              style={{
                height: `${(milestones.filter((m) => m.completed).length / milestones.length) * 100}%`,
              }}
            />

            <div className="space-y-6 relative">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex items-start gap-4 pl-8">
                  <div
                    className={`absolute left-2 h-5 w-5 rounded-full flex items-center justify-center ${
                      milestone.completed
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted border-2 border-muted-foreground/30'
                    }`}
                  >
                    {milestone.completed && (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-medium ${
                          milestone.completed
                            ? 'text-foreground'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {milestone.name}
                      </span>
                      {milestone.date && (
                        <span className="text-xs text-muted-foreground">
                          {milestone.date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Task Summary</CardTitle>
          <CardDescription>
            Overview of all tasks across camera locations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <div className="text-center p-4 rounded-lg bg-emerald-500/10">
              <p className="text-3xl font-bold text-emerald-500">
                {taskCounts.feasible}
              </p>
              <p className="text-sm text-muted-foreground">Feasible</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-amber-500/10">
              <p className="text-3xl font-bold text-amber-500">
                {taskCounts['clarification-needed']}
              </p>
              <p className="text-sm text-muted-foreground">Needs Clarification</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-blue-500/10">
              <p className="text-3xl font-bold text-blue-500">
                {taskCounts['in-progress']}
              </p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-emerald-500/10">
              <p className="text-3xl font-bold text-emerald-500">
                {taskCounts.completed}
              </p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-red-500/10">
              <p className="text-3xl font-bold text-red-500">
                {taskCounts.blocked}
              </p>
              <p className="text-sm text-muted-foreground">Blocked</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
