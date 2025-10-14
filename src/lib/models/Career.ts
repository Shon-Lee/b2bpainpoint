// src/lib/models/Career.ts
import mongoose, { Schema, Document, Model } from 'mongoose';

interface ICareer extends Document {
  careerTitle: string;
  category: string;
  slug: string;
  searchKeywords: string[];
  popularity: number;
  [key: string]: any; // Allow any other fields from your JSON
}

const CareerSchema = new Schema({
  careerTitle: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  searchKeywords: [{ type: String }],
  popularity: { type: Number, default: 0 },
}, { 
  strict: false, // Allow any fields from your JSON files
  timestamps: true 
});

// Create indexes for search
CareerSchema.index({ careerTitle: 'text', category: 'text', searchKeywords: 'text' });
CareerSchema.index({ slug: 1 });

// Fix for Next.js - properly handle model compilation
let Career: Model<ICareer>;

try {
  // Try to get existing model
  Career = mongoose.model<ICareer>('Career');
} catch (error) {
  // Create new model if it doesn't exist
  Career = mongoose.model<ICareer>('Career', CareerSchema);
}

export default Career;