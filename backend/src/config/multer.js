const multer = require("multer");

// Use memory storage — no need for an uploads/ folder on disk
const storage = multer.memoryStorage();

// Image filter
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

// Audio filter — accept all common browser audio types
// Chrome records as video/webm, Firefox as audio/ogg, etc.
const ALLOWED_AUDIO = new Set([
  "audio/wav", "audio/x-wav", "audio/wave",
  "audio/webm", "audio/ogg", "audio/mpeg",
  "audio/mp4", "audio/mp3", "video/webm",
]);

const audioFilter = (req, file, cb) => {
  if (ALLOWED_AUDIO.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported audio type: ${file.mimetype}`), false);
  }
};

// Image upload — max 5 MB
exports.imageUpload = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Audio upload — max 10 MB
exports.audioUpload = multer({
  storage,
  fileFilter: audioFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});
