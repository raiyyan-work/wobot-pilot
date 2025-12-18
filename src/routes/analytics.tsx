import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { Pilot } from '@/data/pilot-types'
import { PilotAnalytics } from '@/components/PilotAnalytics'

export const Route = createFileRoute('/analytics')({ component: AnalyticsPage })

// Key for localStorage to share state with pilot page
const PILOTS_STORAGE_KEY = 'wobot-pilots'

function AnalyticsPage() {
  const navigate = useNavigate()
  const [pilots, setPilots] = useState<Array<Pilot>>([])

  // Load pilots from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(PILOTS_STORAGE_KEY)
    if (stored) {
      try {
        setPilots(JSON.parse(stored))
      } catch {
        // Invalid JSON, start fresh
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

  const handlePilotClick = (_pilot: Pilot) => {
    // Navigate to pilot page - in a real app you'd pass the pilot ID
    navigate({ to: '/pilot' })
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Pilot onboarding analytics and progress tracking
          </p>
        </div>

        <PilotAnalytics
          pilots={pilots}
          onPilotClick={handlePilotClick}
        />
      </main>
    </div>
  )
}
