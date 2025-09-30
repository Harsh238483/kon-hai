-- Supabase Setup Part 4: Functions, Triggers and Default Data
-- This script creates functions, triggers and inserts default data

-- =============== FUNCTIONS AND TRIGGERS ===============

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables to update the updated_at column
CREATE TRIGGER update_students_updated_at
BEFORE UPDATE ON public.students
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teachers_updated_at
BEFORE UPDATE ON public.teachers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_principals_updated_at
BEFORE UPDATE ON public.principals
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teacher_ids_updated_at
BEFORE UPDATE ON public.teacher_ids
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
BEFORE UPDATE ON public.announcements
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_principal_remarks_updated_at
BEFORE UPDATE ON public.principal_remarks
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gallery_updated_at
BEFORE UPDATE ON public.gallery
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_top_scorers_updated_at
BEFORE UPDATE ON public.top_scorers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_remarks_updated_at
BEFORE UPDATE ON public.student_remarks
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_about_page_updated_at
BEFORE UPDATE ON public.about_page
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admission_page_updated_at
BEFORE UPDATE ON public.admission_page
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admission_prices_updated_at
BEFORE UPDATE ON public.admission_prices
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_homepage_content_updated_at
BEFORE UPDATE ON public.homepage_content
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cookie_preferences_updated_at
BEFORE UPDATE ON public.cookie_preferences
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle user registration and create corresponding profiles
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role TEXT;
BEGIN
    -- Extract the role from the user's metadata
    user_role := NEW.raw_user_meta_data->>'role';
    
    -- Create the appropriate profile based on the role
    IF user_role = 'student' THEN
        INSERT INTO public.students (
            user_id, 
            first_name, 
            last_name, 
            email, 
            class, 
            roll_number
        ) VALUES (
            NEW.id, 
            NEW.raw_user_meta_data->>'first_name', 
            NEW.raw_user_meta_data->>'last_name', 
            NEW.email, 
            NEW.raw_user_meta_data->>'class', 
            NEW.raw_user_meta_data->>'roll_number'
        );
    ELSIF user_role = 'teacher' THEN
        INSERT INTO public.teachers (
            user_id, 
            first_name, 
            last_name, 
            email, 
            subject
        ) VALUES (
            NEW.id, 
            NEW.raw_user_meta_data->>'first_name', 
            NEW.raw_user_meta_data->>'last_name', 
            NEW.email, 
            NEW.raw_user_meta_data->>'subject'
        );
    ELSIF user_role = 'principal' THEN
        INSERT INTO public.principals (
            user_id, 
            first_name, 
            last_name, 
            email
        ) VALUES (
            NEW.id, 
            NEW.raw_user_meta_data->>'first_name', 
            NEW.raw_user_meta_data->>'last_name', 
            NEW.email
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============== DEFAULT DATA ===============

-- Insert a default about page content if none exists
INSERT INTO public.about_page (title, description, mission, vision, history)
SELECT 
    'About Our School', 
    'Welcome to our prestigious educational institution dedicated to excellence in education.', 
    'Our mission is to provide quality education that empowers students to achieve their full potential.', 
    'Our vision is to be a leading educational institution that nurtures future leaders and innovators.', 
    'Founded in 1980, our school has a rich history of academic excellence and holistic development.'
WHERE NOT EXISTS (SELECT 1 FROM public.about_page LIMIT 1);

-- Insert a default admission page content if none exists
INSERT INTO public.admission_page (title, description, requirements, process, contact_info)
SELECT 
    'Admission Information', 
    'Join our prestigious institution for a bright future.', 
    'Age proof, Previous academic records, Transfer certificate, Passport size photographs', 
    '1. Submit application form\n2. Entrance test\n3. Interview\n4. Final selection', 
    'Phone: 123-456-7890\nEmail: admissions@school.edu\nAddress: 123 Education Street'
WHERE NOT EXISTS (SELECT 1 FROM public.admission_page LIMIT 1);

-- Insert default homepage content if none exists
INSERT INTO public.homepage_content (hero_title, hero_subtitle, feature_section_title, feature_section_content)
SELECT 
    'Welcome to Our School', 
    'Nurturing minds, building futures', 
    'Why Choose Us', 
    'Quality education, Experienced faculty, Modern facilities, Holistic development'
WHERE NOT EXISTS (SELECT 1 FROM public.homepage_content LIMIT 1);