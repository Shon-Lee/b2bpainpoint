import fs from 'fs';
import path from 'path';
import mongoose, { Document, Model } from 'mongoose';
import { hash, compare } from 'bcrypt';

// Define MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/saasland';

// Define User interface with status field
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  status: 'normal' | 'admin' | 'suspended';
}

// Define User document type for Mongoose
interface UserDocument extends Document {
  name: string;
  email: string;
  password: string;
  status: 'normal' | 'admin' | 'suspended';
}

// Define User model type
interface UserModel extends Model<UserDocument> {}

// Connect to MongoDB
let cached: {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
} = (global as any).mongoose || { conn: null, promise: null };

if (!(global as any).mongoose) {
  (global as any).mongoose = cached;
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

// Define User schema
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    default: 'normal',
    enum: ['normal', 'admin', 'suspended']
  }
}, {
  timestamps: true,
});

// Create User model (only if it doesn't already exist)
const UserModel = (mongoose.models.User || mongoose.model('User', UserSchema)) as UserModel;

// Helper to convert Mongoose document to User interface
function docToUser(doc: UserDocument): User {
  const user = doc.toObject();
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    password: user.password,
    status: user.status
  };
}

// Functions to interact with the User collection
export const findUserByEmail = async (email: string): Promise<User | null> => {
  await dbConnect();
  const user = await UserModel.findOne({ email }).exec();
  if (!user) return null;
  
  return docToUser(user);
};

export const createUser = async (name: string, email: string, password: string): Promise<User> => {
  await dbConnect();
  
  // Check if user already exists
  const existingUser = await UserModel.findOne({ email }).exec();
  if (existingUser) {
    throw new Error('User with this email already exists');
  }
  
  // Hash password
  const hashedPassword = await hash(password, 10);
  
  // Create new user with status='normal' by default
  const newUser = new UserModel({
    name,
    email,
    password: hashedPassword,
    // status will be set to 'normal' by default from the schema
  });
  
  // Save user
  const savedUser = await newUser.save();
  
  return docToUser(savedUser);
};

export const validatePassword = async (user: User, password: string): Promise<boolean> => {
  return await compare(password, user.password);
};

// Additional utility functions
export const getAllUsers = async (): Promise<User[]> => {
  await dbConnect();
  const users = await UserModel.find({}).exec();
  
  return users.map(user => docToUser(user));
};

export const updateUserStatus = async (id: string, status: 'normal' | 'admin' | 'suspended'): Promise<User | null> => {
  await dbConnect();
  const updatedUser = await UserModel.findByIdAndUpdate(
    id, 
    { status }, 
    { new: true }
  ).exec();
  
  if (!updatedUser) return null;
  
  return docToUser(updatedUser);
};

export const deleteUser = async (id: string): Promise<boolean> => {
  await dbConnect();
  const result = await UserModel.deleteOne({ _id: id });
  return result.deletedCount === 1;
};

export async function updateUserPassword(userId: string, hashedPassword: string): Promise<boolean> {
  await dbConnect();
  
  const result = await UserModel.findByIdAndUpdate(
    userId,
    { password: hashedPassword }
  ).exec();
  
  return !!result;
}