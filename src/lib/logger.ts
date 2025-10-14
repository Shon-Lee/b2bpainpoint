type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogData {
  [key: string]: any;
}

function log(level: LogLevel, message: string, data?: LogData) {
  // In production, you'd use a proper logging service
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...sanitizeData(data || {}),
    environment: process.env.NODE_ENV
  };
  
  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    const method = level === 'error' ? 'error' : 
                  level === 'warn' ? 'warn' : 
                  level === 'info' ? 'info' : 'debug';
    console[method](`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);
  } else {
    // In production, would send to logging service
    // Here we just log to console, but you could send to a service like Sentry, LogRocket, etc.
    console.log(JSON.stringify(logEntry));
  }
}

// Remove sensitive data before logging
function sanitizeData(data: LogData): LogData {
  if (!data) return {};
  
  const sanitized = { ...data };
  
  // List of fields to sanitize
  const sensitiveFields = ['password', 'token', 'secret', 'authorization', 'credit_card', 'cardNumber'];
  
  // Recursively sanitize data
  function sanitizeObject(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        result[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        result[key] = sanitizeObject(value);
      } else {
        result[key] = value;
      }
    }
    
    return result;
  }
  
  return sanitizeObject(sanitized);
}

export const logger = {
  info: (message: string, meta?: any) => {
    console.info(`[INFO] ${message}`, meta || '');
  },
  warn: (message: string, meta?: any) => {
    console.warn(`[WARN] ${message}`, meta || '');
  },
  error: (message: string, meta?: any) => {
    console.error(`[ERROR] ${message}`, meta || '');
  },
};