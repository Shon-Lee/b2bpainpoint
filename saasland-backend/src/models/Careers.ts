// src/models/Career.ts
import mongoose, { Schema, Document } from 'mongoose';

// Comprehensive Career Interface
interface ICareer extends Document {
  careerTitle: string;
  category: string;
  slug: string;
  searchKeywords: string[];
  popularity: number;
  status: 'active' | 'draft' | 'archived';
  version: number;
  
  // Core data structure
  CareerOverview: {
    category: string;
    generated: string;
    brief_overview: string;
    daily_workflow_highlights: string[];
    context: string[];
    relevant_communities: string[];
    most_common_unique_names: {
      primary: string;
    };
    archetype: {
      archetype_name: string;
      motivations: string[];
      frustrations: string[];
      behaviors: string[];
      adoption_style: string;
      loyalty_trigger: string;
      quote: string;
    };
    tags_job_title_variations: string[];
  };
  
  CustomerJourneyConsiderations: Array<{
    Stage: string;
    WhatTheyValue: string[];
    BarriersAndRisks: string[];
    DesignImplication: string[];
  }>;
  
  BusinessModelSuggestions: Array<{
    Model: string;
    WhenItFitsBest: string[];
    CategoryFit: string[];
  }>;
  
  PricingStrategies: Array<{
    Strategy: string;
    Description: string | string[];
    BestFit: string[];
    Pros: string[];
    Cons: string[];
  }>;
  
  NonNegotiables: Array<{
    Requirement: string;
    FounderFraming: string;
  }>;
  
  StartupOpportunityResearchReport: Array<{
    Problem: string;
    Description: string;
    "Why Unsolved": string;
    "Who is Most Affected": string;
    "Startup Opportunity": string;
    "Reddit Quotes": Array<{
      Quote: string;
      Source: string;
      Link: string;
    }>;
    Importance: string;
    Frequency: string;
  }>;
  
  UXUIDesignGuidanceTable: Array<{
    Trait: string;
    "Level (Example)": string;
    Implication: string;
    "Design Action": string;
    Priority: number;
  }>;
  
  FounderInsights: {
    hybridModelStrategy: string[];
    entryStrategy: string[];
    nonNegotiablesPriority: string[];
    procurementReality: string[];
    tacticalImplementation: string[];
    partnershipStrategy: string[];
    competitivePositioning: string[];
  };
  
