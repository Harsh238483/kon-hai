-- Supabase Setup Part 2: Storage Buckets and RLS Policies
-- This script creates storage buckets and enables RLS

-- =============== STORAGE BUCKETS ===============

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
VALUES 
    ('profile_images', 'Profile Images', false, false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif']),
    ('gallery_images', 'Gallery Images', true, false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/gif']),
    ('principal_images', 'Principal Images', true, false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif']),
    ('teacher_id_images', 'Teacher ID Images', false, false, 5242880, ARRAY['image/jpeg', 'image/png']),
    ('top_scorer_images', 'Top Scorer Images', true, false, 5242880, ARRAY['image/jpeg', 'image/png']),
    ('about_page_images', 'About Page Images', true, false, 10485760, ARRAY['image/jpeg', 'image/png']),
    ('homepage_images', 'Homepage Images', true, false, 10485760, ARRAY['image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- =============== RLS POLICIES ===============

-- Enable Row Level Security on all tables
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.principals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_ids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.principal_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.top_scorers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_page ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_page ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cookie_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for students table
CREATE POLICY "Students can view their own data" 
    ON public.students FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Teachers can view all students" 
    ON public.students FOR SELECT 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.teachers WHERE user_id = auth.uid()));

CREATE POLICY "Principals can view all students" 
    ON public.students FOR SELECT 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

CREATE POLICY "Students can update their own data" 
    ON public.students FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Principals can manage students" 
    ON public.students FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for teachers table
CREATE POLICY "Teachers can view their own data" 
    ON public.teachers FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Teachers can update their own data" 
    ON public.teachers FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Principals can manage teachers" 
    ON public.teachers FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

CREATE POLICY "Anyone can view teachers" 
    ON public.teachers FOR SELECT 
    TO authenticated
    USING (true);

-- Create policies for principals table
CREATE POLICY "Principals can view and update their own data" 
    ON public.principals FOR ALL 
    USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view principals" 
    ON public.principals FOR SELECT 
    TO authenticated
    USING (true);

-- Create policies for teacher_ids table
CREATE POLICY "Teachers can view their own IDs" 
    ON public.teacher_ids FOR SELECT 
    USING (EXISTS (
        SELECT 1 FROM public.teachers 
        WHERE teachers.id = teacher_ids.teacher_id 
        AND teachers.user_id = auth.uid()
    ));

CREATE POLICY "Principals can manage teacher IDs" 
    ON public.teacher_ids FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for courses table
CREATE POLICY "Anyone can view courses" 
    ON public.courses FOR SELECT 
    USING (true);

CREATE POLICY "Teachers can manage their own courses" 
    ON public.courses FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.teachers 
            WHERE teachers.id = courses.teacher_id 
            AND teachers.user_id = auth.uid()
        )
    );

CREATE POLICY "Principals can manage all courses" 
    ON public.courses FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));