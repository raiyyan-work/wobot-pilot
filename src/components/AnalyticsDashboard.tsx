import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  MessageSquare,
  TrendingUp,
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
  Account,
  CameraStatus,
  TaskStatus,
} from '@/data/wobot-data'
import {
  calculateOverallProgress,
  countCamerasByStatus,
  countPendingClarifications,
  countTasksByStatus,
} from '@/data/wobot-data'

interface AnalyticsDashboardProps {
  account: Account
  unreadMessages: number
}

const statusConfig: Record<
  CameraStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'Pending',
    color: 'text-zinc-500',
    icon: <Clock className="h-4 w-4" />,
  },
  installed: {
    label: 'Installed',
    color: 'text-blue-500',
    icon: <Camera className="h-4 w-4" />,
  },
  configured: {
    label: 'Configured',
    color: 'text-cyan-500',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  testing: {
    label: 'Testing',
    color: 'text-amber-500',
    icon: <TrendingUp className="h-4 w-4" />,
  },
  live: {
    label: 'Live',
    color: 'text-emerald-500',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  issue: {
    label: 'Issue',
    color: 'text-red-500',
    icon: <AlertCircle className="h-4 w-4" />,
  },
}

const taskStatusConfig: Record<
  TaskStatus,
  { label: string; variant: 'default' | 'success' | 'warning' | 'destructive' | 'info' }
> = {
  feasible: { label: 'Feasible', variant: 'success' },
  'clarification-needed': { label: 'Needs Clarification', variant: 'warning' },
  'in-progress': { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  blocked: { label: 'Blocked', variant: 'destructive' },
}

export function AnalyticsDashboard({
  account,
  unreadMessages,
}: AnalyticsDashboardProps) {
  const overallProgress = calculateOverallProgress(account)
  const taskCounts = countTasksByStatus(account)
  const cameraCounts = countCamerasByStatus(account)
  const pendingClarifications = countPendingClarifications(account)

  const totalTasks = Object.values(taskCounts).reduce((a, b) => a + b, 0)
  const feasibleTasks = taskCounts.feasible + taskCounts.completed
  const feasibilityRate = totalTasks > 0 ? Math.round((feasibleTasks / totalTasks) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Overall Progress
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{overallProgress}%</div>
            <Progress value={overallProgress} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {account.locations.length} locations being onboarded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTasks}</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="success">{taskCounts.feasible} Feasible</Badge>
              <Badge variant="warning">
                {taskCounts['clarification-needed']} Pending
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {feasibilityRate}% feasibility rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Clarifications
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-500">
              {pendingClarifications}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Items requiring customer input
            </p>
            <div className="flex items-center gap-1 mt-2">
              {pendingClarifications > 0 && (
                <Badge variant="warning">Action Required</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{unreadMessages}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Unread messages
            </p>
            {unreadMessages > 0 && (
              <Badge variant="info" className="mt-2">
                New Activity
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Camera Status Distribution */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Camera Status</CardTitle>
            <CardDescription>
              Distribution of cameras across onboarding stages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(Object.entries(cameraCounts) as [CameraStatus, number][])
                .filter(([, count]) => count > 0)
                .map(([status, count]) => (
                  <div key={status} className="flex items-center gap-3">
                    <div className={statusConfig[status].color}>
                      {statusConfig[status].icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {statusConfig[status].label}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {count}
                        </span>
                      </div>
                      <Progress
                        value={(count / account.locations.length) * 100}
                        className="mt-1 h-1.5"
                      />
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Task Breakdown</CardTitle>
            <CardDescription>
              Overview of task feasibility status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(Object.entries(taskCounts) as [TaskStatus, number][])
                .filter(([, count]) => count > 0)
                .map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between"
                  >
                    <Badge variant={taskStatusConfig[status].variant}>
                      {taskStatusConfig[status].label}
                    </Badge>
                    <span className="text-lg font-semibold">{count}</span>
                  </div>
                ))}
            </div>

            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Blocked Tasks</span>
                <div className="flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-red-500" />
                  <span className="font-medium">{taskCounts.blocked}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Location Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Location Progress</CardTitle>
          <CardDescription>
            Individual camera location onboarding status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {account.locations.map((location) => (
              <div
                key={location.id}
                className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {location.code}
                    </span>
                    <span className="font-medium text-sm truncate">
                      {location.name}
                    </span>
                  </div>
                  <div className={statusConfig[location.status].color}>
                    {statusConfig[location.status].icon}
                  </div>
                </div>
                <Progress value={location.onboardingProgress} className="h-2" />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">
                    {location.tasks.length} tasks
                  </span>
                  <span className="text-xs font-medium">
                    {location.onboardingProgress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
