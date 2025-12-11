const fs = require('fs');
const path = require('path');

const rootAssets = path.join(__dirname, '..', '..', 'assets');
const publicAssets = path.join(__dirname, '..', 'public', 'assets');

fs.mkdirSync(publicAssets, { recursive: true });
for (const file of fs.readdirSync(rootAssets)) {
  fs.copyFileSync(path.join(rootAssets, file), path.join(publicAssets, file));
}
console.log('Assets synced');
