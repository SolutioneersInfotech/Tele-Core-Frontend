export const SOLUTIONS = [
  {
    slug: 'real-estate',
    name: 'Real Estate',
    tagline: 'Qualify property inquiries and schedule site visits automatically.',
    description:
      'Engage inbound property leads within minutes, verify budget, preferred locality, and move-in timeline, and book site visits with automatic reminders.',
    outcomes: [
      'Instant callback for portal and website inquiries with explicit consent verification',
      'Capture budget range, BHK preference, and site-visit availability into structured fields',
      'Sync qualified leads and AI summaries directly to HubSpot, Zoho CRM, or Google Sheets',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Hello! This is Maya from Horizon Realty following up on your 3BHK inquiry in Whitefield. Is now a good time?' },
      { speaker: 'Caller', text: 'Yes, I am looking to visit this Saturday afternoon.' },
      { speaker: 'AI Agent', text: 'Great — what budget range are you targeting so I can prepare matching floor plans?' },
      { speaker: 'Caller', text: 'Around 1.2 to 1.5 crore, ready to move.' },
      { speaker: 'AI Agent', text: 'Perfect. I have logged a Saturday 3 PM site visit request and will send a confirmation.' },
    ],
    extracted: { Intent: 'Site Visit Booking', Budget: '1.2–1.5 Cr', Disposition: 'Qualified' },
  },
  {
    slug: 'education',
    name: 'Education & Admissions',
    tagline: 'Guide prospective students and parents from inquiry to counseling.',
    description:
      'Answer course and fee-structure questions in English, Hindi, or Hinglish, qualify applicant eligibility, and book counselor callbacks.',
    outcomes: [
      'Handle high-volume admission season inquiries without missed calls',
      'Route complex financial aid or scholarship questions to human counselors via transfer rules',
      'Track applicant status, preferred program, and callback schedules in Leads & Follow-ups',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Namaste! Calling from Apex Institute regarding your MBA admissions inquiry. Would you like to hear batch dates or speak with a counselor?' },
      { speaker: 'Caller', text: 'Can you share the upcoming weekend batch start date and book a counselor call?' },
      { speaker: 'AI Agent', text: 'The next cohort begins on the 15th. Shall I schedule a counselor callback tomorrow at 11 AM?' },
      { speaker: 'Caller', text: 'Yes, 11 AM works well.' },
    ],
    extracted: { Program: 'Weekend MBA', Callback: 'Tomorrow 11:00 AM', Disposition: 'Callback Requested' },
  },
  {
    slug: 'customer-support',
    name: 'Customer Support',
    tagline: 'Resolve routine inbound questions and escalate smoothly to humans.',
    description:
      'Combine IVR menus, business-hours routing, and AI voice agents grounded in your uploaded knowledge base, with automatic handoff to supervisors when needed.',
    outcomes: [
      'Inbound DTMF and speech IVR routing by department, language, or business hours',
      'Immediate human transfer when callers ask for an agent or repeat unresolved issues',
      'Automatic callback logging or voicemail fallback when support desks are busy',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Welcome to CloudDesk Support. Press 1 for billing or tell me how I can help today.' },
      { speaker: 'Caller', text: 'My invoice shows the wrong GST number and I need to speak to a billing specialist.' },
      { speaker: 'AI Agent', text: 'I understand you need a GST correction. Let me transfer you to our billing desk right away.' },
    ],
    extracted: { Topic: 'GST Invoice Correction', Escalation: 'Human Transfer Triggered', Disposition: 'Transferred' },
  },
  {
    slug: 'appointment-scheduling',
    name: 'Appointment Scheduling',
    tagline: 'Reduce no-shows with polite reminders and instant rescheduling.',
    description:
      'Confirm upcoming clinic visits, consultations, or service slots over phone calls, capture reschedules, and update your team automatically.',
    outcomes: [
      'Outbound reminder campaigns with timezone-aware calling windows',
      'Respect opt-out requests immediately and permanently suppress future dials',
      'Trigger post-call workflow automations to confirm or reschedule appointments',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Hello! Calling from CareFirst Clinic to confirm your dental appointment tomorrow at 10:30 AM.' },
      { speaker: 'Caller', text: 'Actually, can we move it to Friday morning instead?' },
      { speaker: 'AI Agent', text: 'Certainly. I have noted your preference for Friday morning and our reception desk will confirm your slot.' },
    ],
    extracted: { Action: 'Reschedule', PreferredSlot: 'Friday Morning', Disposition: 'Callback Requested' },
  },
  {
    slug: 'sales-qualification',
    name: 'Sales Qualification',
    tagline: 'Qualify outbound and inbound prospects before handing off to closers.',
    description:
      'Run structured discovery calls that capture need, authority, timeline, and objections, producing clean transcripts and CRM-ready lead records.',
    outcomes: [
      'Versioned AI agents with customizable extraction schemas per sales motion',
      'Separate inbound and outbound analytics with answer rate and qualification metrics',
      'Automated post-call CRM lead updates and Slack/webhook notifications',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Hi, calling from MetricFlow about your trial signup. Are you evaluating tools for a team or individual use?' },
      { speaker: 'Caller', text: 'For a 25-person sales team, looking to roll out next month.' },
      { speaker: 'AI Agent', text: 'That is a great fit. Would you like me to schedule a 20-minute technical demo with our account executive?' },
      { speaker: 'Caller', text: 'Yes, send me a slot for Thursday.' },
    ],
    extracted: { TeamSize: '25 seats', Timeline: 'Next month', Disposition: 'Qualified' },
  },
  {
    slug: 'recruitment',
    name: 'Recruitment & Screening',
    tagline: 'Screen candidates consistently and coordinate interview slots.',
    description:
      'Verify candidate availability, notice period, location preferences, and role fit through structured, polite voice conversations.',
    outcomes: [
      'Consistent first-round screening across high-volume hiring drives',
      'Ordered, searchable transcripts and structured extraction for every candidate call',
      'Integrate cleanly with existing ATS or HR systems via REST API and webhooks',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Hello! Calling regarding your application for the Backend Engineer role. Are you currently open to a 2-minute screening?' },
      { speaker: 'Caller', text: 'Sure, go ahead.' },
      { speaker: 'AI Agent', text: 'What is your current notice period and preferred work location?' },
      { speaker: 'Caller', text: '30 days notice, open to Bengaluru or remote.' },
    ],
    extracted: { NoticePeriod: '30 days', Location: 'Bengaluru / Remote', Disposition: 'Qualified' },
  },
  {
    slug: 'ecommerce',
    name: 'E-Commerce',
    tagline: 'Confirm COD orders, follow up on deliveries, and reduce RTO.',
    description:
      'Automate cash-on-delivery confirmation calls, address verification, and post-delivery feedback in regional languages.',
    outcomes: [
      'Multilingual en-IN, Hindi, and Hinglish conversations powered by Google Cloud or Sarvam AI',
      'Trigger order confirmation webhooks and CRM updates immediately after calls complete',
      'Track per-campaign completion rates, failure reasons, and estimated vs. actual carrier costs',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Namaste! Calling from CraftCart to confirm your Cash-on-Delivery order #4821 for ₹1,499. Would you like us to dispatch it today?' },
      { speaker: 'Caller', text: 'Yes, please deliver it to my office address.' },
      { speaker: 'AI Agent', text: 'Confirmed! Your order is marked ready for dispatch. Thank you for shopping with us.' },
    ],
    extracted: { OrderID: '#4821', CODStatus: 'Confirmed', Disposition: 'Interested' },
  },
  {
    slug: 'service-businesses',
    name: 'Service Businesses',
    tagline: 'Automate booking confirmations, technician arrival alerts, and follow-ups.',
    description:
      'Keep local service operations responsive with after-hours inbound AI reception, appointment confirmations, and post-service satisfaction check-ins.',
    outcomes: [
      '24/7 inbound call handling with business-hours and after-hours callback capture',
      'Simple guided workflow from agent setup to permitted outbound follow-ups',
      'Strict tenant isolation, role-based team access, and clear usage budgets',
    ],
    sampleCall: [
      { speaker: 'AI Agent', text: 'Hello! Calling from SwiftFix Home Services to check if your AC servicing yesterday resolved the cooling issue.' },
      { speaker: 'Caller', text: 'Yes, it is working great now, thank you.' },
      { speaker: 'AI Agent', text: 'Glad to hear that! Let us know anytime you need maintenance support.' },
    ],
    extracted: { Sentiment: 'Positive', IssueResolved: 'Yes', Disposition: 'Interested' },
  },
];

export const SOLUTION_BY_SLUG = Object.fromEntries(SOLUTIONS.map((s) => [s.slug, s]));
