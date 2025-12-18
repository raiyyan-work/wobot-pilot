import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { PilotAnalytics } from '@/components/PilotAnalytics'
import type { Pilot } from '@/data/pilot-types'
import {
  Rocket,
  ArrowRight,
} from 'lucide-react'

export const Route = createFileRoute('/')({ component: WobotDashboard })

// Key for localStorage to share state with pilot page
const PILOTS_STORAGE_KEY = 'wobot-pilots'

function WobotDashboard() {
  const [pilots, setPilots] = useState<Array<Pilot>>([])

  // Load pilots from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(PILOTS_STORAGE_KEY)
    if (stored) {
      try {
        setPilots(JSON.parse(stored))
      } catch {
        setPilots([])
      }
    }
  }, [])

  // Listen for storage changes (cross-tab sync)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === PILOTS_STORAGE_KEY && e.newValue) {
        try {
          setPilots(JSON.parse(e.newValue))
        } catch {
          // Ignore invalid JSON
        }
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Pilot Management Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Overview of your camera pilot onboarding progress
            </p>
          </div>
          <Link to="/pilot">
            <Button className="gap-2">
              <Rocket className="h-4 w-4" />
              Manage Pilots
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <PilotAnalytics pilots={pilots} />
      </main>
    </div>
  )
}