  // Metadata
  views: number;
  lastViewed: Date;
  isPublished: boolean;
  publishedAt?: Date;
  archivedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Validation helpers
const validateUrl = (url: string) => {
  const urlRegex = /^https?:\/\/.+/;
  return urlRegex.test(url);
};

const sanitizeString = (str: string) => {
  return str.trim().replace(/\s+/g, ' ');
};

// Schema Definition
const CareerSchema = new Schema({
  careerTitle: {
    type: String,
    required: [true, 'Career title is required'],
    unique: true,
    trim: true,
    minlength: [2, 'Career title must be at least 2 characters'],
    maxlength: [200, 'Career title cannot exceed 200 characters'],
    validate: {
      validator: function(v: string) {
        return /^[a-zA-Z0-9\s\-&().]+$/.test(v);
      },
      message: 'Career title contains invalid characters'
    }
  },
  
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    maxlength: [100, 'Category cannot exceed 100 characters'],
    index: true
  },
  
  slug: {
    type: String,
    required: [true, 'Slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'],
    maxlength: [150, 'Slug cannot exceed 150 characters'],
    index: true
  },
  
  searchKeywords: [{
    type: String,
    trim: true,
    maxlength: [50, 'Search keyword cannot exceed 50 characters']
  }],
  
  popularity: {
    type: Number,
    default: 0,
    min: [0, 'Popularity cannot be negative'],
    index: true
  },
  
  status: {
    type: String,
    enum: {
      values: ['active', 'draft', 'archived'],
      message: 'Status must be active, draft, or archived'
    },
    default: 'active',
    index: true
  },
  
  version: {
    type: Number,
    default: 1,
    min: [1, 'Version must be at least 1']
  },
  
  // Core Career Data
  CareerOverview: {
    category: { type: String, required: true, trim: true },
    generated: { type: String, required: true },
    brief_overview: { 
      type: String, 
      required: true, 
      trim: true,
      maxlength: [2000, 'Brief overview cannot exceed 2000 characters']
    },
    daily_workflow_highlights: [{
      type: String,
      trim: true,
      maxlength: [500, 'Workflow highlight cannot exceed 500 characters']
    }],
    context: [{ type: String, trim: true }],
    relevant_communities: [{ type: String, trim: true }],
    most_common_unique_names: {
      primary: { type: String, required: true, trim: true }
    },
    archetype: {
      archetype_name: { type: String, required: true, trim: true },
      motivations: [{ type: String, trim: true }],
      frustrations: [{ type: String, trim: true }],
      behaviors: [{ type: String, trim: true }],
      adoption_style: { type: String, required: true, trim: true },
      loyalty_trigger: { type: String, required: true, trim: true },
      quote: { 
        type: String, 
        required: true, 
        trim: true,
        maxlength: [500, 'Quote cannot exceed 500 characters']
      }
    },
    tags_job_title_variations: [{ type: String, trim: true }]
  },
  
  CustomerJourneyConsiderations: [{
    Stage: { type: String, required: true, trim: true },
    WhatTheyValue: [{ type: String, trim: true }],
    BarriersAndRisks: [{ type: String, trim: true }],
    DesignImplication: [{ type: String, trim: true }]
  }],
  
  BusinessModelSuggestions: [{
    Model: { type: String, required: true, trim: true },
    WhenItFitsBest: [{ type: String, trim: true }],
    CategoryFit: [{ type: String, trim: true }]
  }],
  
  PricingStrategies: [{
    Strategy: { type: String, required: true, trim: true },
    Description: { type: Schema.Types.Mixed },
    BestFit: [{ type: String, trim: true }],
    Pros: [{ type: String, trim: true }],
    Cons: [{ type: String, trim: true }]
  }],
  
  NonNegotiables: [{
    Requirement: { type: String, required: true, trim: true },
    FounderFraming: { type: String, required: true, trim: true }
  }],
  
  StartupOpportunityResearchReport: [{
    Problem: { type: String, required: true, trim: true },
    Description: { type: String, required: true, trim: true },
    "Why Unsolved": { type: String, required: true, trim: true },
    "Who is Most Affected": { type: String, required: true, trim: true },
    "Startup Opportunity": { type: String, required: true, trim: true },
    "Reddit Quotes": [{
      Quote: { type: String, required: true, trim: true },
      Source: { type: String, required: true, trim: true },
      Link: { 
        type: String, 
        required: true, 
        validate: {
          validator: validateUrl,
          message: 'Link must be a valid URL'
        }
      }
    }],
    Importance: { type: String, required: true, trim: true },
    Frequency: { type: String, required: true, trim: true }
  }],
  
  UXUIDesignGuidanceTable: [{
    Trait: { type: String, required: true, trim: true },
    "Level (Example)": { type: String, required: true, trim: true },
    Implication: { type: String, required: true, trim: true },
    "Design Action": { type: String, required: true, trim: true },
    Priority: { 
      type: Number, 
      required: true,
      min: [1, 'Priority must be at least 1'],
      max: [10, 'Priority cannot exceed 10']
    }
  }],
  
  FounderInsights: {
    hybridModelStrategy: [{ type: String, trim: true }],
    entryStrategy: [{ type: String, trim: true }],
    nonNegotiablesPriority: [{ type: String, trim: true }],
    procurementReality: [{ type: String, trim: true }],
    tacticalImplementation: [{ type: String, trim: true }],
    partnershipStrategy: [{ type: String, trim: true }],
    competitivePositioning: [{ type: String, trim: true }]
  },
  
  // Analytics & Metadata
  views: {
    type: Number,
    default: 0,
    min: [0, 'Views cannot be negative']
  },
  
  lastViewed: {
    type: Date,
    default: Date.now
  },
  
  isPublished: {
    type: Boolean,
    default: false,
    index: true
  },
  
  publishedAt: {
    type: Date,
    validate: {
      validator: function(this: ICareer, v: Date) {
        return !this.isPublished || v != null;
      },
      message: 'Published date is required when career is published'
    }
  },
  
  archivedAt: Date,
  
  createdBy: {
    type: String,
    trim: true
  },
  
  updatedBy: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for Production Performance
CareerSchema.index({ 
  careerTitle: 'text', 
  category: 'text', 
  searchKeywords: 'text',
  'CareerOverview.brief_overview': 'text',
  'CareerOverview.archetype.archetype_name': 'text'
}, {
  weights: {
    careerTitle: 10,
    category: 5,
    searchKeywords: 8,
    'CareerOverview.brief_overview': 3,
    'CareerOverview.archetype.archetype_name': 6
  },
  name: 'career_search_index'
});

// Compound indexes
CareerSchema.index({ status: 1, isPublished: 1 });
CareerSchema.index({ category: 1, popularity: -1 });
CareerSchema.index({ createdAt: -1 });
CareerSchema.index({ lastViewed: -1 });

// Virtual fields
CareerSchema.virtual('url').get(function() {
  return `/dashboard/${this.slug}`;
});

CareerSchema.virtual('isRecent').get(function() {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return this.createdAt > oneWeekAgo;
});

// Pre-save middleware
CareerSchema.pre('save', function(next) {
  // Auto-generate slug if not provided
  if (this.isModified('careerTitle') && !this.slug) {
    this.slug = this.careerTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  
  // Set published date
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  // Set archived date
  if (this.isModified('status') && this.status === 'archived' && !this.archivedAt) {
    this.archivedAt = new Date();
  }
  
  next();
});

// Pre-update middleware
CareerSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ updatedAt: new Date() });
  next();
});

// Static methods
CareerSchema.statics.findPublished = function() {
  return this.find({ status: 'active', isPublished: true });
};

CareerSchema.statics.findByCategory = function(category: string) {
  return this.find({ 
    category: new RegExp(category, 'i'), 
    status: 'active', 
    isPublished: true 
  });
};

CareerSchema.statics.incrementViews = function(id: string) {
  return this.findByIdAndUpdate(
    id, 
    { 
      $inc: { views: 1, popularity: 1 }, 
      lastViewed: new Date() 
    },
    { new: true }
  );
};

// Instance methods
CareerSchema.methods.publish = function() {
  this.isPublished = true;
  this.status = 'active';
  this.publishedAt = new Date();
  return this.save();
};

CareerSchema.methods.archive = function() {
  this.status = 'archived';
  this.archivedAt = new Date();
  return this.save();
};

export default mongoose.model<ICareer>('Career', CareerSchema);