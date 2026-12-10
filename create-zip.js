import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const zip = new JSZip();

function addFilesToZip(dirPath, zipFolder) {
  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    if (['node_modules', 'dist', '.git', 'hackhive-updated.zip', 'create-zip.js', 'hackhive-updated.tar.gz'].includes(item)) {
      continue;
    }

    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const newZipFolder = zipFolder.folder(item);
      addFilesToZip(fullPath, newZipFolder);
    } else {
      const content = fs.readFileSync(fullPath);
      zipFolder.file(item, content);
    }
  }
}

console.log('Generating hackhive-updated.zip...');
addFilesToZip(process.cwd(), zip);

zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }).then((buffer) => {
  fs.writeFileSync('hackhive-updated.zip', buffer);
  console.log('Successfully created hackhive-updated.zip (Size: ' + (buffer.length / 1024).toFixed(2) + ' KB)');
});
