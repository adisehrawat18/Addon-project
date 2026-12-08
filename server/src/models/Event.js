import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'],
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subtitle: { type: String, default: '', trim: true, maxlength: 240 },
    enabled: { type: Boolean, default: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String,
      required: true,
      enum: [
        'short_text',
        'long_text',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
        'file',
      ],
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '', maxlength: 160 },
    helperText: { type: String, default: '', maxlength: 240 },
    options: { type: [String], default: [] },
    validation: {
      minLength: { type: Number, default: null },
      maxLength: { type: Number, default: null },
      min: { type: Number, default: null },
      max: { type: Number, default: null },
    },
  },
  { _id: false }
);

const ticketCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, default: '', trim: true, maxlength: 240 },
  badge: { type: String, default: 'FREE PASS', trim: true, maxlength: 30 },
  quantity: { type: Number, required: true, min: 1 },
  registeredCount: { type: Number, default: 0, min: 0 },
  perks: { type: [String], default: [] },
});

const eventSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: [150, 'Event name cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      enum: [
        'Conference',
        'Hackathon',
        'Workshop',
        'Cultural Fest',
        'Meetup',
        'Summit',
        'Webinar',
        'Sports',
        'Other',
      ],
      default: 'Conference',
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    endDate: {
      type: Date,
      default: null,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
    },
    mode: {
      type: String,
      enum: ['online', 'offline', 'hybrid'],
      default: 'offline',
    },
    venue: {
      name: { type: String, default: '', trim: true },
      address: { type: String, default: '', trim: true },
      city: { type: String, default: '', trim: true },
      mapUrl: { type: String, default: '', trim: true },
      directions: { type: String, default: '', trim: true },
      onlinePlatform: { type: String, default: '', trim: true },
      onlineLink: { type: String, default: '', trim: true },
    },
    organizerDetails: {
      displayName: { type: String, default: '', trim: true },
      tagline: { type: String, default: '', trim: true },
      bio: { type: String, default: '', trim: true },
    },
    contactInfo: {
      email: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
    },
    media: {
      bannerUrl: { type: String, default: '', trim: true },
      logoUrl: { type: String, default: '', trim: true },
      galleryUrls: { type: [String], default: [] },
      promoVideoUrl: { type: String, default: '', trim: true },
    },
    landingPage: {
      template: {
        type: String,
        enum: ['swiss-grid', 'obsidian-stage', 'atelier-serif'],
        default: 'swiss-grid',
      },
      theme: {
        primaryColor: { type: String, default: '#FF3B1D' },
        accentColor: { type: String, default: '#D4F534' },
        backgroundColor: { type: String, default: '#F4F1EA' },
        surfaceColor: { type: String, default: '#FAF8F3' },
        textColor: { type: String, default: '#111111' },
        fontPairing: {
          type: String,
          enum: ['editorial-sans', 'atelier-serif', 'tech-mono'],
          default: 'editorial-sans',
        },
        heroLayout: {
          type: String,
          enum: ['split', 'poster', 'manifesto'],
          default: 'split',
        },
      },
      hero: {
        eyebrow: { type: String, default: 'FEATURED LIVE EVENT', trim: true },
        heading: { type: String, default: '', trim: true },
        subheading: { type: String, default: '', trim: true },
        ctaText: { type: String, default: 'Claim Free Pass', trim: true },
        highlights: {
          type: [
            {
              label: { type: String, trim: true },
              value: { type: String, trim: true },
            },
          ],
          default: [],
        },
      },
      sections: {
        type: [sectionSchema],
        default: [],
      },
    },
    formFields: {
      type: [formFieldSchema],
      default: [],
    },
    ticketCategories: {
      type: [ticketCategorySchema],
      default: [],
    },
    maxRegistrations: {
      type: Number,
      required: true,
      min: 1,
      default: 200,
    },
    totalRegistrations: {
      type: Number,
      default: 0,
      min: 0,
    },
    registrationStartDate: {
      type: Date,
      default: () => new Date(),
    },
    registrationEndDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled', 'taken_down'],
      default: 'draft',
      index: true,
    },
    takedownReason: {
      type: String,
      default: '',
      trim: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventSchema.index({ organizationId: 1, date: -1 });
eventSchema.index({ status: 1, date: 1 });

export const Event = mongoose.model('Event', eventSchema);
