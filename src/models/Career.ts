import mongoose, { Schema, Document } from 'mongoose';

export interface ICareer extends Document {
  slug: string;
  careerTitle: string;
  category: string;
  sections: Array<{
    title: string;
    content: string;
  }>;
  salary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CareerSchema: Schema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    careerTitle: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    sections: [
      {
        title: {
          type: String,
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
      },
    ],
    salary: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Check if the model already exists to prevent the "Cannot overwrite model once compiled" error
export default mongoose.models.Career || mongoose.model<ICareer>('Career', CareerSchema);