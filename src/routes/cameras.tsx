import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CameraOnboarding } from '@/components/CameraOnboarding'
import { sampleAccount } from '@/data/wobot-data'

export const Route = createFileRoute('/cameras')({ component: CamerasPage })

function CamerasPage() {
  const [account] = useState(sampleAccount)

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Camera Locations</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track camera onboarding for all locations
          </p>
        </div>

        <CameraOnboarding
          account={account}
          onClarificationResponse={(locationId, taskId, clarificationId, response) => {
            console.log('Clarification response:', {
              locationId,
              taskId,
              clarificationId,
              response,
            })
          }}
        />
      </main>
    </div>
  )
}
