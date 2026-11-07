const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { badRequest } = require('./httpError');

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
const PUBLIC_PREFIX = '/uploads';

const ALLOWED_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}
ensureDir(UPLOADS_ROOT);


function makeImageUploader(kind) {
  const destinationDir = path.join(UPLOADS_ROOT, kind);
  ensureDir(destinationDir);

  const storage = multer.diskStorage({
    destination(req, file, cb) {
      cb(null, destinationDir);
    },
    filename(req, file, cb) {
      const extension = ALLOWED_MIME_TYPES[file.mimetype] || path.extname(file.originalname).slice(0, 10) || '.bin';
      cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extension}`);
    }
  });

  return multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
    fileFilter(req, file, cb) {
      if (!ALLOWED_MIME_TYPES[file.mimetype]) {
        return cb(badRequest('Only JPEG, PNG, WebP or GIF images are allowed.'));
      }
      cb(null, true);
    }
  });
}

const avatarUpload = makeImageUploader('avatars');
const mealImageUpload = makeImageUploader('meals');

const publicUrlFor = (kind, file) => `${PUBLIC_PREFIX}/${kind}/${file.filename}`;

async function deletePublicFile(publicUrl) {
  if (!publicUrl || !publicUrl.startsWith(`${PUBLIC_PREFIX}/`)) return;
  const relative = publicUrl.slice(PUBLIC_PREFIX.length + 1);
  const resolved = path.resolve(UPLOADS_ROOT, relative);
  if (!resolved.startsWith(UPLOADS_ROOT + path.sep)) return;
  try {
    await fsp.unlink(resolved);
  } catch {
    // Best-effort: a file that is already gone (or was never a local upload) is not an error here.
  }
}

module.exports = { UPLOADS_ROOT, PUBLIC_PREFIX, avatarUpload, mealImageUpload, publicUrlFor, deletePublicFile, MAX_FILE_SIZE_BYTES };
