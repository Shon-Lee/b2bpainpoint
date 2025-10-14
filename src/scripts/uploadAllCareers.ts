// src/scripts/uploadAllCareers.ts
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Manually load .env file
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf8');
  envFile.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      process.env[key.trim()] = value.trim();
    }
  });
}

console.log('MONGODB_URI loaded:', !!process.env.MONGODB_URI);

import connectDB from '../lib/mongodb';
import Career from '../lib/models/Career';

const uploadAllCareers = async () => {
  try {
    await connectDB();
    
    const projectRoot = process.cwd();
    const mouFolderPath = path.join(projectRoot, 'MOU');
    
    console.log(`Looking for MOU folder at: ${mouFolderPath}`);
    
    if (!fs.existsSync(mouFolderPath)) {
      console.error(`MOU folder not found at: ${mouFolderPath}`);
      process.exit(1);
    }
    
    const files = fs.readdirSync(mouFolderPath).filter(file => file.endsWith('.json'));
    console.log(`Found ${files.length} career files`);
    
    const careers = [];
    
    for (const file of files) {
      try {
        const filePath = path.join(mouFolderPath, file);
        const careerData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // FIX: Use "Career Overview" (with space) to match your JSON structure
        const category = careerData["Career Overview"]?.category || 'General';
        
        const careerTitle = file.replace('.json', '').replace(/[-_]/g, ' ');
        const slug = careerTitle.toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-+|-+$/g, '');
        
        // Build search keywords safely
        const searchKeywords = [
          ...(careerData["Career Overview"]?.tags_job_title_variations || []),
          careerData["Career Overview"]?.archetype?.archetype_name || '',
          category
        ].filter(Boolean);
        
        const processedCareer = {
          ...careerData,
          careerTitle,
          category, // Now properly extracted
          slug,
          searchKeywords,
          popularity: 0
        };
        
        careers.push(processedCareer);
        console.log(`✓ Processed: ${careerTitle} (${category})`);
      } catch (fileError) {
        console.error(`✗ Error processing ${file}:`, fileError);
      }
    }
    
    console.log(`\nProcessed ${careers.length} careers total`);
    
    // Clear and insert
    await Career.deleteMany({});
    console.log('Cleared existing careers');
    
    const result = await Career.insertMany(careers);
    console.log(`✅ Successfully uploaded ${result.length} careers`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
};

uploadAllCareers();