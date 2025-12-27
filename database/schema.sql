-- Titik Sewa Database Schema
-- Run this SQL in Supabase SQL Editor

-- ==============================================
-- 1. CREATE TABLE: kontrakan
-- ==============================================
CREATE TABLE IF NOT EXISTS kontrakan (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nama TEXT NOT NULL,
  alamat TEXT NOT NULL,
  harga INTEGER NOT NULL CHECK (harga > 0),
  status TEXT NOT NULL CHECK (status IN ('tersedia', 'tidak_tersedia')),
  whatsapp VARCHAR(20) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  photos TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_kontrakan_user_id ON kontrakan(user_id);
CREATE INDEX IF NOT EXISTS idx_kontrakan_status ON kontrakan(status);
CREATE INDEX IF NOT EXISTS idx_kontrakan_harga ON kontrakan(harga);
CREATE INDEX IF NOT EXISTS idx_kontrakan_created_at ON kontrakan(created_at DESC);

-- Create spatial index for location queries (optional, for future use)
CREATE INDEX IF NOT EXISTS idx_kontrakan_location ON kontrakan(latitude, longitude);

-- ==============================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================

-- Enable RLS
ALTER TABLE kontrakan ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone (including non-authenticated) can read all kontrakan
CREATE POLICY "Public read access for kontrakan"
  ON kontrakan
  FOR SELECT
  TO public
  USING (true);

-- Policy: Only authenticated users can create kontrakan
CREATE POLICY "Authenticated users can create kontrakan"
  ON kontrakan
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only update their own kontrakan
CREATE POLICY "Users can update own kontrakan"
  ON kontrakan
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only delete their own kontrakan
CREATE POLICY "Users can delete own kontrakan"
  ON kontrakan
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ==============================================
-- 3. CREATE STORAGE BUCKET
-- ==============================================

-- Create the bucket for kontrakan photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('kontrakan-photos', 'kontrakan-photos', true)
ON CONFLICT (id) DO NOTHING;

-- ==============================================
-- 4. STORAGE POLICIES
-- ==============================================

-- Policy: Anyone can read photos (public bucket)
CREATE POLICY "Public read access for photos"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'kontrakan-photos');

-- Policy: Authenticated users can upload photos
CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'kontrakan-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Users can update their own photos
CREATE POLICY "Users can update own photos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'kontrakan-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Users can delete their own photos
CREATE POLICY "Users can delete own photos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'kontrakan-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ==============================================
-- 5. OPTIONAL: TRIGGER FOR updated_at
-- ==============================================

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS update_kontrakan_updated_at ON kontrakan;
CREATE TRIGGER update_kontrakan_updated_at
  BEFORE UPDATE ON kontrakan
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ==============================================
-- VERIFICATION
-- ==============================================

-- Verify table created
SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename = 'kontrakan';

-- Verify RLS enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'kontrakan';

-- Verify policies
SELECT schemaname, tablename, policyname FROM pg_policies WHERE tablename = 'kontrakan';

-- Verify storage bucket
SELECT * FROM storage.buckets WHERE id = 'kontrakan-photos';
