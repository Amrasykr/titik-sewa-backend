const supabase = require('../config/supabase');
const { geocodeAddress } = require('../services/geocoding');
const { uploadImages, deleteImages } = require('../services/imageUpload');

/**
 * Create kontrakan baru
 * POST /api/kontrakan
 */
const createKontrakan = async (req, res) => {
  try {
    const { nama, alamat, harga, status, whatsapp } = req.body;
    const userId = req.user.id;

    // Geocode alamat
    console.log('Geocoding address:', alamat);
    const geoResult = await geocodeAddress(alamat);
    
    if (!geoResult) {
      return res.status(400).json({ 
        error: 'Geocoding failed',
        message: 'Alamat tidak dapat ditemukan. Pastikan alamat lengkap dan benar.' 
      });
    }

    // Prepare kontrakan data
    const kontrakanData = {
      user_id: userId,
      nama: nama.trim(),
      alamat: alamat.trim(),
      harga: parseInt(harga),
      status,
      whatsapp: whatsapp.replace(/\D/g, ''), // Remove non-digits
      latitude: geoResult.latitude,
      longitude: geoResult.longitude,
      photos: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Insert to database
    const { data: kontrakan, error: dbError } = await supabase
      .from('kontrakan')
      .insert(kontrakanData)
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      return res.status(500).json({ 
        error: 'Database error',
        message: dbError.message 
      });
    }

    // Upload images if any
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      try {
        imageUrls = await uploadImages(req.files, userId, kontrakan.id);
        
        // Update kontrakan dengan image URLs
        const { error: updateError } = await supabase
          .from('kontrakan')
          .update({ photos: imageUrls })
          .eq('id', kontrakan.id);

        if (updateError) {
          console.error('Error updating photos:', updateError);
        } else {
          kontrakan.photos = imageUrls;
        }
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        // Continue without images - kontrakan already created
      }
    }

    res.status(201).json({
      message: 'Kontrakan created successfully',
      data: kontrakan
    });

  } catch (error) {
    console.error('Create kontrakan error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
};

/**
 * Get all kontrakan dengan optional filters
 * GET /api/kontrakan?status=tersedia&harga_min=1000000&harga_max=5000000
 */
const getAllKontrakan = async (req, res) => {
  try {
    const { status, harga_min, harga_max } = req.query;

    let query = supabase
      .from('kontrakan')
      .select('*')
      .order('created_at', { ascending: false });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }

    if (harga_min) {
      query = query.gte('harga', parseInt(harga_min));
    }

    if (harga_max) {
      query = query.lte('harga', parseInt(harga_max));
    }

    const { data, error } = await query;

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.json({
      message: 'Kontrakan retrieved successfully',
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get all kontrakan error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
};

/**
 * Get kontrakan by ID
 * GET /api/kontrakan/:id
 */
const getKontrakanById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('kontrakan')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ 
          error: 'Not found',
          message: 'Kontrakan tidak ditemukan' 
        });
      }
      
      console.error('Database error:', error);
      return res.status(500).json({ 
        error: 'Database error',
        message: error.message 
      });
    }

    res.json({
      message: 'Kontrakan retrieved successfully',
      data
    });

  } catch (error) {
    console.error('Get kontrakan by ID error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
};

/**
 * Update kontrakan
 * PUT /api/kontrakan/:id
 */
const updateKontrakan = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, alamat, harga, status, whatsapp } = req.body;
    const userId = req.user.id;

    // Check if kontrakan exists and belongs to user
    const { data: existing, error: fetchError } = await supabase
      .from('kontrakan')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ 
        error: 'Not found',
        message: 'Kontrakan tidak ditemukan' 
      });
    }

    if (existing.user_id !== userId) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'Anda tidak memiliki akses untuk mengubah kontrakan ini' 
      });
    }

    // Prepare update data
    const updateData = {
      updated_at: new Date().toISOString()
    };

    if (nama) updateData.nama = nama.trim();
    if (harga) updateData.harga = parseInt(harga);
    if (status) updateData.status = status;
    if (whatsapp) updateData.whatsapp = whatsapp.replace(/\D/g, '');

    // If alamat changed, re-geocode
    if (alamat && alamat !== existing.alamat) {
      console.log('Re-geocoding new address:', alamat);
      const geoResult = await geocodeAddress(alamat);
      
      if (!geoResult) {
        return res.status(400).json({ 
          error: 'Geocoding failed',
          message: 'Alamat baru tidak dapat ditemukan' 
        });
      }

      updateData.alamat = alamat.trim();
      updateData.latitude = geoResult.latitude;
      updateData.longitude = geoResult.longitude;
    }

    // Handle image replacement
    if (req.files && req.files.length > 0) {
      // Delete old images
      if (existing.photos && existing.photos.length > 0) {
        await deleteImages(existing.photos);
      }

      // Upload new images
      const imageUrls = await uploadImages(req.files, userId, id);
      updateData.photos = imageUrls;
    }

    // Update database
    const { data: updated, error: updateError } = await supabase
      .from('kontrakan')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Database error:', updateError);
      return res.status(500).json({ 
        error: 'Database error',
        message: updateError.message 
      });
    }

    res.json({
      message: 'Kontrakan updated successfully',
      data: updated
    });

  } catch (error) {
    console.error('Update kontrakan error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
};

/**
 * Delete kontrakan
 * DELETE /api/kontrakan/:id
 */
const deleteKontrakan = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if kontrakan exists and belongs to user
    const { data: existing, error: fetchError } = await supabase
      .from('kontrakan')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ 
        error: 'Not found',
        message: 'Kontrakan tidak ditemukan' 
      });
    }

    if (existing.user_id !== userId) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'Anda tidak memiliki akses untuk menghapus kontrakan ini' 
      });
    }

    // Delete images from storage
    if (existing.photos && existing.photos.length > 0) {
      await deleteImages(existing.photos);
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from('kontrakan')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Database error:', deleteError);
      return res.status(500).json({ 
        error: 'Database error',
        message: deleteError.message 
      });
    }

    res.json({
      message: 'Kontrakan deleted successfully'
    });

  } catch (error) {
    console.error('Delete kontrakan error:', error);
    res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    });
  }
};

module.exports = {
  createKontrakan,
  getAllKontrakan,
  getKontrakanById,
  updateKontrakan,
  deleteKontrakan
};
