import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = 'https://uozayicotvxfoyxbkcob.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvemF5aWNvdHZ4Zm95eGJrY29iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkyMDY0NTksImV4cCI6MjA3NDc4MjQ1OX0.wWofyodhz3t7REb6xOtrCRPZGQbxyMJVCLLzWl7sAcM'

// Create Supabase client for frontend use (with anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper functions for common operations
export const getTeachers = async () => {
  const { data, error } = await supabase
    .from('teachers')
    .select('*')
  
  if (error) {
    console.error('Error fetching teachers:', error)
    return []
  }
  
  return data || []
}

export const getStudents = async () => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
  
  if (error) {
    console.error('Error fetching students:', error)
    return []
  }
  
  return data || []
}

export const getTopScorers = async () => {
  const { data, error } = await supabase
    .from('top_scorers')
    .select('*')
  
  if (error) {
    console.error('Error fetching top scorers:', error)
    return []
  }
  
  return data || []
}

export const getHomework = async () => {
  const { data, error } = await supabase
    .from('homework')
    .select('*')
  
  if (error) {
    console.error('Error fetching homework:', error)
    return []
  }
  
  return data || []
}

export const getAttendance = async () => {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')
  
  if (error) {
    console.error('Error fetching attendance:', error)
    return []
  }
  
  return data || []
}

export const getFeeRecords = async () => {
  const { data, error } = await supabase
    .from('fee_records')
    .select('*')
  
  if (error) {
    console.error('Error fetching fee records:', error)
    return []
  }
  
  return data || []
}

export const getPaymentRequests = async () => {
  const { data, error } = await supabase
    .from('payment_requests')
    .select('*')
  
  if (error) {
    console.error('Error fetching payment requests:', error)
    return []
  }
  
  return data || []
}

export const getNotifications = async () => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
  
  if (error) {
    console.error('Error fetching notifications:', error)
    return []
  }
  
  return data || []
}

export const getStudentNotifications = async (studentId: string) => {
  const { data, error } = await supabase
    .from('student_notifications')
    .select('*')
    .eq('student_id', studentId)
  
  if (error) {
    console.error('Error fetching student notifications:', error)
    return []
  }
  
  return data || []
}

export const getTimetable = async () => {
  const { data, error } = await supabase
    .from('timetable')
    .select('*')
  
  if (error) {
    console.error('Error fetching timetable:', error)
    return []
  }
  
  return data || []
}

export const getCookieConsent = async () => {
  const { data, error } = await supabase
    .from('cookie_consent')
    .select('*')
    .limit(1)
    .single()
  
  if (error && error.code !== 'PGRST116') { // PGRST116 is the error code for no rows returned
    console.error('Error fetching cookie consent:', error)
    return null
  }
  
  return data
}

export const updateCookieConsent = async (consent: any) => {
  const { data, error } = await supabase
    .from('cookie_consent')
    .upsert(consent)
    .select()
  
  if (error) {
    console.error('Error updating cookie consent:', error)
    return null
  }
  
  return data?.[0] || null
}