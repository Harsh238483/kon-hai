// API utility functions for making requests to the PHP backend

const API_BASE_URL = '/backend/api.php';

// Generic fetch function with error handling
async function fetchFromAPI<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: any
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API request failed with status ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

// API functions for different data types

// Teachers
export const teachersAPI = {
  getAll: () => fetchFromAPI<any[]>('/teachers'),
  getById: (id: string) => fetchFromAPI<any>(`/teachers?id=${id}`),
  create: (data: any) => fetchFromAPI<any>('/teachers', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/teachers?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/teachers?id=${id}`, 'DELETE'),
};

// Auth Teachers
export const authTeachersAPI = {
  getAll: () => fetchFromAPI<any[]>('/auth-teachers'),
  getById: (id: string) => fetchFromAPI<any>(`/auth-teachers?id=${id}`),
  create: (data: any) => fetchFromAPI<any>('/auth-teachers', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/auth-teachers?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/auth-teachers?id=${id}`, 'DELETE'),
};

// Students
export const studentsAPI = {
  getAll: () => fetchFromAPI<any[]>('/students'),
  getById: (id: string) => fetchFromAPI<any>(`/students?id=${id}`),
  create: (data: any) => fetchFromAPI<any>('/students', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/students?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/students?id=${id}`, 'DELETE'),
};

// Auth Students
export const authStudentsAPI = {
  getAll: () => fetchFromAPI<any[]>('/auth-students'),
  getById: (id: string) => fetchFromAPI<any>(`/auth-students?id=${id}`),
  create: (data: any) => fetchFromAPI<any>('/auth-students', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/auth-students?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/auth-students?id=${id}`, 'DELETE'),
};

// Top Scorers
export const topScorersAPI = {
  getAll: () => fetchFromAPI<any[]>('/top-scorers'),
  update: (data: any[]) => fetchFromAPI<any>('/top-scorers', 'POST', data),
};

// Categories
export const categoriesAPI = {
  getAll: () => fetchFromAPI<any[]>('/categories'),
  update: (data: any[]) => fetchFromAPI<any>('/categories', 'POST', data),
};

// Years
export const yearsAPI = {
  getAll: () => fetchFromAPI<any[]>('/years'),
  update: (data: any[]) => fetchFromAPI<any>('/years', 'POST', data),
};

// Authentication
export const authAPI = {
  login: (email: string, password: string, role: 'teacher' | 'student' | 'principal') => 
    fetchFromAPI<any>('/auth/login', 'POST', { email, password, role }),
  logout: () => fetchFromAPI<any>('/auth/logout', 'POST'),
};

// About content
export const aboutAPI = {
  get: () => fetchFromAPI<any>('/about'),
  update: (data: any) => fetchFromAPI<any>('/about', 'POST', data),
};

// Homework
export const homeworkAPI = {
  getAll: () => fetchFromAPI<any[]>('/homework'),
  create: (data: any) => fetchFromAPI<any>('/homework', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/homework?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/homework?id=${id}`, 'DELETE'),
};

// Attendance
export const attendanceAPI = {
  getAll: () => fetchFromAPI<any[]>('/attendance'),
  create: (data: any) => fetchFromAPI<any>('/attendance', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/attendance?id=${id}`, 'PUT', data),
};

// Student reports
export const studentReportsAPI = {
  getAll: () => fetchFromAPI<any[]>('/student-reports'),
  create: (data: any) => fetchFromAPI<any>('/student-reports', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/student-reports?id=${id}`, 'PUT', data),
};

// Holidays
export const holidaysAPI = {
  getAll: () => fetchFromAPI<any[]>('/holidays'),
  create: (data: any) => fetchFromAPI<any>('/holidays', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/holidays?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/holidays?id=${id}`, 'DELETE'),
};

// Teacher profiles
export const teacherProfilesAPI = {
  getByEmail: (email: string) => fetchFromAPI<any>(`/teacher-profiles?email=${email}`),
  update: (email: string, data: any) => fetchFromAPI<any>(`/teacher-profiles?email=${email}`, 'PUT', data),
};

// Student profiles
export const studentProfilesAPI = {
  getByEmail: (email: string) => fetchFromAPI<any>(`/student-profiles?email=${email}`),
  update: (email: string, data: any) => fetchFromAPI<any>(`/student-profiles?email=${email}`, 'PUT', data),
};

// Fee records
export const feeRecordsAPI = {
  getAll: () => fetchFromAPI<any[]>('/fee-records'),
  create: (data: any) => fetchFromAPI<any>('/fee-records', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/fee-records?id=${id}`, 'PUT', data),
};

// Payment requests
export const paymentRequestsAPI = {
  getAll: () => fetchFromAPI<any[]>('/payment-requests'),
  create: (data: any) => fetchFromAPI<any>('/payment-requests', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/payment-requests?id=${id}`, 'PUT', data),
};

// Notifications
export const notificationsAPI = {
  getAll: () => fetchFromAPI<any[]>('/notifications'),
  create: (data: any) => fetchFromAPI<any>('/notifications', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/notifications?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/notifications?id=${id}`, 'DELETE'),
};

// Student notifications
export const studentNotificationsAPI = {
  getAll: () => fetchFromAPI<any[]>('/student-notifications'),
  create: (data: any) => fetchFromAPI<any>('/student-notifications', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/student-notifications?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/student-notifications?id=${id}`, 'DELETE'),
};

// Principal remarks
export const principalRemarksAPI = {
  getAll: () => fetchFromAPI<any[]>('/principal-remarks'),
  create: (data: any) => fetchFromAPI<any>('/principal-remarks', 'POST', data),
};

// Timetable
export const timetableAPI = {
  getByClass: (className: string) => fetchFromAPI<any>(`/timetable?class=${className}`),
  update: (className: string, data: any) => fetchFromAPI<any>(`/timetable?class=${className}`, 'PUT', data),
};

// Admissions
export const admissionsAPI = {
  getAll: () => fetchFromAPI<any[]>('/admissions'),
  create: (data: any) => fetchFromAPI<any>('/admissions', 'POST', data),
};

// Pricing
export const pricingAPI = {
  getAll: () => fetchFromAPI<any[]>('/pricing'),
  update: (data: any[]) => fetchFromAPI<any>('/pricing', 'POST', data),
};

// Gallery
export const galleryAPI = {
  getAll: () => fetchFromAPI<any[]>('/gallery'),
  create: (data: any) => fetchFromAPI<any>('/gallery', 'POST', data),
  update: (id: string, data: any) => fetchFromAPI<any>(`/gallery?id=${id}`, 'PUT', data),
  delete: (id: string) => fetchFromAPI<any>(`/gallery?id=${id}`, 'DELETE'),
};