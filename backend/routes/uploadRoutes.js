const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const { uploadToCloudinary } = require('../controller/uploadController');

const router = express.Router();

router.post('/local', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Select a JPEG or PNG image to upload.' });
  }

  return res.status(201).json({
    message: 'File received in memory; it was not saved to disk.',
    file: {
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size,
    },
  });
});

router.post('/cloudinary', upload.single('file'), uploadToCloudinary);

module.exports = router;
