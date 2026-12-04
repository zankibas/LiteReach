-- ============================================================================
-- LiteReach - Setup Database & Storage Supabase (Jalankan di SQL Editor)
-- ============================================================================

-- 1. Tabel Konsultasi Referensi (termasuk chat real-time & status jadwal)
CREATE TABLE IF NOT EXISTS public.consultations (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Permintaan Dokumen (DDS)
CREATE TABLE IF NOT EXISTS public.doc_requests (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Riwayat Layanan
CREATE TABLE IF NOT EXISTS public.service_history (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Aktifkan Row Level Security (RLS) dengan akses demo publik
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doc_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public demo access consultations" ON public.consultations;
CREATE POLICY "Public demo access consultations" ON public.consultations
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public demo access doc_requests" ON public.doc_requests;
CREATE POLICY "Public demo access doc_requests" ON public.doc_requests
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public demo access service_history" ON public.service_history;
CREATE POLICY "Public demo access service_history" ON public.service_history
  FOR ALL USING (true) WITH CHECK (true);

-- 5. Aktifkan Realtime untuk semua tabel
ALTER PUBLICATION supabase_realtime ADD TABLE public.consultations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.doc_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.service_history;

-- 6. Buat Storage Bucket untuk Soft File DDS (Public Download)
INSERT INTO storage.buckets (id, name, public)
VALUES ('dds-files', 'dds-files', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public demo upload dds-files" ON storage.objects;
CREATE POLICY "Public demo upload dds-files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'dds-files');

DROP POLICY IF EXISTS "Public demo read dds-files" ON storage.objects;
CREATE POLICY "Public demo read dds-files" ON storage.objects
  FOR SELECT USING (bucket_id = 'dds-files');

DROP POLICY IF EXISTS "Public demo update dds-files" ON storage.objects;
CREATE POLICY "Public demo update dds-files" ON storage.objects
  FOR UPDATE USING (bucket_id = 'dds-files');
