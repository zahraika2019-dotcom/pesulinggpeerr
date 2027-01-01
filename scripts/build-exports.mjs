import fs from 'fs';
import path from 'path';

const root = process.cwd();
const templatePath = path.join(root, 'scripts', 'pesuling-template.html');
const images = {
  '%%IMG_FEMALE%%': 'src/assets/images/char_female_3d_1798735705205.jpg',
  '%%IMG_MALE%%': 'src/assets/images/char_male_3d_1798735704230.jpg',
  '%%IMG_COURTYARD%%': 'src/assets/images/hero_school_courtyard_1798735705841.jpg',
  '%%IMG_CLASSROOM%%': 'src/assets/images/edustory_classroom_1798735706117.jpg',
  '%%IMG_DIGITAL%%': 'src/assets/images/edustory_digital_safety_1798735707275.jpg',
  '%%IMG_COUNSELING%%': 'src/assets/images/edustory_counseling_room_1798735706726.jpg',
};

let html = fs.readFileSync(templatePath, 'utf-8');
for (const [token, relPath] of Object.entries(images)) {
  const fullPath = path.join(root, relPath);
  const b64 = fs.readFileSync(fullPath).toString('base64');
  const dataUri = `data:image/jpeg;base64,${b64}`;
  html = html.replaceAll(token, dataUri);
}

fs.mkdirSync(path.join(root, 'public'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', 'pesuling-standalone.html'), html, 'utf-8');
fs.writeFileSync(path.join(root, 'pesuling.html'), html, 'utf-8');

const sizeMb = (Buffer.byteLength(html, 'utf-8') / (1024 * 1024)).toFixed(2);
console.log(`Built standalone HTML with real embedded 3D pastel images (${sizeMb} MB).`);
