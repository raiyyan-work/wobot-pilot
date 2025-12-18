// Types for Wobot Pilot Application
export type TaskStatus =
  | 'feasible'
  | 'clarification-needed'
  | 'in-progress'
  | 'completed'
  | 'blocked'

export type CameraStatus =
  | 'pending'
  | 'installed'
  | 'configured'
  | 'testing'
  | 'live'
  | 'issue'

export type ClarificationType =
  | 'images-required'
  | 'videos-required'
  | 'threshold-required'
  | 'roi-required'
  | 'workflow-details'
  | 'camera-positioning'
  | 'other'

export interface ClarificationItem {
  id: string
  type: ClarificationType
  description: string
  resolved: boolean
  response?: string
  resolvedAt?: string
}

export interface Task {
  id: string
  name: string
  description: string
  status: TaskStatus
  feasible: boolean
  proposedMethod?: string
  clarifications: ClarificationItem[]
  requirements: string[]
  notes?: string
}

export interface CameraLocation {
  id: string
  name: string
  code: string
  description: string
  status: CameraStatus
  tasks: Task[]
  cameraRequirements?: string[]
  onboardingProgress: number
}

export interface Account {
  id: string
  name: string
  company: string
  contact: string
  email: string
  status: 'onboarding' | 'active' | 'paused' | 'completed'
  locations: CameraLocation[]
  createdAt: string
  lastUpdated: string
}

export interface Message {
  id: string
  sender: 'partner' | 'customer' | 'wobot'
  senderName: string
  content: string
  timestamp: string
  attachments?: { name: string; url: string; type: string }[]
  locationId?: string
  taskId?: string
  read: boolean
}

export interface Thread {
  id: string
  accountId: string
  subject: string
  messages: Message[]
  status: 'open' | 'resolved' | 'pending-response'
  priority: 'low' | 'medium' | 'high'
  createdAt: string
  lastActivity: string
}

