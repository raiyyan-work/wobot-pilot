import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  MessageSquare,
  Paperclip,
  Send,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Avatar, AvatarFallback } from './ui/avatar'
import { Button } from './ui/button'
import { ScrollArea } from './ui/scroll-area'
import { Textarea } from './ui/textarea'
import type { Message, Thread } from '@/data/wobot-data'

interface CommunicationHubProps {
  threads: Thread[]
  onSendMessage?: (threadId: string, message: string) => void
  onCreateThread?: (subject: string, message: string) => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getSenderColor(
  sender: Message['sender']
): { bg: string; text: string } {
  switch (sender) {
    case 'wobot':
      return { bg: 'bg-primary', text: 'text-primary-foreground' }
    case 'customer':
      return { bg: 'bg-emerald-500', text: 'text-white' }
    case 'partner':
      return { bg: 'bg-amber-500', text: 'text-white' }
  }
}

function ThreadStatusIcon({ status }: { status: Thread['status'] }) {
  switch (status) {
    case 'open':
      return <Circle className="h-3 w-3 text-blue-500 fill-blue-500" />
    case 'pending-response':
      return <AlertCircle className="h-3 w-3 text-amber-500" />
    case 'resolved':
      return <CheckCircle2 className="h-3 w-3 text-emerald-500" />
  }
}

function MessageBubble({ message }: { message: Message }) {
  const colors = getSenderColor(message.sender)
  const isWobot = message.sender === 'wobot'

  return (
    <div
      className={`flex gap-3 ${isWobot ? '' : 'flex-row-reverse'}`}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback className={`${colors.bg} ${colors.text} text-xs`}>
          {getInitials(message.senderName)}
        </AvatarFallback>
      </Avatar>
      <div
        className={`max-w-[75%] ${isWobot ? '' : 'text-right'}`}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium">{message.senderName}</span>
          <span className="text-[10px] text-muted-foreground">
            {new Date(message.timestamp).toLocaleString()}
          </span>
          {!message.read && (
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          )}
        </div>
        <div
          className={`p-3 rounded-lg text-sm whitespace-pre-wrap ${
            isWobot
              ? 'bg-muted'
              : 'bg-primary text-primary-foreground'
          }`}
        >
          {message.content}
        </div>
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex gap-2 mt-2 flex-wrap">
            {message.attachments.map((attachment, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                <Paperclip className="h-3 w-3 mr-1" />
                {attachment.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ThreadDetail({
  thread,
  onSendMessage,
}: {
  thread: Thread
  onSendMessage?: (message: string) => void
}) {
  const [newMessage, setNewMessage] = useState('')

  const handleSend = () => {
    if (newMessage.trim() && onSendMessage) {
      onSendMessage(newMessage)
      setNewMessage('')
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">{thread.subject}</h3>
            <div className="flex items-center gap-2 mt-1">
              <ThreadStatusIcon status={thread.status} />
              <span className="text-xs text-muted-foreground capitalize">
                {thread.status.replace('-', ' ')}
              </span>
              <Badge
                variant={
                  thread.priority === 'high'
                    ? 'destructive'
                    : thread.priority === 'medium'
                      ? 'warning'
                      : 'secondary'
                }
                className="text-[10px]"
              >
                {thread.priority}
              </Badge>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            <Clock className="h-3 w-3 inline mr-1" />
            {new Date(thread.lastActivity).toLocaleDateString()}
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {thread.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Textarea
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="min-h-[80px]"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSend()
              }
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <Button variant="outline" size="sm">
            <Paperclip className="h-3 w-3 mr-1" />
            Attach
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              Ctrl+Enter to send
            </span>
            <Button size="sm" onClick={handleSend} disabled={!newMessage.trim()}>
              <Send className="h-3 w-3 mr-1" />
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CommunicationHub({
  threads,
  onSendMessage,
  onCreateThread,
}: CommunicationHubProps) {
  const [selectedThread, setSelectedThread] = useState<Thread | null>(
    threads[0] || null
  )
  const [isCreating, setIsCreating] = useState(false)
  const [newSubject, setNewSubject] = useState('')
  const [newMessage, setNewMessage] = useState('')

  const handleCreateThread = () => {
    if (newSubject.trim() && newMessage.trim() && onCreateThread) {
      onCreateThread(newSubject, newMessage)
      setIsCreating(false)
      setNewSubject('')
      setNewMessage('')
    }
  }

  const unreadCount = threads.reduce(
    (count, thread) =>
      count + thread.messages.filter((m) => !m.read).length,
    0
  )

  return (
    <div className="grid grid-cols-12 gap-4 h-[600px]">
      {/* Thread List */}
      <div className="col-span-4 border rounded-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Conversations</h3>
              {unreadCount > 0 && (
                <span className="text-xs text-muted-foreground">
                  {unreadCount} unread messages
                </span>
              )}
            </div>
            <Button size="sm" onClick={() => setIsCreating(true)}>
              <MessageSquare className="h-3 w-3 mr-1" />
              New
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="divide-y">
            {threads.map((thread) => {
              const unreadInThread = thread.messages.filter(
                (m) => !m.read
              ).length
              const lastMessage = thread.messages[thread.messages.length - 1]

              return (
                <div
                  key={thread.id}
                  className={`p-4 cursor-pointer hover:bg-accent/50 transition-colors ${
                    selectedThread?.id === thread.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => {
                    setSelectedThread(thread)
                    setIsCreating(false)
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <ThreadStatusIcon status={thread.status} />
                        <span className="text-sm font-medium truncate">
                          {thread.subject}
                        </span>
                      </div>
                      {lastMessage && (
                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {lastMessage.senderName}: {lastMessage.content.slice(0, 50)}...
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {unreadInThread > 0 && (
                        <Badge variant="default" className="text-[10px]">
                          {unreadInThread}
                        </Badge>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Thread Detail / Create New */}
      <div className="col-span-8 border rounded-lg overflow-hidden">
        {isCreating ? (
          <div className="p-6 space-y-4">
            <div>
              <h3 className="font-semibold mb-4">New Conversation</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Subject
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-lg bg-background"
                    placeholder="Enter subject..."
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Message
                  </label>
                  <Textarea
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="min-h-[200px]"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateThread}
                    disabled={!newSubject.trim() || !newMessage.trim()}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Create Thread
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : selectedThread ? (
          <ThreadDetail
            thread={selectedThread}
            onSendMessage={(message) =>
              onSendMessage?.(selectedThread.id, message)
            }
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a conversation or create a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
