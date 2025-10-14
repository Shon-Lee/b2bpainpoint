import { compare } from 'bcrypt';

// Simple password strength checker without external dependencies
export function validatePasswordStrength(password: string, email: string): { 
  valid: boolean; 
  message?: string;
  score: number; 
} {
  // Minimum length check
  if (password.length < 8) {
    return { 
      valid: false, 
      message: 'Password must be at least 8 characters long',
      score: 0 
    };
  }
  
  // Calculate a basic strength score
  let score = 0;
  
  // Length-based score (up to 2 points)
  score += Math.min(2, Math.floor(password.length / 5));
  
  // Character variety checks
  if (/[A-Z]/.test(password)) score += 1; // Uppercase
  if (/[a-z]/.test(password)) score += 1; // Lowercase
  if (/[0-9]/.test(password)) score += 1; // Numbers
  if (/[^A-Za-z0-9]/.test(password)) score += 1; // Special characters
  
  // Check for common patterns
  if (password.toLowerCase().includes(email.toLowerCase().split('@')[0])) {
    score -= 2;
    return {
      valid: false,
      message: 'Password should not contain your email username',
      score: Math.max(0, score)
    };
  }
  
  // Common passwords check (very basic)
  const commonPasswords = ['password', '12345678', 'qwerty', 'letmein'];
  if (commonPasswords.includes(password.toLowerCase())) {
    return {
      valid: false,
      message: 'This is a commonly used password',
      score: 0
    };
  }
  
  // Sequential characters check
  const sequences = ['abcdefghijklmnopqrstuvwxyz', '0123456789'];
  for (const seq of sequences) {
    for (let i = 0; i < seq.length - 2; i++) {
      const fragment = seq.substring(i, i + 3);
      if (password.toLowerCase().includes(fragment)) {
        score -= 1;
        break;
      }
    }
  }
  
  // Normalize score between 0-4
  const normalizedScore = Math.max(0, Math.min(4, score));
  
  // Require at least medium strength (score >= 2)
  if (normalizedScore < 2) {
    return { 
      valid: false, 
      message: 'Password is too weak. Add uppercase letters, numbers, or special characters.',
      score: normalizedScore 
    };
  }
  
  return { valid: true, score: normalizedScore };
}

// Check if new password is different from old
export async function isPasswordDifferent(
  newPassword: string, 
  oldHashedPassword: string
): Promise<boolean> {
  try {
    // If passwords are the same, compare will return true
    const isSame = await compare(newPassword, oldHashedPassword);
    // Return true if passwords are different
    return !isSame;
  } catch (error) {
    // If there's an error in comparison, assume passwords are different
    return true;
  }
}