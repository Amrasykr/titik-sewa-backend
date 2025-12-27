/**
 * Validasi input untuk kontrakan
 */
const validateKontrakan = (req, res, next) => {
  const { nama, alamat, harga, status, whatsapp } = req.body;
  const errors = [];

  // Validasi nama
  if (!nama || typeof nama !== 'string' || nama.trim().length === 0) {
    errors.push('Nama kontrakan harus diisi');
  }

  // Validasi alamat
  if (!alamat || typeof alamat !== 'string' || alamat.trim().length < 10) {
    errors.push('Alamat harus diisi minimal 10 karakter');
  }

  // Validasi harga
  if (!harga || typeof harga !== 'number' || harga <= 0) {
    errors.push('Harga harus berupa angka positif');
  }

  // Validasi status
  const validStatuses = ['tersedia', 'tidak_tersedia'];
  if (!status || !validStatuses.includes(status)) {
    errors.push('Status harus: tersedia atau tidak_tersedia');
  }

  // Validasi WhatsApp
  if (!whatsapp || !validateWhatsApp(whatsapp)) {
    errors.push('Nomor WhatsApp tidak valid (contoh: 081234567890)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }

  next();
};

/**
 * Validasi format nomor WhatsApp Indonesia
 */
const validateWhatsApp = (phone) => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if it's a valid Indonesian phone number
  // Should start with 08 or 628 and have 10-13 digits
  const regex = /^(08|628)\d{8,11}$/;
  return regex.test(cleaned);
};

/**
 * Validasi file upload images
 */
const validateImages = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    // Images optional, continue
    return next();
  }

  const maxImages = 3;
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const errors = [];

  // Check number of images
  if (req.files.length > maxImages) {
    errors.push(`Maksimal ${maxImages} gambar`);
  }

  // Check each file
  req.files.forEach((file, index) => {
    // Check file size
    if (file.size > maxSize) {
      errors.push(`Gambar ${index + 1}: ukuran maksimal 5MB`);
    }

    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      errors.push(`Gambar ${index + 1}: format harus JPG, PNG, atau WebP`);
    }
  });

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Image validation failed',
      errors 
    });
  }

  next();
};

module.exports = {
  validateKontrakan,
  validateWhatsApp,
  validateImages
};
