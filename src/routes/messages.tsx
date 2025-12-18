import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CommunicationHub } from '@/components/CommunicationHub'
import { sampleThreads } from '@/data/wobot-data'

export const Route = createFileRoute('/messages')({ component: MessagesPage })

function MessagesPage() {
  const [threads] = useState(sampleThreads)

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">
            Communication hub between Partners, Customers, and Wobot
          </p>
        </div>

        <CommunicationHub
          threads={threads}
          onSendMessage={(threadId, message) => {
            console.log('Send message:', { threadId, message })
          }}
          onCreateThread={(subject, message) => {
            console.log('Create thread:', { subject, message })
          }}
        />
      </main>
    </div>
  )
}
