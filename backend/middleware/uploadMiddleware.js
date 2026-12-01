const multer = require('multer');

const allowedTypes = new Set(['image/jpeg', 'image/png']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Only JPEG and PNG images are allowed.');
      error.status = 400;
      return callback(error);
    }

    return callback(null, true);
  },
});

module.exports = upload;
