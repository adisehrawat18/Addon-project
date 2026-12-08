export function createDefaultSections(eventName = 'Your Event') {
  return [
    {
      id: 'sec-about',
      type: 'about',
      title: 'About the Event',
      subtitle: 'What makes this gathering unmissable',
      enabled: true,
      data: {
        body: `Join builders, creators, and curious minds at ${eventName} for hands-on sessions, live showcases, and meaningful connections.`,
        highlights: [
          'Curated live talks & interactive labs',
          'Free community passes with QR check-in',
          'Networking lounge & showcase floor',
        ],
        showGallery: true,
        showVideo: true,
      },
    },
    {
      id: 'sec-schedule',
      type: 'schedule',
      title: 'Event Schedule',
      subtitle: 'Hour-by-hour run of show',
      enabled: true,
      data: {
        items: [
          {
            id: 'sch-1',
            time: '09:30 AM',
            title: 'Doors Open & Badge Check-In',
            track: 'Main Atrium',
            speaker: 'Host Team',
            description: 'Scan your QR pass, grab coffee, and connect with attendees.',
          },
          {
            id: 'sch-2',
            time: '10:30 AM',
            title: 'Opening Keynote',
            track: 'Main Stage',
            speaker: 'Keynote Speaker',
            description: 'Setting the vision and agenda for the day.',
          },
        ],
      },
    },
    {
      id: 'sec-speakers',
      type: 'speakers',
      title: 'Speakers & Guests',
      subtitle: 'Voices leading the conversations',
      enabled: true,
      data: {
        items: [
          {
            id: 'spk-1',
            name: 'Aarav Mehta',
            role: 'Principal Architect',
            company: 'Kinetix Labs',
            topic: 'Designing Systems That Scale',
            bio: 'Builds distributed developer tools and open-source infrastructure.',
            avatarUrl: '',
          },
        ],
      },
    },
    {
      id: 'sec-sponsors',
      type: 'sponsors',
      title: 'Sponsors & Partners',
      subtitle: 'Organizations powering this edition',
      enabled: true,
      data: {
        items: [
          {
            id: 'spn-1',
            name: 'Addon Collective',
            tier: 'Title Partner',
            logoUrl: '',
            website: 'https://example.com',
          },
        ],
      },
    },
    {
      id: 'sec-venue',
      type: 'venue',
      title: 'Venue Details',
      subtitle: 'Getting there & accessibility',
      enabled: true,
      data: {
        notes: 'Doors open 30 minutes before the first session. Please bring a valid photo ID alongside your QR pass.',
        landmarks: 'Near Central Metro Station (5 min walk)',
        accessibilityInfo: 'Step-free access, elevators, and quiet seating available.',
      },
    },
    {
      id: 'sec-faqs',
      type: 'faqs',
      title: 'Frequently Asked Questions',
      subtitle: 'Everything attendees ask before arriving',
      enabled: true,
      data: {
        items: [
          {
            id: 'faq-1',
            question: 'Is registration completely free?',
            answer: 'Yes! All ticket categories are 100% free once registered.',
          },
          {
            id: 'faq-2',
            question: 'Do I need to print my ticket?',
            answer: 'No printing needed—show your digital QR pass from the confirmation page or email at entry.',
          },
        ],
      },
    },
    {
      id: 'sec-contact',
      type: 'contact',
      title: 'Contact Information',
      subtitle: 'Need help or group info?',
      enabled: true,
      data: {
        note: 'Reach out to our organizing desk for speaker inquiries, accessibility requests, or partnership questions.',
        supportHours: 'Mon – Sat · 10:00 AM – 6:00 PM IST',
      },
    },
  ];
}

export function createDefaultFormFields() {
  return [
    {
      id: 'fld-full-name',
      label: 'Full Name',
      name: 'full_name',
      type: 'short_text',
      required: true,
      placeholder: 'Enter your full name',
      helperText: 'Displayed on your official attendee pass.',
      options: [],
      validation: { minLength: 2, maxLength: 100, min: null, max: null },
    },
    {
      id: 'fld-email',
      label: 'Email Address',
      name: 'email',
      type: 'email',
      required: true,
      placeholder: 'you@example.com',
      helperText: 'We send your free pass & QR code here.',
      options: [],
      validation: { minLength: null, maxLength: 160, min: null, max: null },
    },
    {
      id: 'fld-phone',
      label: 'Phone Number',
      name: 'phone',
      type: 'phone',
      required: true,
      placeholder: '+91 98765 43210',
      helperText: 'Used only for urgent event updates.',
      options: [],
      validation: { minLength: 7, maxLength: 20, min: null, max: null },
    },
  ];
}

export function createDefaultTicketCategories() {
  return [
    {
      name: 'General Admission',
      description: 'Full access to all main stage talks, expo floor, and networking.',
      badge: 'STANDARD FREE',
      quantity: 120,
      registeredCount: 0,
      perks: ['Main stage entry', 'Digital QR pass', 'Event resource kit'],
    },
    {
      name: 'Student Pass',
      description: 'Dedicated free seats for university students and learners.',
      badge: 'STUDENT',
      quantity: 60,
      registeredCount: 0,
      perks: ['All-session access', 'Campus mentorship corner'],
    },
    {
      name: 'VIP & Speaker Guest',
      description: 'Priority front-row seating and speaker lounge entry.',
      badge: 'PRIORITY',
      quantity: 20,
      registeredCount: 0,
      perks: ['Front-row seating', 'Speaker mixer invite', 'Fast-track check-in'],
    },
  ];
}
