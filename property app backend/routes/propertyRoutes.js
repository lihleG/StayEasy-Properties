import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary'; // reads CLOUDINARY_URL
import Property from '../models/Property.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(null, true);
    const error = new Error('Please upload a JPG, PNG or WebP image');
    error.status = 400;
    cb(error);
  },
});

const readImage = (req, res, next) =>
  upload.single('image')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ message: 'Image must be a single file under 5 MB' });
    }
    next(error);
  });

const uploadImage = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'stayeasy', resource_type: 'image' }, (error, result) =>
        error ? reject(error) : resolve(result.secure_url)
      )
      .end(buffer);
  });

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Stops search text being run as a regular expression
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const search = text(req.query.search).slice(0, 100);
  const category = text(req.query.category);
  const location = text(req.query.location);
  const filter = {};

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { category: regex }];
  }
  if (category && category !== 'Select Category') filter.category = category;
  // Partial match, so "Johannesburg" also finds "Sandton, Johannesburg"
  if (location && location !== 'Select Location') {
    filter.location = new RegExp(escapeRegex(location.slice(0, 100)), 'i');
  }

  try {
    const properties = await Property.find(filter).sort({ _id: -1 });
    res.json(properties);
  } catch (error) {
    console.error('Fetch failed:', error);
    res.status(500).json({ message: 'Error fetching properties' });
  }
});

// requireAdmin runs first, so strangers can't upload files
router.post('/', requireAdmin, readImage, async (req, res) => {
  const body = req.body || {};
  const property = {
    title: text(body.title),
    description: text(body.description),
    location: text(body.location),
    price: Number(body.price),
    category: text(body.category),
    purpose: text(body.purpose),
  };

  const complete =
    property.title &&
    property.description &&
    property.location &&
    Property.schema.path('category').enumValues.includes(property.category) &&
    ['sale', 'rent'].includes(property.purpose) &&
    property.price > 0 &&
    Number.isFinite(property.price);

  if (!complete || !req.file) {
    return res.status(400).json({ message: 'Please fill in all fields and add an image' });
  }

  try {
    property.image = await uploadImage(req.file.buffer);
    const saved = await Property.create(property);
    res.status(201).json(saved);
  } catch (error) {
    console.error('Save failed:', error);
    res.status(500).json({ message: 'Failed to save property' });
  }
});

export default router;
