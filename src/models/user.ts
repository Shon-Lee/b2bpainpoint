import mongoose, { Document, Model } from 'mongoose';
import { hash, compare } from 'bcrypt';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  status: 'normal' | 'admin' | 'suspended';
  passwordLastChanged?: Date;
  failedLoginAttempts?: number;
  lastLogin?: Date;
  role: 'free' | 'premium1' | 'premium2';
  premiumSince?: Date;
  planType?: string;
  paymentHistory?: Array<{
    orderId?: string;
    plan?: string;
    planType?: string;
    amount?: number;
    date?: Date;
    paypalEmail?: string;
  }>;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Add interface for static methods
interface UserModel extends Model<IUser> {
  findByEmail(email: string): Promise<IUser | null>;
}

const UserSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    default: 'normal',
    enum: ['normal', 'admin', 'suspended']
  },
  passwordLastChanged: {
    type: Date,
    default: Date.now
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lastLogin: Date,
  role: {
    type: String,
    enum: ['free', 'premium1', 'premium2'],
    default: 'free'
  },
  premiumSince: Date,
  planType: String,
  paymentHistory: [
    {
      orderId: String,
      plan: String,
      planType: String,
      amount: Number,
      date: Date,
      paypalEmail: String
    }
  ]
}, {
  timestamps: true
});

// Pre-save middleware to hash password
UserSchema.pre('save', async function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const hashedPassword = await hash(this.password, 12);
    this.password = hashedPassword;
    this.passwordLastChanged = new Date();
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Static method to find a user by email
UserSchema.statics.findByEmail = function(email: string) {
  return this.findOne({ email: email.toLowerCase().trim() });
};

// Method to check password
UserSchema.methods.comparePassword = async function(candidatePassword: string) {
  return compare(candidatePassword, this.password);
};

// Initialize User model with proper typing for static methods
const UserModel = (mongoose.models.User as UserModel) || 
  mongoose.model<IUser, UserModel>('User', UserSchema);

export default UserModel;