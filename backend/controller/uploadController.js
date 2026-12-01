const cloudinary = require('../config/cloudinary');

function uploadToCloudinary(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ error: 'Select a JPEG or PNG image to upload.' });
  }

  const { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret } =
    cloudinary.config();

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(503).json({ error: 'Image uploads are not configured.' });
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'task-management' },
    (error, result) => {
      if (error) {
        return next(error);
      }

      return res.status(201).json({
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    },
  );

  stream.end(req.file.buffer);
}

module.exports = { uploadToCloudinary };
