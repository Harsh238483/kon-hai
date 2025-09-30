-- Content Management Schema for School Masters
-- This migration adds tables for content management features

-- About Us Content
CREATE TABLE IF NOT EXISTS about_us (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE about_us ENABLE ROW LEVEL SECURITY;

-- RLS Policies for about_us
CREATE POLICY "Allow public read access to about_us" ON about_us
  FOR SELECT USING (true);
  
CREATE POLICY "Allow admin update access to about_us" ON about_us
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Principal Remarks
CREATE TABLE IF NOT EXISTS principal_remarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE principal_remarks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for principal_remarks
CREATE POLICY "Allow public read access to published principal_remarks" ON principal_remarks
  FOR SELECT USING (is_published = true);
  
CREATE POLICY "Allow admin full access to principal_remarks" ON principal_remarks
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Gallery
CREATE TABLE IF NOT EXISTS gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  category TEXT,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gallery
CREATE POLICY "Allow public read access to published gallery" ON gallery
  FOR SELECT USING (is_published = true);
  
CREATE POLICY "Allow admin full access to gallery" ON gallery
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Top Scorers Extended Info
CREATE TABLE IF NOT EXISTS top_scorer_details (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  top_scorer_id UUID NOT NULL REFERENCES top_scorers(id) ON DELETE CASCADE,
  achievement_details TEXT,
  future_goals TEXT,
  teacher_comments TEXT,
  additional_images TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE top_scorer_details ENABLE ROW LEVEL SECURITY;

-- RLS Policies for top_scorer_details
CREATE POLICY "Allow public read access to top_scorer_details" ON top_scorer_details
  FOR SELECT USING (true);
  
CREATE POLICY "Allow admin full access to top_scorer_details" ON top_scorer_details
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Admission Pricing
CREATE TABLE IF NOT EXISTS admission_pricing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grade TEXT NOT NULL,
  fee_amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE admission_pricing ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admission_pricing
CREATE POLICY "Allow public read access to admission_pricing" ON admission_pricing
  FOR SELECT USING (true);
  
CREATE POLICY "Allow admin full access to admission_pricing" ON admission_pricing
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Admission Page Content
CREATE TABLE IF NOT EXISTS admission_page (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  banner_image_url TEXT,
  application_process TEXT,
  requirements TEXT,
  contact_info TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE admission_page ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admission_page
CREATE POLICY "Allow public read access to admission_page" ON admission_page
  FOR SELECT USING (true);
  
CREATE POLICY "Allow admin full access to admission_page" ON admission_page
  FOR ALL USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');

-- Create realtime publication for these tables
BEGIN;
  DROP publication IF EXISTS supabase_realtime;
  CREATE publication supabase_realtime;
END;

-- Add tables to realtime publication
ALTER publication supabase_realtime ADD TABLE about_us;
ALTER publication supabase_realtime ADD TABLE principal_remarks;
ALTER publication supabase_realtime ADD TABLE gallery;
ALTER publication supabase_realtime ADD TABLE top_scorer_details;
ALTER publication supabase_realtime ADD TABLE admission_pricing;
ALTER publication supabase_realtime ADD TABLE admission_page;