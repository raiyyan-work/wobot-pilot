import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AccountOverview } from '@/components/AccountOverview'
import { sampleAccount, sampleThreads } from '@/data/wobot-data'

export const Route = createFileRoute('/account')({ component: AccountPage })

function AccountPage() {
  const [account] = useState(sampleAccount)
  const [threads] = useState(sampleThreads)

  const unreadMessages = threads.reduce(
    (count, thread) =>
      count + thread.messages.filter((m) => !m.read).length,
    0
  )

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Account Overview</h1>
          <p className="text-muted-foreground mt-1">
            Account status, milestones, and success metrics
          </p>
        </div>

        <AccountOverview
          account={account}
          unreadMessages={unreadMessages}
        />
      </main>
    </div>
  )
}
