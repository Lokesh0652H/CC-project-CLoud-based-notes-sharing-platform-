import fs from 'fs';
import archiver from 'archiver';

const createZip = async () => {
  console.log('Creating ZIP file for Lambda deployment...');
  
  const output = fs.createWriteStream('../backend/generateSummary.zip');
  const archive = archiver('zip');

  output.on('close', () => {
    console.log('✅ ZIP file created: generateSummary.zip');
  });

  archive.pipe(output);
  archive.append(fs.readFileSync('../backend/generateSummary.mjs', 'utf8'), { name: 'generateSummary.mjs' });
  archive.finalize();
};

createZip();
