import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Organization } from '../models/Organization.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { generateTicketQrDataUrl } from '../services/qrService.js';
import { sendRegistrationConfirmationEmail } from '../services/emailService.js';

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

export async function ensureAdminSeeded() {
  const existingAdmin = await Admin.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 10);
    await Admin.create({
      name: env.adminName,
      email: env.adminEmail,
      passwordHash,
      role: 'superadmin',
    });
  }
}

export async function seedDemoData({ quiet = false } = {}) {
  await ensureAdminSeeded();

  const existingOrgs = await Organization.countDocuments();
  if (existingOrgs > 0) {
    return;
  }

  const demoPassHash = await bcrypt.hash('Demo@2026!', 10);
  const org1 = await Organization.create({
    name: 'Addon Design Guild',
    email: 'demo@addonshareware.com',
    phone: '+91 98110 44210',
    passwordHash: demoPassHash,
    logoUrl: '',
    description:
      'Independent product engineering & interface collective crafting annual design-engineering summits, buildathons, and craft workshops.',
  });

  const org2 = await Organization.create({
    name: 'Kinetix Open Collective',
    email: 'events@kinetix.org',
    phone: '+91 98220 77412',
    passwordHash: demoPassHash,
    logoUrl: '',
    description: 'Open-source systems community hosting city-wide developer unconferences.',
  });

  const event1 = await Event.create({
    organizationId: org1._id,
    name: 'CraftConf 2027 — Architecture & Motion',
    slug: 'craftconf-2027',
    description:
      'A full-day studio conference uniting frontend architects, systems engineers, and product designers to dissect resilient APIs, Swiss grid typography, and live interactive systems.',
    category: 'Conference',
    date: daysFromNow(28),
    endDate: daysFromNow(28),
    startTime: '09:30',
    endTime: '18:30',
    mode: 'hybrid',
    venue: {
      name: 'India Habitat Centre — Stein Auditorium',
      address: 'Lodhi Road, Institutional Area',
      city: 'New Delhi',
      mapUrl: 'https://maps.google.com/?q=India+Habitat+Centre+New+Delhi',
      directions: 'Gate 2 entry · 6 mins from Jor Bagh Metro',
      onlinePlatform: 'StagePress Live Stream',
      onlineLink: 'https://meet.example.com/craftconf-2027',
    },
    organizerDetails: {
      displayName: 'Addon Design Guild',
      tagline: 'Systems, Interfaces & Open Engineering',
      bio: 'We bring practitioners together without fluff—every talk ships code, blueprints, or real architecture tradeoffs.',
    },
    contactInfo: {
      email: 'desk@addonshareware.com',
      phone: '+91 98110 44210',
      website: 'https://addonshareware.com',
    },
    media: {
      bannerUrl: '',
      logoUrl: '',
      galleryUrls: [],
      promoVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
    landingPage: {
      template: 'swiss-grid',
      theme: {
        primaryColor: '#FF3B1D',
        accentColor: '#D4F534',
        backgroundColor: '#F4F1EA',
        surfaceColor: '#FAF8F3',
        textColor: '#111111',
        fontPairing: 'editorial-sans',
        heroLayout: 'split',
      },
      hero: {
        eyebrow: 'EDITION 04 // NEW DELHI + LIVESTREAM',
        heading: 'CraftConf 2027: Architecture & Kinetic Systems',
        subheading:
          'Eight deep-dive sessions on full-stack product architecture, editorial UI systems, and production MongoDB modeling.',
        ctaText: 'Claim Free Pass',
        highlights: [
          { label: 'Format', value: 'Hybrid · Live' },
          { label: 'Tracks', value: '2 Stages' },
          { label: 'Admission', value: 'Free Pass' },
        ],
      },
      sections: [
        {
          id: 'sec-about',
          type: 'about',
          title: 'About the Conference',
          subtitle: 'Why builders show up every year',
          enabled: true,
          data: {
            body: 'CraftConf strips away hype keynotes in favor of live architecture critiques, hands-on code walkthroughs, and intimate hallway roundtables with engineers shipping real products.',
            highlights: [
              'Live architecture teardowns & Q&A',
              'Complimentary coffee, zine print issue & lunch',
              'Instant QR check-in pass upon registration',
            ],
            showGallery: true,
            showVideo: false,
          },
        },
        {
          id: 'sec-schedule',
          type: 'schedule',
          title: 'Run of Show',
          subtitle: 'Full single-day agenda',
          enabled: true,
          data: {
            items: [
              {
                id: 'sch-1',
                time: '09:30 AM',
                title: 'Doors Open & QR Pass Scan',
                track: 'Foyer',
                speaker: 'Addon Desk',
                description: 'Pick up your printed issue zine and espresso before the opening keynote.',
              },
              {
                id: 'sch-2',
                time: '10:30 AM',
                title: 'Beyond Generic SaaS: Swiss Print Grids on the Web',
                track: 'Main Stage',
                speaker: 'Ananya Verma',
                description: 'Building high-contrast accessible design tokens with CSS Grid and Subgrid.',
              },
              {
                id: 'sch-3',
                time: '02:00 PM',
                title: 'Atomic Seat Locks & Multi-Tenant APIs in MongoDB',
                track: 'Systems Room',
                speaker: 'Rohan Kulkarni',
                description: 'Preventing race conditions in free ticketing without complex distributed locks.',
              },
            ],
          },
        },
        {
          id: 'sec-speakers',
          type: 'speakers',
          title: 'Featured Speakers',
          subtitle: 'Engineers and designers on stage',
          enabled: true,
          data: {
            items: [
              {
                id: 'spk-1',
                name: 'Ananya Verma',
                role: 'Staff Design Technologist',
                company: 'Atelier Grid',
                topic: 'Swiss Print Grids on the Modern Web',
                bio: 'Designs typography-led systems and accessible interactive web primitives.',
                avatarUrl: '',
              },
              {
                id: 'spk-2',
                name: 'Rohan Kulkarni',
                role: 'Principal Backend Engineer',
                company: 'ScaleMint',
                topic: 'Atomic Ticketing & Multi-Tenant Isolation',
                bio: 'Focuses on resilient Node.js APIs, Mongoose indexing, and zero-downtime schemas.',
                avatarUrl: '',
              },
            ],
          },
        },
        {
          id: 'sec-sponsors',
          type: 'sponsors',
          title: 'Community Backers',
          subtitle: 'Making CraftConf 100% free to attend',
          enabled: true,
          data: {
            items: [
              { id: 'spn-1', name: 'Addon Shareware', tier: 'Title Partner', logoUrl: '', website: 'https://addonshareware.com' },
              { id: 'spn-2', name: 'TypeFoundry IN', tier: 'Print Partner', logoUrl: '', website: 'https://example.com' },
            ],
          },
        },
        {
          id: 'sec-venue',
          type: 'venue',
          title: 'Venue & Access',
          subtitle: 'Stein Auditorium + Virtual Simulcast',
          enabled: true,
          data: {
            notes: 'Bring your QR pass on mobile. Virtual pass holders receive the stream link 24h before doors open.',
            landmarks: 'Opposite India Gate / Jor Bagh Metro Exit 2',
            accessibilityInfo: 'Wheelchair ramps, reserved front seating, and live captioning screen.',
          },
        },
        {
          id: 'sec-faqs',
          type: 'faqs',
          title: 'Frequently Asked Questions',
          subtitle: 'Quick answers before you claim your pass',
          enabled: true,
          data: {
            items: [
              {
                id: 'faq-1',
                question: 'Are both General and Student passes completely free?',
                answer: 'Yes! Thanks to our community backers, every pass tier is 100% free.',
              },
              {
                id: 'faq-2',
                question: 'Can I switch from in-person to livestream later?',
                answer: 'Yes, email desk@addonshareware.com with your STG Registration ID.',
              },
            ],
          },
        },
        {
          id: 'sec-contact',
          type: 'contact',
          title: 'Organizer Desk',
          subtitle: 'Talk to the Addon Design Guild team',
          enabled: true,
          data: {
            note: 'Write to us for student group passes, sponsorship booths, or speaker Q&A.',
            supportHours: 'Daily · 10:00 AM – 7:00 PM IST',
          },
        },
      ],
    },
    formFields: [
      {
        id: 'fld-full-name',
        label: 'Full Name',
        name: 'full_name',
        type: 'short_text',
        required: true,
        placeholder: 'e.g. Priya Sharma',
        helperText: 'Printed on your conference pass.',
        options: [],
        validation: { minLength: 2, maxLength: 100 },
      },
      {
        id: 'fld-email',
        label: 'Email Address',
        name: 'email',
        type: 'email',
        required: true,
        placeholder: 'you@domain.com',
        helperText: 'Pass confirmation & QR code are delivered here.',
        options: [],
        validation: {},
      },
      {
        id: 'fld-phone',
        label: 'Phone Number',
        name: 'phone',
        type: 'phone',
        required: true,
        placeholder: '+91 98765 43210',
        helperText: 'Only used for day-of entry alerts.',
        options: [],
        validation: {},
      },
      {
        id: 'fld-org',
        label: 'Company or University',
        name: 'organization',
        type: 'short_text',
        required: true,
        placeholder: 'Your workplace or campus',
        helperText: '',
        options: [],
        validation: { minLength: 2, maxLength: 120 },
      },
      {
        id: 'fld-track',
        label: 'Primary Track Interest',
        name: 'track_interest',
        type: 'radio',
        required: true,
        placeholder: '',
        helperText: 'Helps us size room seating.',
        options: ['Frontend & Design Systems', 'Backend & Databases', 'Both Tracks'],
        validation: {},
      },
      {
        id: 'fld-dietary',
        label: 'Workshop Kit Preferences',
        name: 'kit_prefs',
        type: 'checkbox',
        required: false,
        placeholder: '',
        helperText: 'Optional extras at check-in.',
        options: ['Printed Zine Issue', 'Vegetarian Lunch', 'Livestream Link Copy'],
        validation: {},
      },
    ],
    ticketCategories: [
      {
        name: 'General Admission',
        description: 'Full access to Stein Auditorium talks, lunch, and expo booths.',
        badge: 'FREE PASS',
        quantity: 120,
        registeredCount: 0,
        perks: ['All stages', 'Printed Craft Zine', 'QR Check-in'],
      },
      {
        name: 'Student Pass',
        description: 'Reserved seats for college students & fresh graduates.',
        badge: 'CAMPUS',
        quantity: 60,
        registeredCount: 0,
        perks: ['Main stage seating', 'Portfolio review corner'],
      },
      {
        name: 'VIP & Speaker Lounge',
        description: 'Priority seating + backstage speaker roundtable access.',
        badge: 'VIP FREE',
        quantity: 20,
        registeredCount: 0,
        perks: ['Row 1–3 seating', 'Speaker mixer'],
      },
    ],
    maxRegistrations: 200,
    totalRegistrations: 0,
    registrationStartDate: daysFromNow(-10),
    registrationEndDate: daysFromNow(27),
    status: 'published',
    publishedAt: daysFromNow(-7),
  });

  const event2 = await Event.create({
    organizationId: org1._id,
    name: 'Nocturne Buildathon 48H',
    slug: 'nocturne-buildathon',
    description:
      '48-hour midnight sprint for full-stack teams building creative developer tools, AI workflows, and real-time web instruments.',
    category: 'Hackathon',
    date: daysFromNow(45),
    endDate: daysFromNow(47),
    startTime: '18:00',
    endTime: '20:00',
    mode: 'offline',
    venue: {
      name: '91Springboard Foundry',
      address: 'Koramangala 4th Block',
      city: 'Bengaluru',
      mapUrl: 'https://maps.google.com',
      directions: '4th Floor Maker Loft',
    },
    organizerDetails: {
      displayName: 'Addon Design Guild',
      tagline: 'Ship something strange and useful',
      bio: 'Mentors on site till 3 AM with espresso & mechanical keyboard giveaways.',
    },
    contactInfo: {
      email: 'hack@addonshareware.com',
      phone: '+91 98110 44210',
    },
    landingPage: {
      template: 'obsidian-stage',
      theme: {
        primaryColor: '#D4F534',
        accentColor: '#FF3B1D',
        backgroundColor: '#121316',
        surfaceColor: '#1B1D22',
        textColor: '#F4F1EA',
        fontPairing: 'tech-mono',
        heroLayout: 'manifesto',
      },
      hero: {
        eyebrow: '48 HOURS // BENGALURU MAKER LOFT',
        heading: 'Nocturne Buildathon: Zero Slides, Pure Demos',
        subheading: 'Grab a table, pick an API challenge, and demo live on Sunday evening.',
        ctaText: 'Lock Hacker Seat',
        highlights: [
          { label: 'Duration', value: '48 Hours' },
          { label: 'Team Size', value: '1–4 Builders' },
          { label: 'Entry Fee', value: 'Free' },
        ],
      },
      sections: [
        {
          id: 'sec-about',
          type: 'about',
          title: 'The Manifesto',
          subtitle: 'Working prototypes beat pitch decks',
          enabled: true,
          data: {
            body: 'No 15-slide startup pitches. Every team gets 3 minutes on the main projector to run live code in front of practicing engineers.',
            highlights: ['24/7 high-speed fiber & power', 'Late-night ramen & cold brew bar', 'Open hardware & API sandboxes'],
            showGallery: false,
            showVideo: false,
          },
        },
        {
          id: 'sec-faqs',
          type: 'faqs',
          title: 'Hackathon Rules',
          subtitle: 'Quick facts before registering',
          enabled: true,
          data: {
            items: [
              { id: 'f-1', question: 'Can solo builders join?', answer: 'Yes! Register solo and match with teammates at the Friday mixer.' },
            ],
          },
        },
      ],
    },
    formFields: [
      { id: 'fld-full-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true, placeholder: 'Your name', options: [], validation: {} },
      { id: 'fld-email', label: 'Email Address', name: 'email', type: 'email', required: true, placeholder: 'hacker@domain.com', options: [], validation: {} },
      { id: 'fld-phone', label: 'Phone Number', name: 'phone', type: 'phone', required: true, placeholder: '+91 90000 00000', options: [], validation: {} },
      { id: 'fld-role', label: 'Primary Stack Role', name: 'role', type: 'dropdown', required: true, placeholder: '', options: ['Full-Stack MERN', 'Frontend / UI', 'Backend / Infra', 'AI / Data'], validation: {} },
      { id: 'fld-portfolio', label: 'Resume or Project Brief (Optional)', name: 'brief_file', type: 'file', required: false, placeholder: '', helperText: 'PDF or image up to 5 MB', options: [], validation: {} },
    ],
    ticketCategories: [
      { name: 'Solo Hacker', description: 'Individual seat with mixer team matching.', badge: 'SOLO', quantity: 50, registeredCount: 0, perks: ['Desk spot', 'Meals & coffee'] },
      { name: 'Team Lead Pass', description: 'Reserve priority cluster table for your squad.', badge: 'TEAM', quantity: 40, registeredCount: 0, perks: ['4-seat pod', 'Dedicated power strip'] },
    ],
    maxRegistrations: 90,
    totalRegistrations: 0,
    registrationStartDate: daysFromNow(-5),
    registrationEndDate: daysFromNow(44),
    status: 'published',
    publishedAt: daysFromNow(-4),
  });

  // Past event for org1 so Upcoming & Past sections both showcase cleanly on Dashboard
  await Event.create({
    organizationId: org1._id,
    name: 'Typography & Grid Lab (Winter Edition)',
    slug: 'typography-grid-lab-winter',
    description: 'Intimate hands-on workshop exploring editorial Swiss layouts, variable fonts, and CSS container queries.',
    category: 'Workshop',
    date: daysFromNow(-14),
    endDate: daysFromNow(-14),
    startTime: '14:00',
    endTime: '17:30',
    mode: 'online',
    venue: { onlinePlatform: 'Zoom Studio', onlineLink: 'https://example.com/archive' },
    organizerDetails: { displayName: 'Addon Design Guild' },
    contactInfo: { email: 'desk@addonshareware.com', phone: '+91 98110 44210' },
    landingPage: {
      template: 'atelier-serif',
      theme: {
        primaryColor: '#1B4BFF',
        accentColor: '#D4F534',
        backgroundColor: '#F7F3EB',
        surfaceColor: '#FFFFFF',
        textColor: '#171717',
        fontPairing: 'atelier-serif',
        heroLayout: 'poster',
      },
      hero: {
        eyebrow: 'ARCHIVE EDITION // ONLINE WORKSHOP',
        heading: 'Typography & Grid Lab',
        subheading: 'A practical deep-dive into expressive editorial layouts on the web.',
        ctaText: 'Registration Closed',
        highlights: [{ label: 'Attendees', value: '48 Joined' }],
      },
      sections: [],
    },
    formFields: [
      { id: 'fld-full-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true, options: [], validation: {} },
      { id: 'fld-email', label: 'Email Address', name: 'email', type: 'email', required: true, options: [], validation: {} },
    ],
    ticketCategories: [{ name: 'Workshop Seat', badge: 'FREE', quantity: 50, registeredCount: 0, perks: [] }],
    maxRegistrations: 50,
    totalRegistrations: 0,
    registrationStartDate: daysFromNow(-40),
    registrationEndDate: daysFromNow(-15),
    status: 'closed',
    publishedAt: daysFromNow(-38),
  });

  // Org 2 event so Admin Panel & Multi-Tenant Isolation immediately demonstrate rich variety
  await Event.create({
    organizationId: org2._id,
    name: 'OpenInfra Campus Unconference',
    slug: 'openinfra-campus-unconference',
    description: 'Student-led open source infrastructure day covering Linux containers, observability, and cloud-native tooling.',
    category: 'Summit',
    date: daysFromNow(18),
    endDate: daysFromNow(18),
    startTime: '10:00',
    endTime: '16:30',
    mode: 'offline',
    venue: { name: 'IIIT Auditorium', address: 'Okhla Phase III', city: 'New Delhi' },
    organizerDetails: { displayName: 'Kinetix Open Collective' },
    contactInfo: { email: 'events@kinetix.org', phone: '+91 98220 77412' },
    landingPage: {
      template: 'atelier-serif',
      theme: {
        primaryColor: '#1B4BFF',
        accentColor: '#FF3B1D',
        backgroundColor: '#F6F4EE',
        surfaceColor: '#FFFFFF',
        textColor: '#111111',
        fontPairing: 'atelier-serif',
        heroLayout: 'split',
      },
      hero: {
        eyebrow: 'OPEN SOURCE // NEW DELHI',
        heading: 'OpenInfra Campus Unconference',
        subheading: 'Community-voted lightning talks and live infrastructure debugging labs.',
        ctaText: 'Reserve Campus Pass',
        highlights: [{ label: 'Admission', value: 'Free' }],
      },
      sections: [],
    },
    formFields: [
      { id: 'fld-full-name', label: 'Full Name', name: 'full_name', type: 'short_text', required: true, options: [], validation: {} },
      { id: 'fld-email', label: 'Email Address', name: 'email', type: 'email', required: true, options: [], validation: {} },
      { id: 'fld-phone', label: 'Phone Number', name: 'phone', type: 'phone', required: true, options: [], validation: {} },
    ],
    ticketCategories: [{ name: 'Student Delegate', badge: 'FREE', quantity: 150, registeredCount: 0, perks: [] }],
    maxRegistrations: 150,
    totalRegistrations: 0,
    registrationStartDate: daysFromNow(-7),
    registrationEndDate: daysFromNow(17),
    status: 'published',
    publishedAt: daysFromNow(-6),
  });

  // Seed realistic sample registrations for CraftConf 2027 across the last 5 days
  const sampleAttendees = [
    { name: 'Siddharth Rao', email: 'siddharth.rao@example.com', phone: '+91 98101 23001', org: 'PixelCraft Studio', track: 'Frontend & Design Systems', catIndex: 0, daysAgo: 5, checkedIn: true },
    { name: 'Meera Nair', email: 'meera.nair@example.com', phone: '+91 98101 23002', org: 'IIT Delhi', track: 'Backend & Databases', catIndex: 1, daysAgo: 5, checkedIn: false },
    { name: 'Kabir Malhotra', email: 'kabir.m@example.com', phone: '+91 98101 23003', org: 'RazorStack', track: 'Both Tracks', catIndex: 2, daysAgo: 4, checkedIn: true },
    { name: 'Ishita Sen', email: 'ishita.sen@example.com', phone: '+91 98101 23004', org: 'NSUT', track: 'Frontend & Design Systems', catIndex: 1, daysAgo: 4, checkedIn: false },
    { name: 'Devansh Joshi', email: 'devansh.j@example.com', phone: '+91 98101 23005', org: 'Addon Labs', track: 'Both Tracks', catIndex: 0, daysAgo: 3, checkedIn: false },
    { name: 'Neha Kapoor', email: 'neha.k@example.com', phone: '+91 98101 23006', org: 'CloudVerse', track: 'Backend & Databases', catIndex: 0, daysAgo: 2, checkedIn: false },
    { name: 'Arjun Verma', email: 'arjun.v@example.com', phone: '+91 98101 23007', org: 'DTU', track: 'Frontend & Design Systems', catIndex: 1, daysAgo: 1, checkedIn: false },
    { name: 'Tanya Deshmukh', email: 'tanya.d@example.com', phone: '+91 98101 23008', org: 'Gridline UI', track: 'Both Tracks', catIndex: 2, daysAgo: 0, checkedIn: false },
  ];

  for (let i = 0; i < sampleAttendees.length; i++) {
    const att = sampleAttendees[i];
    const cat = event1.ticketCategories[att.catIndex];
    const regId = `STG-2026-DEMO0${i + 1}`;
    const createdAt = daysFromNow(-att.daysAgo);
    const qrPayload = JSON.stringify({
      registrationId: regId,
      eventSlug: event1.slug,
      eventId: event1._id.toString(),
      ticket: cat.name,
      attendee: att.name,
    });
    const qrDataUrl = await generateTicketQrDataUrl(qrPayload);

    const reg = await Registration.create({
      registrationId: regId,
      eventId: event1._id,
      organizationId: org1._id,
      ticketCategoryId: cat._id,
      ticketCategoryName: cat.name,
      participantName: att.name,
      participantEmail: att.email,
      participantPhone: att.phone,
      responses: [
        { fieldId: 'fld-full-name', label: 'Full Name', type: 'short_text', value: att.name },
        { fieldId: 'fld-email', label: 'Email Address', type: 'email', value: att.email },
        { fieldId: 'fld-phone', label: 'Phone Number', type: 'phone', value: att.phone },
        { fieldId: 'fld-org', label: 'Company or University', type: 'short_text', value: att.org },
        { fieldId: 'fld-track', label: 'Primary Track Interest', type: 'radio', value: att.track },
      ],
      qrPayload,
      checkedIn: att.checkedIn,
      checkedInAt: att.checkedIn ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    });

    const mailRes = await sendRegistrationConfirmationEmail({
      event: event1,
      organization: org1,
      registration: reg,
      qrDataUrl,
    });
    reg.emailStatus = mailRes.emailStatus;
    reg.emailLogId = mailRes.emailLogId;
    await reg.save();

    cat.registeredCount += 1;
    event1.totalRegistrations += 1;
  }

  await event1.save();

  if (!quiet) {
    console.log('[Seed] Created demo org (demo@addonshareware.com / Demo@2026!), admin, 4 events, and 8 registrations.');
  }
}
