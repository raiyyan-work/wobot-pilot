// Predefined Use Cases - Controlled list to prevent chaos
// As mentioned by manager: "we need to make it difficult for them to add custom use cases"

export interface UseCase {
  id: string
  name: string
  category: string
  description: string
  requiredROI: 'polygon' | 'line-crossing' | 'zone' | 'none'
  defaultThreshold?: number
  thresholdUnit?: string
  supportsStaffExclusion: boolean
  requiredInputs: Array<{
    id: string
    label: string
    type: 'number' | 'text' | 'select' | 'time-range' | 'boolean'
    options?: Array<string>
    required: boolean
    placeholder?: string
  }>
  aiQuestions: Array<string> // Questions AI can help answer
}

export const USE_CASE_CATEGORIES = [
  'PPE Compliance',
  'Hygiene & Sanitation',
  'Safety & Security',
  'Equipment Monitoring',
  'Zone Compliance',
  'Door Monitoring',
] as const

export const PREDEFINED_USE_CASES: Array<UseCase> = [
  // PPE Compliance
  {
    id: 'uc-hairnet',
    name: 'Hairnet Detection',
    category: 'PPE Compliance',
    description: 'Detect if workers are wearing hairnets in designated areas',
    requiredROI: 'zone',
    supportsStaffExclusion: true,
    requiredInputs: [
      {
        id: 'hairnet-colors',
        label: 'Hairnet Colors Used',
        type: 'text',
        required: true,
        placeholder: 'e.g., White, Blue, Green',
      },
    ],
    aiQuestions: [
      'What colors of hairnets are used onsite?',
      'Are there specific areas where hairnets are mandatory?',
    ],
  },
  {
    id: 'uc-facemask',
    name: 'Facemask Detection',
    category: 'PPE Compliance',
    description: 'Detect facemask compliance during specific hours',
    requiredROI: 'zone',
    supportsStaffExclusion: true,
    requiredInputs: [
      {
        id: 'mandatory-hours',
        label: 'Mandatory Hours',
        type: 'time-range',
        required: true,
        placeholder: 'e.g., 08:00 - 18:00',
      },
    ],
    aiQuestions: [
      'During which hours are facemasks mandatory?',
      'Are there specific zones where facemasks are required?',
    ],
  },
  {
    id: 'uc-gloves',
    name: 'Glove Compliance',
    category: 'PPE Compliance',
    description: 'Detect if workers are wearing gloves',
    requiredROI: 'zone',
    supportsStaffExclusion: true,
    requiredInputs: [
      {
        id: 'glove-colors',
        label: 'Glove Colors',
        type: 'text',
        required: false,
        placeholder: 'e.g., Blue, White',
      },
    ],
    aiQuestions: [
      'What triggers a glove change requirement?',
      'Is glove change required after touching specific areas?',
    ],
  },
  {
    id: 'uc-ppe-general',
    name: 'General PPE Compliance',
    category: 'PPE Compliance',
    description: 'Monitor multiple PPE items (vest, helmet, goggles, etc.)',
    requiredROI: 'zone',
    supportsStaffExclusion: true,
    requiredInputs: [
      {
        id: 'ppe-items',
        label: 'PPE Items to Monitor',
        type: 'text',
        required: true,
        placeholder: 'e.g., Vest, Helmet, Goggles',
      },
    ],
    aiQuestions: ['What PPE items are required in this area?'],
  },

  // Hygiene & Sanitation
  {
    id: 'uc-bootscrubber',
    name: 'Bootscrubber Compliance',
    category: 'Hygiene & Sanitation',
    description: 'Detect if workers use the boot scrubber or bypass it',
    requiredROI: 'line-crossing',
    supportsStaffExclusion: false,
    defaultThreshold: 10,
    thresholdUnit: 'seconds',
    requiredInputs: [
      {
        id: 'min-duration',
        label: 'Minimum Duration at Scrubber',
        type: 'number',
        required: true,
        placeholder: 'e.g., 10 seconds',
      },
      {
        id: 'bypass-routes',
        label: 'Known Bypass Routes',
        type: 'text',
        required: false,
        placeholder: 'Describe any known bypass routes',
      },
    ],
    aiQuestions: [
      'What is the expected pathway for boot scrubbing?',
      'Are there known bypass routes workers may use?',
      'What is the minimum time someone should spend at the scrubber?',
    ],
  },
  {
    id: 'uc-handwash',
    name: 'Handwash Compliance',
    category: 'Hygiene & Sanitation',
    description: 'Detect if workers wash hands properly',
    requiredROI: 'zone',
    defaultThreshold: 20,
    thresholdUnit: 'seconds',
    supportsStaffExclusion: false,
    requiredInputs: [
      {
        id: 'min-wash-time',
        label: 'Minimum Wash Time',
        type: 'number',
        required: true,
        placeholder: 'e.g., 20 seconds',
      },
    ],
    aiQuestions: ['What is the minimum handwash duration required?'],
  },
  {
    id: 'uc-dry-quat',
    name: 'Dry Quat Detection',
    category: 'Hygiene & Sanitation',
    description: 'Detect if sanitation powder is visible on floor',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    requiredInputs: [
      {
        id: 'min-coverage',
        label: 'Minimum Coverage %',
        type: 'number',
        required: true,
        placeholder: 'e.g., 80%',
      },
      {
        id: 'check-frequency',
        label: 'Check Frequency',
        type: 'text',
        required: true,
        placeholder: 'e.g., Every 2 hours',
      },
    ],
    aiQuestions: [
      'What does Dry Quat look like when applied?',
      'What minimum coverage is required?',
      'At what frequency should it be present?',
    ],
  },

  // Safety & Security
  {
    id: 'uc-handrail',
    name: 'Handrail Holding Detection',
    category: 'Safety & Security',
    description: 'Detect if people hold handrails while using stairs',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    requiredInputs: [],
    aiQuestions: ['Which staircase needs monitoring?'],
  },
  {
    id: 'uc-aisle-blockage',
    name: 'Aisle/Pathway Blockage',
    category: 'Safety & Security',
    description: 'Detect if aisles or pathways are blocked',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    defaultThreshold: 5,
    thresholdUnit: 'minutes',
    requiredInputs: [
      {
        id: 'blockage-duration',
        label: 'Alert After Duration',
        type: 'number',
        required: true,
        placeholder: 'e.g., 5 minutes',
      },
    ],
    aiQuestions: [
      'What objects typically cause blockage?',
      'How long can an item remain before it becomes a violation?',
    ],
  },
  {
    id: 'uc-egress-blockage',
    name: 'Egress Door Blockage',
    category: 'Safety & Security',
    description: 'Detect if emergency exit doors are obstructed',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    requiredInputs: [],
    aiQuestions: [
      'Which egress doors need monitoring?',
      'Is a closer camera angle available?',
    ],
  },

  // Equipment Monitoring
  {
    id: 'uc-forklift-zone',
    name: 'Forklift Zone Compliance',
    category: 'Equipment Monitoring',
    description: 'Monitor forklift movement between restricted zones',
    requiredROI: 'line-crossing',
    supportsStaffExclusion: false,
    requiredInputs: [
      {
        id: 'equipment-types',
        label: 'Equipment to Monitor',
        type: 'text',
        required: true,
        placeholder: 'e.g., Forklift, Pallet Jack',
      },
      {
        id: 'exclude-trolleys',
        label: 'Exclude Trolleys?',
        type: 'boolean',
        required: true,
      },
    ],
    aiQuestions: [
      'Should trolleys be excluded from monitoring?',
      'What equipment should trigger a violation?',
      'Can you provide images of the equipment types?',
    ],
  },
  {
    id: 'uc-trolley-wash',
    name: 'Trolley Wash PPE',
    category: 'Equipment Monitoring',
    description: 'Monitor PPE compliance while cleaning trolleys',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    requiredInputs: [
      {
        id: 'required-ppe',
        label: 'Required PPE',
        type: 'text',
        required: true,
        placeholder: 'e.g., Gloves, Apron, Face Shield',
      },
    ],
    aiQuestions: [
      'What PPE is required for trolley cleaning?',
      'Can the camera be repositioned to face the wash area?',
    ],
  },

  // Zone Compliance
  {
    id: 'uc-zone-transition',
    name: 'Zone Transition Tracking',
    category: 'Zone Compliance',
    description: 'Track movement from one zone to another (e.g., Raw to FG)',
    requiredROI: 'line-crossing',
    supportsStaffExclusion: false,
    requiredInputs: [
      {
        id: 'zone-from',
        label: 'From Zone',
        type: 'text',
        required: true,
        placeholder: 'e.g., Raw (Blue)',
      },
      {
        id: 'zone-to',
        label: 'To Zone',
        type: 'text',
        required: true,
        placeholder: 'e.g., FG (Red)',
      },
    ],
    aiQuestions: [
      'What zones need to be tracked?',
      'What color coding is used for zones?',
    ],
  },

  // Door Monitoring
  {
    id: 'uc-door-open',
    name: 'Door Open Duration',
    category: 'Door Monitoring',
    description: 'Detect if a door is left open for too long',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    defaultThreshold: 5,
    thresholdUnit: 'minutes',
    requiredInputs: [
      {
        id: 'max-open-duration',
        label: 'Max Open Duration (minutes)',
        type: 'number',
        required: true,
        placeholder: 'e.g., 5',
      },
      {
        id: 'door-type',
        label: 'Door Type',
        type: 'select',
        options: ['Freezer Door', 'Garage Door', 'Emergency Exit', 'Regular Door'],
        required: true,
      },
    ],
    aiQuestions: [
      'What is the threshold duration for this door?',
      'Can a Wobot sticker be applied for better detection?',
      'Can the camera zoom in or be positioned closer?',
    ],
  },
  {
    id: 'uc-freezer-door',
    name: 'Freezer Door Monitoring',
    category: 'Door Monitoring',
    description: 'Monitor freezer door open duration with Wobot sticker method',
    requiredROI: 'zone',
    supportsStaffExclusion: false,
    defaultThreshold: 5,
    thresholdUnit: 'minutes',
    requiredInputs: [
      {
        id: 'max-open-duration',
        label: 'Max Open Duration (minutes)',
        type: 'number',
        required: true,
        placeholder: 'e.g., 5',
      },
      {
        id: 'sticker-applied',
        label: 'Wobot Sticker Applied?',
        type: 'boolean',
        required: true,
      },
    ],
    aiQuestions: [
      'Can a Wobot sticker be applied to the door?',
      'What is the critical open duration threshold?',
    ],
  },
]

export function getUseCaseById(id: string): UseCase | undefined {
  return PREDEFINED_USE_CASES.find((uc) => uc.id === id)
}

export function getUseCasesByCategory(category: string): Array<UseCase> {
  return PREDEFINED_USE_CASES.filter((uc) => uc.category === category)
}
