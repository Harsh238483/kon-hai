-- Create tables for school management system

-- Enable RLS on all tables
ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

-- Create roles table
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default roles
INSERT INTO roles (name) VALUES ('admin'), ('principal'), ('teacher'), ('student');

-- Create profiles table with RLS
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT REFERENCES roles(name) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create teachers table with RLS
CREATE TABLE teachers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  subject TEXT,
  qualification TEXT,
  experience INTEGER,
  bio TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create students table with RLS
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  grade TEXT,
  section TEXT,
  roll_number TEXT,
  parent_name TEXT,
  parent_contact TEXT,
  address TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create top_scorers table with RLS
CREATE TABLE top_scorers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  subject TEXT NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  rank INTEGER,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create homework table with RLS
CREATE TABLE homework (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  grade TEXT NOT NULL,
  section TEXT,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create attendance table with RLS
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- Create fee_records table with RLS
CREATE TABLE fee_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  fee_type TEXT NOT NULL,
  payment_date TIMESTAMP WITH TIME ZONE,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('paid', 'pending', 'overdue')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payment_requests table with RLS
CREATE TABLE payment_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  description TEXT NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table with RLS
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  target_role TEXT REFERENCES roles(name) ON DELETE RESTRICT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student_notifications table with RLS
CREATE TABLE student_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create timetable table with RLS
CREATE TABLE timetable (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grade TEXT NOT NULL,
  section TEXT,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
  period INTEGER NOT NULL,
  subject TEXT NOT NULL,
  teacher_id UUID REFERENCES teachers(id) ON DELETE SET NULL,
  room_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(grade, section, day_of_week, period)
);

-- Create cookie_consent table
CREATE TABLE cookie_consent (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  preferences JSONB NOT NULL DEFAULT '{}',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create storage bucket for school files
INSERT INTO storage.buckets (id, name, public) VALUES ('school-files', 'school-files', true);

-- RLS Policies

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Teachers policies
CREATE POLICY "Teachers are viewable by everyone" ON teachers
  FOR SELECT USING (true);

CREATE POLICY "Teachers can update their own record" ON teachers
  FOR UPDATE USING (
    auth.uid() IN (
      SELECT profile_id FROM teachers WHERE id = teachers.id
    )
  );

CREATE POLICY "Principals can manage all teacher records" ON teachers
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

-- Students policies
CREATE POLICY "Students are viewable by authenticated users" ON students
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Students can view and update their own record" ON students
  FOR ALL USING (
    auth.uid() IN (
      SELECT profile_id FROM students WHERE id = students.id
    )
  );

CREATE POLICY "Teachers and principals can manage student records" ON students
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('teacher', 'principal')
    )
  );

-- Top scorers policies
CREATE POLICY "Top scorers are viewable by everyone" ON top_scorers
  FOR SELECT USING (true);

CREATE POLICY "Principals and teachers can manage top scorers" ON top_scorers
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('teacher', 'principal')
    )
  );

-- Homework policies
CREATE POLICY "Homework is viewable by authenticated users" ON homework
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Teachers can manage their own homework" ON homework
  USING (
    auth.uid() IN (
      SELECT profile_id FROM teachers WHERE id = homework.teacher_id
    )
  );

CREATE POLICY "Principals can manage all homework" ON homework
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

-- Attendance policies
CREATE POLICY "Attendance is viewable by authenticated users" ON attendance
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Teachers and principals can manage attendance" ON attendance
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('teacher', 'principal')
    )
  );

CREATE POLICY "Students can view their own attendance" ON attendance
  FOR SELECT USING (
    auth.uid() IN (
      SELECT profile_id FROM students WHERE id = attendance.student_id
    )
  );

-- Fee records policies
CREATE POLICY "Fee records are viewable by authenticated users" ON fee_records
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Principals can manage all fee records" ON fee_records
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

CREATE POLICY "Students can view their own fee records" ON fee_records
  FOR SELECT USING (
    auth.uid() IN (
      SELECT profile_id FROM students WHERE id = fee_records.student_id
    )
  );

-- Payment requests policies
CREATE POLICY "Payment requests are viewable by authenticated users" ON payment_requests
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Principals can manage all payment requests" ON payment_requests
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

CREATE POLICY "Students can view their own payment requests" ON payment_requests
  FOR SELECT USING (
    auth.uid() IN (
      SELECT profile_id FROM students WHERE id = payment_requests.student_id
    )
  );

-- Notifications policies
CREATE POLICY "Notifications are viewable by authenticated users" ON notifications
  FOR SELECT USING (
    auth.role() IN ('authenticated', 'service_role') AND
    (target_role IS NULL OR auth.uid() IN (
      SELECT id FROM profiles WHERE role = notifications.target_role
    ))
  );

CREATE POLICY "Principals can manage all notifications" ON notifications
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

-- Student notifications policies
CREATE POLICY "Student notifications are viewable by the student" ON student_notifications
  FOR SELECT USING (
    auth.uid() IN (
      SELECT profile_id FROM students WHERE id = student_notifications.student_id
    )
  );

CREATE POLICY "Teachers and principals can manage student notifications" ON student_notifications
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role IN ('teacher', 'principal')
    )
  );

-- Timetable policies
CREATE POLICY "Timetable is viewable by authenticated users" ON timetable
  FOR SELECT USING (auth.role() IN ('authenticated', 'service_role'));

CREATE POLICY "Principals can manage the timetable" ON timetable
  USING (
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'principal'
    )
  );

-- Cookie consent policies
CREATE POLICY "Users can manage their own cookie consent" ON cookie_consent
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Cookie consent is viewable by the user" ON cookie_consent
  FOR SELECT USING (auth.uid() = user_id);

-- Storage policies
CREATE POLICY "Anyone can view public school files" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'school-files' AND storage.foldername(name) = 'public');

CREATE POLICY "Authenticated users can upload school files" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'school-files' AND
    auth.role() IN ('authenticated', 'service_role')
  );

CREATE POLICY "Users can update their own files" ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'school-files' AND
    auth.uid()::text = (storage.foldername(name))[2]
  );

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE teachers, students, top_scorers, homework, 
  attendance, fee_records, payment_requests, notifications, student_notifications, timetable, cookie_consent;