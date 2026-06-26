import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to frontend/public/images folder
const IMAGES_DIR = path.join(__dirname, '../../frontend/public/images');

// Recursively get all files in a directory
function getFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const fileList = fs.readdirSync(dir);
  for (const file of fileList) {
    const name = path.join(dir, file);
    if (fs.statSync(name).isDirectory()) {
      getFiles(name, files);
    } else {
      files.push(name);
    }
  }
  return files;
}

async function uploadAll() {
  console.log('Scanning directory:', IMAGES_DIR);
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error('Images directory does not exist:', IMAGES_DIR);
    process.exit(1);
  }

  const allFiles = getFiles(IMAGES_DIR);
  console.log(`Found ${allFiles.length} files. Starting upload to Cloudinary...`);

  const results = {};

  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'].includes(ext)) {
      console.log(`Skipping non-image file: ${filePath}`);
      continue;
    }

    const relativePath = path.relative(IMAGES_DIR, filePath).replace(/\\/g, '/');
    console.log(`Uploading: ${relativePath}...`);

    try {
      // Determine folder path inside Cloudinary
      const folderPath = 'couponreals/images/' + path.dirname(relativePath).replace(/^\.$/, '');
      
      const options = {
        folder: folderPath,
        use_filename: true,
        unique_filename: false,
        resource_type: 'auto'
      };

      const result = await cloudinary.uploader.upload(filePath, options);
      console.log(`✅ Uploaded: ${relativePath} -> ${result.secure_url}`);
      results[relativePath] = result.secure_url;
    } catch (error) {
      console.error(`❌ Failed to upload ${relativePath}:`, error.message);
    }
  }

  const outputPath = path.join(__dirname, '../cloudinary_mapping.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n🎉 Upload completed! Mapping saved to: ${outputPath}`);
}

uploadAll();
