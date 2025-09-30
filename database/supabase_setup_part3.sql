-- Supabase Setup Part 3: More RLS Policies and Functions
-- This script creates additional RLS policies and functions

-- Create policies for announcements table
CREATE POLICY "Anyone can view published announcements" 
    ON public.announcements FOR SELECT 
    USING (published = true);

CREATE POLICY "Teachers can manage their own announcements" 
    ON public.announcements FOR ALL 
    TO authenticated
    USING (
        author_type = 'teacher' AND 
        EXISTS (
            SELECT 1 FROM public.teachers 
            WHERE teachers.id::text = announcements.author_id::text 
            AND teachers.user_id = auth.uid()
        )
    );

CREATE POLICY "Principals can manage all announcements" 
    ON public.announcements FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for principal_remarks table
CREATE POLICY "Anyone can view published principal remarks" 
    ON public.principal_remarks FOR SELECT 
    USING (published = true);

CREATE POLICY "Principals can manage their own remarks" 
    ON public.principal_remarks FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.principals 
            WHERE principals.id = principal_remarks.principal_id 
            AND principals.user_id = auth.uid()
        )
    );

-- Create policies for gallery table
CREATE POLICY "Anyone can view published gallery items" 
    ON public.gallery FOR SELECT 
    USING (published = true);

CREATE POLICY "Principals can manage gallery" 
    ON public.gallery FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

CREATE POLICY "Teachers can view all gallery items" 
    ON public.gallery FOR SELECT 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.teachers WHERE user_id = auth.uid()));

-- Create policies for top_scorers table
CREATE POLICY "Anyone can view top scorers" 
    ON public.top_scorers FOR SELECT 
    USING (true);

CREATE POLICY "Principals can manage top scorers" 
    ON public.top_scorers FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

CREATE POLICY "Teachers can view top scorers" 
    ON public.top_scorers FOR SELECT 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.teachers WHERE user_id = auth.uid()));

-- Create policies for student_remarks table
CREATE POLICY "Students can view their own remarks" 
    ON public.student_remarks FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.students 
            WHERE students.id = student_remarks.student_id 
            AND students.user_id = auth.uid()
        )
    );

CREATE POLICY "Teachers can manage remarks they created" 
    ON public.student_remarks FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.teachers 
            WHERE teachers.id = student_remarks.teacher_id 
            AND teachers.user_id = auth.uid()
        )
    );

CREATE POLICY "Principals can manage all student remarks" 
    ON public.student_remarks FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for about_page table
CREATE POLICY "Anyone can view about page content" 
    ON public.about_page FOR SELECT 
    USING (true);

CREATE POLICY "Principals can manage about page content" 
    ON public.about_page FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for admission_page table
CREATE POLICY "Anyone can view admission page content" 
    ON public.admission_page FOR SELECT 
    USING (true);

CREATE POLICY "Principals can manage admission page content" 
    ON public.admission_page FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for admission_prices table
CREATE POLICY "Anyone can view admission prices" 
    ON public.admission_prices FOR SELECT 
    USING (true);

CREATE POLICY "Principals can manage admission prices" 
    ON public.admission_prices FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for homepage_content table
CREATE POLICY "Anyone can view homepage content" 
    ON public.homepage_content FOR SELECT 
    USING (true);

CREATE POLICY "Principals can manage homepage content" 
    ON public.homepage_content FOR ALL 
    TO authenticated
    USING (EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid()));

-- Create policies for cookie_preferences table
CREATE POLICY "Users can manage their own cookie preferences" 
    ON public.cookie_preferences FOR ALL 
    USING (auth.uid() = user_id OR user_id IS NULL);

-- =============== STORAGE RLS POLICIES ===============

-- Profile images bucket policies
CREATE POLICY "Users can upload their own profile images"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'profile_images' AND
        (auth.uid())::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view their own profile images"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'profile_images' AND
        (auth.uid())::text = (storage.foldername(name))[1]
    );

-- Gallery images bucket policies
CREATE POLICY "Anyone can view gallery images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'gallery_images');

CREATE POLICY "Principals can manage gallery images"
    ON storage.objects FOR ALL
    TO authenticated
    WITH CHECK (
        bucket_id = 'gallery_images' AND
        EXISTS (SELECT 1 FROM public.principals WHERE user_id = auth.uid())
    );