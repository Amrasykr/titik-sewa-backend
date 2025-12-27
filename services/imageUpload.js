const supabase = require('../config/supabase');
const path = require('path');

/**
 * Upload multiple images ke Supabase Storage
 * Returns array of public URLs
 */
const uploadImages = async (files, userId, kontrakanId) => {
  try {
    if (!files || files.length === 0) {
      return [];
    }

    const uploadedUrls = [];
    const bucketName = 'kontrakan-photos';

    for (const file of files) {
      // Generate unique filename
      const timestamp = Date.now();
      const ext = path.extname(file.originalname);
      const filename = `${timestamp}_${Math.random().toString(36).substring(7)}${ext}`;
      
      // Path structure: userId/kontrakanId/filename
      const filePath = `${userId}/${kontrakanId}/${filename}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        throw new Error(`Failed to upload ${file.originalname}: ${error.message}`);
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      uploadedUrls.push(publicUrlData.publicUrl);
    }

    return uploadedUrls;
  } catch (error) {
    console.error('Image upload service error:', error);
    throw error;
  }
};

/**
 * Delete images from Supabase Storage
 */
const deleteImages = async (imageUrls) => {
  try {
    if (!imageUrls || imageUrls.length === 0) {
      return;
    }

    const bucketName = 'kontrakan-photos';
    const filePaths = imageUrls.map(url => {
      // Extract path from public URL
      // URL format: https://xxx.supabase.co/storage/v1/object/public/kontrakan-photos/path/to/file.jpg
      const urlParts = url.split(`${bucketName}/`);
      return urlParts[1];
    });

    const { error } = await supabase.storage
      .from(bucketName)
      .remove(filePaths);

    if (error) {
      console.error('Delete images error:', error);
      // Don't throw, just log - deletion errors shouldn't stop the main operation
    }
  } catch (error) {
    console.error('Image deletion service error:', error);
    // Don't throw, just log
  }
};

/**
 * Get public URL for a storage path
 */
const getPublicUrl = (filePath) => {
  const bucketName = 'kontrakan-photos';
  const { data } = supabase.storage
    .from(bucketName)
    .getPublicUrl(filePath);
  
  return data.publicUrl;
};

module.exports = {
  uploadImages,
  deleteImages,
  getPublicUrl
};