// Sample Data based on the Feasibility Report
export const sampleAccount: Account = {
  id: 'acc-001',
  name: 'Food Manufacturing Pilot',
  company: 'ABC Food Manufacturing',
  contact: 'John Smith',
  email: 'john.smith@abcfood.com',
  status: 'onboarding',
  createdAt: '2025-12-01',
  lastUpdated: '2025-12-17',
  locations: [
    {
      id: 'loc-a',
      name: 'BootWash Corridor',
      code: 'A',
      description: 'Main boot wash corridor with transition zone',
      status: 'configured',
      onboardingProgress: 75,
      cameraRequirements: ['Clear view of transition zone', 'Adequate lighting'],
      tasks: [
        {
          id: 'task-a1',
          name: 'Raw to FG Transition Tracking',
          description:
            'Moving from Raw (blue) to FG (red) through transition zone',
          status: 'feasible',
          feasible: true,
          clarifications: [],
          requirements: [],
          notes:
            'Transition tracking from Raw (blue) to FG (red) through the transition zone is feasible.',
        },
        {
          id: 'task-a2',
          name: 'Glove Changing After Door Handle Touch',
          description:
            'Detect glove changing after touching a door handle (Green)',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-a2-1',
              type: 'workflow-details',
              description:
                'Need clarification on the exact workflow or specific behavior expected',
              resolved: false,
            },
          ],
          requirements: [
            'Hand with gloves (glove compliance)',
            'Hand without gloves (glove violation)',
          ],
          notes:
            'We can support detection for glove compliance/violation. Need more workflow details.',
        },
        {
          id: 'task-a3',
          name: 'Dry Quat Detection',
          description: 'Dry Quat visible on the floor in transition zone',
          status: 'clarification-needed',
          feasible: false,
          clarifications: [
            {
              id: 'clar-a3-1',
              type: 'images-required',
              description:
                'Reference images/examples of how Dry Quat is typically applied',
              resolved: false,
            },
            {
              id: 'clar-a3-2',
              type: 'threshold-required',
              description:
                'When a violation should be raised (e.g., minimum % of sanitation powder required)',
              resolved: false,
            },
            {
              id: 'clar-a3-3',
              type: 'other',
              description: 'Expected area coverage requirements',
              resolved: false,
            },
            {
              id: 'clar-a3-4',
              type: 'other',
              description:
                'At what time / frequency is Dry Quat expected to be present?',
              resolved: false,
            },
          ],
          requirements: [],
          notes:
            'This information will help determine whether camera-based detection is feasible.',
        },
      ],
    },
    {
      id: 'loc-b',
      name: 'Dry Goods Bootwash',
      code: 'B',
      description: 'Dry goods area boot wash station',
      status: 'testing',
      onboardingProgress: 60,
      tasks: [
        {
          id: 'task-b1',
          name: 'Bootscrubber Bypass Detection',
          description: 'Detect if workers bypass the boot scrubber',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Report %-compliance metric (e.g., if 20 workers pass through and only 10 use bootscrubber = 50% compliance)',
          clarifications: [
            {
              id: 'clar-b1-1',
              type: 'roi-required',
              description:
                'The exact pathway/direction of movement where boot scrubbing is expected',
              resolved: false,
            },
            {
              id: 'clar-b1-2',
              type: 'workflow-details',
              description:
                'Whether there are known bypass routes workers may use',
              resolved: false,
            },
          ],
          requirements: [],
        },
        {
          id: 'task-b2',
          name: 'Forklift/Pallet Jack Zone Movement',
          description:
            'Monitor forklift and pallet jack movement between zones (Red ↔ Blue), excluding trolleys',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-b2-1',
              type: 'workflow-details',
              description:
                'Should violation be raised if trolleys enter the specified zone, or focus on forklift/pallet jack only?',
              resolved: false,
            },
            {
              id: 'clar-b2-2',
              type: 'images-required',
              description: 'Images of trolleys, pallets',
              resolved: false,
            },
            {
              id: 'clar-b2-3',
              type: 'videos-required',
              description: 'Videos of equipment (preferred)',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-c',
      name: 'Factory Hallway',
      code: 'C',
      description: 'Main factory hallway with egress doors',
      status: 'configured',
      onboardingProgress: 80,
      tasks: [
        {
          id: 'task-c1',
          name: 'Hallway/Egress Door Blockage',
          description: 'Detect blockage of hallway or egress door (Purple)',
          status: 'feasible',
          feasible: true,
          clarifications: [],
          requirements: [
            'Aisle/passage blockage detection',
            'Egress (emergency exit) door obstruction',
          ],
          notes:
            'System can raise alerts when objects block the defined pathway or emergency exit area. May need zoomed view, defined ROI, or closer camera angle.',
        },
        {
          id: 'task-c2',
          name: 'Hairnet Detection',
          description: 'Detect hairnet compliance for pilot',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-c2-1',
              type: 'other',
              description:
                'Confirmation of the types and colours of hair nets used onsite',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-d',
      name: 'Packaging Room 1',
      code: 'D',
      description: 'Primary packaging room',
      status: 'testing',
      onboardingProgress: 65,
      tasks: [
        {
          id: 'task-d1',
          name: 'Hairnet Detection',
          description: 'Detect hairnet compliance',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-d1-1',
              type: 'other',
              description: 'Types and colours of hair nets used onsite',
              resolved: false,
            },
          ],
          requirements: [],
        },
        {
          id: 'task-d2',
          name: 'Facemask During X Hours',
          description: 'Detect facemask compliance during specific hours',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-d2-1',
              type: 'threshold-required',
              description:
                'The specific time window(s) during which facemasks are mandatory',
              resolved: false,
            },
          ],
          requirements: [
            'Detection works best when face is visible to camera',
            'Zoomed view or closer camera for specific regions',
          ],
        },
        {
          id: 'task-d3',
          name: 'Egress First Entrance',
          description: 'Egress is stated as first entrance on the left (purple)',
          status: 'clarification-needed',
          feasible: false,
          clarifications: [
            {
              id: 'clar-d3-1',
              type: 'workflow-details',
              description: 'Need more information to understand the case better',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-e',
      name: 'Receiving Garage (To Freezer)',
      code: 'E',
      description: 'Receiving garage connected to freezer',
      status: 'pending',
      onboardingProgress: 40,
      tasks: [
        {
          id: 'task-e1',
          name: 'Freezer Door Left Open',
          description: 'Detect if freezer door is left open for X minutes',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Wobot sticker on freezer door - visible = closed, not visible = open',
          clarifications: [
            {
              id: 'clar-e1-1',
              type: 'camera-positioning',
              description:
                'Can we zoom the camera or position it closer for clear visibility?',
              resolved: false,
            },
            {
              id: 'clar-e1-2',
              type: 'images-required',
              description: 'Images of the open state of the door',
              resolved: false,
            },
            {
              id: 'clar-e1-3',
              type: 'threshold-required',
              description:
                'Define the threshold duration (X minutes) for detecting door left open',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-f',
      name: 'Freezer (Outside) [Asensio]',
      code: 'F',
      description: 'External freezer unit',
      status: 'pending',
      onboardingProgress: 35,
      tasks: [
        {
          id: 'task-f1',
          name: 'Freezer Door Left Open',
          description: 'Detect if freezer door is left open for X minutes',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Wobot sticker on freezer door - visible = closed, not visible = open',
          clarifications: [
            {
              id: 'clar-f1-1',
              type: 'threshold-required',
              description:
                'Define the threshold duration (X minutes) for detecting door left open',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-g',
      name: 'Washing Station',
      code: 'G',
      description: 'Main washing station area',
      status: 'testing',
      onboardingProgress: 55,
      tasks: [
        {
          id: 'task-g1',
          name: 'Door Left Open (Red)',
          description: 'Detect if door is left open',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Wobot sticker on door - visible = closed, not visible = open',
          clarifications: [
            {
              id: 'clar-g1-1',
              type: 'threshold-required',
              description:
                'Define the threshold duration (X minutes) for detecting door left open',
              resolved: false,
            },
          ],
          requirements: [],
        },
        {
          id: 'task-g2',
          name: 'Pathway Blockage by Equipment',
          description: 'Detect pathway blockage by equipment (Yellow)',
          status: 'feasible',
          feasible: true,
          clarifications: [],
          requirements: [],
          notes:
            'Accuracy will depend on the type of equipment observed. Can be validated during demo phase.',
        },
        {
          id: 'task-g3',
          name: 'Bootscrubber Bypass',
          description: 'Detect if workers bypass the boot scrubber',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Person remains at bootscrub station > threshold (e.g., 10s) = compliance. Moving without meeting threshold = bypass.',
          clarifications: [
            {
              id: 'clar-g3-1',
              type: 'roi-required',
              description:
                'The exact pathway/direction of movement where boot scrubbing is expected',
              resolved: false,
            },
            {
              id: 'clar-g3-2',
              type: 'workflow-details',
              description: 'Known bypass routes workers may use',
              resolved: false,
            },
            {
              id: 'clar-g3-3',
              type: 'images-required',
              description: 'Sample images',
              resolved: false,
            },
            {
              id: 'clar-g3-4',
              type: 'videos-required',
              description: 'Sample videos',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-h',
      name: 'Cold Smoke Wet Room',
      code: 'H',
      description: 'Cold smoke wet room area',
      status: 'issue',
      onboardingProgress: 25,
      tasks: [
        {
          id: 'task-h1',
          name: 'Egress Door Blockage',
          description: 'Detect egress door blockage (Circled in Blue)',
          status: 'blocked',
          feasible: true,
          clarifications: [
            {
              id: 'clar-h1-1',
              type: 'camera-positioning',
              description:
                'A closely positioned camera is required to reliably detect obstruction',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-i',
      name: 'Receiving Garage (Trolley Wash)',
      code: 'I',
      description: 'Receiving garage turned to point at trolley wash',
      status: 'pending',
      onboardingProgress: 20,
      tasks: [
        {
          id: 'task-i1',
          name: 'PPE While Cleaning Trolleys',
          description: 'Monitor PPE compliance while cleaning trolleys',
          status: 'clarification-needed',
          feasible: true,
          clarifications: [
            {
              id: 'clar-i1-1',
              type: 'camera-positioning',
              description:
                'Camera must be re-positioned to face the trolley wash area',
              resolved: false,
            },
            {
              id: 'clar-i1-2',
              type: 'videos-required',
              description: 'Sample videos of personnel cleaning trolleys',
              resolved: false,
            },
            {
              id: 'clar-i1-3',
              type: 'images-required',
              description: 'Snapshots of the desired camera angle',
              resolved: false,
            },
            {
              id: 'clar-i1-4',
              type: 'other',
              description: 'Well-lit conditions in the trolley wash area',
              resolved: false,
            },
          ],
          requirements: [
            'Good visibility and proper lighting for detection performance',
          ],
        },
      ],
    },
    {
      id: 'loc-j',
      name: 'Packaging Warehouse Exit',
      code: 'J',
      description: 'Exit from packaging warehouse',
      status: 'pending',
      onboardingProgress: 30,
      tasks: [
        {
          id: 'task-j1',
          name: 'Door Open for X Minutes',
          description:
            'Monitor if garage door remains open beyond defined duration',
          status: 'clarification-needed',
          feasible: true,
          proposedMethod:
            'Wobot sticker on door - visible = closed, not visible = open',
          clarifications: [
            {
              id: 'clar-j1-1',
              type: 'camera-positioning',
              description:
                'Camera must be repositioned closer to the door, placed directly opposite',
              resolved: false,
            },
            {
              id: 'clar-j1-2',
              type: 'threshold-required',
              description:
                'Define the threshold duration (X minutes) for detecting door left open',
              resolved: false,
            },
          ],
          requirements: [],
        },
      ],
    },
    {
      id: 'loc-k',
      name: 'NC Handrails',
      code: 'K',
      description: 'Handrail area on stairs',
      status: 'configured',
      onboardingProgress: 85,
      tasks: [
        {
          id: 'task-k1',
          name: 'Handrail Holding Detection',
          description:
            'Detect if person is holding handrails while moving on stairs',
          status: 'feasible',
          feasible: true,
          clarifications: [],
          requirements: ['Person must be moving towards the camera'],
          notes: 'Detection works when person is moving towards the camera.',
        },
      ],
    },
  ],
}

export const sampleThreads: Thread[] = [
  {
    id: 'thread-001',
    accountId: 'acc-001',
    subject: 'Dry Quat Detection - Reference Images Needed',
    status: 'pending-response',
    priority: 'high',
    createdAt: '2025-12-15T10:00:00Z',
    lastActivity: '2025-12-16T14:30:00Z',
    messages: [
      {
        id: 'msg-001',
        sender: 'wobot',
        senderName: 'Sarah (Wobot Support)',
        content:
          'Hi Team,\n\nTo proceed with the Dry Quat detection task for the BootWash Corridor, we require the following:\n\n1. Reference images showing how Dry Quat is typically applied\n2. Expected area coverage requirements\n3. Time/frequency when Dry Quat should be visible\n\nPlease share these details so we can assess the detection feasibility.',
        timestamp: '2025-12-15T10:00:00Z',
        locationId: 'loc-a',
        taskId: 'task-a3',
        read: true,
      },
      {
        id: 'msg-002',
        sender: 'customer',
        senderName: 'John Smith',
        content:
          "Thanks for reaching out. I'll have the floor supervisor take some photos tomorrow morning when they apply the Dry Quat. Typically it's applied at the start of each shift (6 AM and 2 PM).",
        timestamp: '2025-12-15T11:30:00Z',
        read: true,
      },
      {
        id: 'msg-003',
        sender: 'wobot',
        senderName: 'Sarah (Wobot Support)',
        content:
          'Great, thank you! The shift timing information is helpful. Looking forward to receiving the images.',
        timestamp: '2025-12-15T11:45:00Z',
        read: true,
      },
    ],
  },
  {
    id: 'thread-002',
    accountId: 'acc-001',
    subject: 'Freezer Door Threshold Configuration',
    status: 'open',
    priority: 'medium',
    createdAt: '2025-12-16T09:00:00Z',
    lastActivity: '2025-12-16T16:00:00Z',
    messages: [
      {
        id: 'msg-004',
        sender: 'partner',
        senderName: 'Mike (Partner Tech)',
        content:
          'Hi all,\n\nRegarding the freezer door monitoring for locations E, F, G, and J - can we confirm the threshold duration for all doors? The customer mentioned 5 minutes for the main freezer but I want to verify this applies to all locations.',
        timestamp: '2025-12-16T09:00:00Z',
        read: true,
      },
      {
        id: 'msg-005',
        sender: 'customer',
        senderName: 'John Smith',
        content:
          'Good question. Here are the thresholds we need:\n\n- Receiving Garage Freezer (E): 5 minutes\n- Outside Freezer (F): 3 minutes (more critical)\n- Washing Station Door (G): 10 minutes\n- Packaging Exit (J): 15 minutes',
        timestamp: '2025-12-16T10:15:00Z',
        read: true,
      },
      {
        id: 'msg-006',
        sender: 'wobot',
        senderName: 'Sarah (Wobot Support)',
        content:
          "Thanks for the clarification! I've noted these thresholds. We can configure each location with these specific durations. I'll update the task requirements accordingly.",
        timestamp: '2025-12-16T16:00:00Z',
        read: false,
      },
    ],
  },
  {
    id: 'thread-003',
    accountId: 'acc-001',
    subject: 'Camera Repositioning for Cold Smoke Wet Room',
    status: 'open',
    priority: 'high',
    createdAt: '2025-12-17T08:00:00Z',
    lastActivity: '2025-12-17T08:00:00Z',
    messages: [
      {
        id: 'msg-007',
        sender: 'wobot',
        senderName: 'Technical Team',
        content:
          'Hi Team,\n\nFor the Cold Smoke Wet Room (Location H), our analysis indicates that the current camera position will not provide reliable egress door blockage detection.\n\nWe recommend:\n1. Moving the camera closer to the egress door\n2. Adjusting the angle to have a direct view\n\nCan we schedule a site visit to assess the best camera placement?',
        timestamp: '2025-12-17T08:00:00Z',
        locationId: 'loc-h',
        taskId: 'task-h1',
        read: false,
      },
    ],
  },
]

// Analytics Helper Functions
export function calculateOverallProgress(account: Account): number {
  const locations = account.locations
  if (locations.length === 0) return 0
  const total = locations.reduce((sum, loc) => sum + loc.onboardingProgress, 0)
  return Math.round(total / locations.length)
}

export function countTasksByStatus(account: Account): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    feasible: 0,
    'clarification-needed': 0,
    'in-progress': 0,
    completed: 0,
    blocked: 0,
  }

  account.locations.forEach((location) => {
    location.tasks.forEach((task) => {
      counts[task.status]++
    })
  })

  return counts
}

export function countCamerasByStatus(
  account: Account
): Record<CameraStatus, number> {
  const counts: Record<CameraStatus, number> = {
    pending: 0,
    installed: 0,
    configured: 0,
    testing: 0,
    live: 0,
    issue: 0,
  }

  account.locations.forEach((location) => {
    counts[location.status]++
  })

  return counts
}

export function countPendingClarifications(account: Account): number {
  let count = 0
  account.locations.forEach((location) => {
    location.tasks.forEach((task) => {
      count += task.clarifications.filter((c) => !c.resolved).length
    })
  })
  return count
}

export function getLocationsByPriority(account: Account): CameraLocation[] {
  return [...account.locations].sort((a, b) => {
    // Prioritize locations with issues, then lowest progress
    if (a.status === 'issue' && b.status !== 'issue') return -1
    if (b.status === 'issue' && a.status !== 'issue') return 1
    return a.onboardingProgress - b.onboardingProgress
  })
}
