import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { subscribe, publish } from '@/lib/realtime';
import { supabase } from '@/lib/supabase';

interface DataContextType {
  // Data states
  teachers: any[];
  students: any[];
  topScorers: any[];
  homework: any[];
  attendance: any[];
  feeRecords: any[];
  paymentRequests: any[];
  notifications: any[];
  studentNotifications: any[];
  timetable: any[];
  cookieConsent: any;
  
  // Loading states
  isLoading: boolean;
  loadingError: string | null;
  
  // Update methods
  updateTeachers: (newTeachers: any[]) => void;
  updateStudents: (newStudents: any[]) => void;
  updateTopScorers: (newTopScorers: any[]) => void;
  updateHomework: (newHomework: any[]) => void;
  updateAttendance: (newAttendance: any[]) => void;
  updateFeeRecords: (newFeeRecords: any[]) => void;
  updatePaymentRequests: (newPaymentRequests: any[]) => void;
  updateNotifications: (newNotifications: any[]) => void;
  updateStudentNotifications: (newStudentNotifications: any[]) => void;
  updateTimetable: (newTimetable: any[]) => void;
  updateCookieConsent: (newCookieConsent: any) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated, userRole } = useAuth();
  
  // Data states
  const [teachers, setTeachers] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [topScorers, setTopScorers] = useState<any[]>([]);
  const [homework, setHomework] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [feeRecords, setFeeRecords] = useState<any[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [studentNotifications, setStudentNotifications] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [cookieConsent, setCookieConsent] = useState<any>(null);
  
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  
  // Update methods
  const updateTeachers = (newTeachers: any[]) => {
    setTeachers(newTeachers);
    publish('teachers', newTeachers);
  };
  
  const updateStudents = (newStudents: any[]) => {
    setStudents(newStudents);
    publish('students', newStudents);
  };
  
  const updateHomework = (newHomework: any[]) => {
    setHomework(newHomework);
    publish('homework', newHomework);
  };
  
  const updateAttendance = (newAttendance: any[]) => {
    setAttendance(newAttendance);
    publish('attendance', newAttendance);
  };
  
  const updateFeeRecords = (newFeeRecords: any[]) => {
    setFeeRecords(newFeeRecords);
    publish('feeRecords', newFeeRecords);
  };
  
  const updatePaymentRequests = (newPaymentRequests: any[]) => {
    setPaymentRequests(newPaymentRequests);
    publish('paymentRequests', newPaymentRequests);
  };
  
  const updateTopScorers = (newTopScorers: any[]) => {
    setTopScorers(newTopScorers);
    publish('top_scorers', newTopScorers);
  };
  
  const updateNotifications = (newNotifications: any[]) => {
    setNotifications(newNotifications);
    publish('notifications', newNotifications);
  };
  
  const updateStudentNotifications = (newStudentNotifications: any[]) => {
    setStudentNotifications(newStudentNotifications);
    publish('student_notifications', newStudentNotifications);
  };
  
  const updateTimetable = (newTimetable: any[]) => {
    setTimetable(newTimetable);
    publish('timetable', newTimetable);
  };
  
  const updateCookieConsent = (newCookieConsent: any) => {
    setCookieConsent(newCookieConsent);
    publish('cookie_consent', newCookieConsent);
  };
  
  // Subscribe to real-time updates
  useEffect(() => {
    if (isAuthenticated) {
      // Set up subscriptions for Supabase realtime
      const unsubscribeTeachers = subscribe('teachers', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setTeachers(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setTeachers(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeStudents = subscribe('students', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setStudents(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setStudents(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeHomework = subscribe('homework', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setHomework(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setHomework(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeAttendance = subscribe('attendance', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setAttendance(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setAttendance(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeFeeRecords = subscribe('fee_records', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setFeeRecords(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setFeeRecords(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribePaymentRequests = subscribe('payment_requests', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setPaymentRequests(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setPaymentRequests(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeNotifications = subscribe('notifications', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setNotifications(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setNotifications(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeStudentNotifications = subscribe('student_notifications', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setStudentNotifications(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setStudentNotifications(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeTopScorers = subscribe('top_scorers', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setTopScorers(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setTopScorers(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeTimetable = subscribe('timetable', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setTimetable(prev => {
            const exists = prev.some(item => item.id === payload.data.id);
            if (exists) {
              return prev.map(item => item.id === payload.data.id ? payload.data : item);
            } else {
              return [...prev, payload.data];
            }
          });
        } else if (payload.type === 'DELETE') {
          setTimetable(prev => prev.filter(item => item.id !== payload.old.id));
        }
      });
      
      const unsubscribeCookieConsent = subscribe('cookie_consent', (payload: any) => {
        if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
          setCookieConsent(payload.data);
        }
      });
      
      // Clean up subscriptions
      return () => {
        unsubscribeTeachers();
        unsubscribeStudents();
        unsubscribeHomework();
        unsubscribeAttendance();
        unsubscribeFeeRecords();
        unsubscribePaymentRequests();
        unsubscribeNotifications();
        unsubscribeStudentNotifications();
        unsubscribeTopScorers();
        unsubscribeTimetable();
        unsubscribeCookieConsent();
      };
    }
  }, [isAuthenticated]);
  
  // Load initial data from API
  useEffect(() => {
    if (isAuthenticated) {
      setIsLoading(true);
      
      const fetchData = async () => {
        try {
          // Fetch data based on user role
          if (userRole === 'principal') {
            // Principal needs access to all data
            const [teachersRes, studentsRes, notificationsRes] = await Promise.all([
              fetch('/backend/api.php/teachers', { credentials: 'include' }),
              fetch('/backend/api.php/students', { credentials: 'include' }),
              fetch('/backend/api.php/notifications', { credentials: 'include' })
            ]);
            
            if (teachersRes.ok) {
              const data = await teachersRes.json();
              setTeachers(data.teachers || []);
            }
            
            if (studentsRes.ok) {
              const data = await studentsRes.json();
              setStudents(data.students || []);
            }
            
            if (notificationsRes.ok) {
              const data = await notificationsRes.json();
              setNotifications(data.notifications || []);
            }
          } else if (userRole === 'teacher') {
            // Teacher needs students, homework, attendance
            const [studentsRes, homeworkRes, attendanceRes] = await Promise.all([
              fetch('/backend/api.php/students', { credentials: 'include' }),
              fetch('/backend/api.php/homework', { credentials: 'include' }),
              fetch('/backend/api.php/attendance', { credentials: 'include' })
            ]);
            
            if (studentsRes.ok) {
              const data = await studentsRes.json();
              setStudents(data.students || []);
            }
            
            if (homeworkRes.ok) {
              const data = await homeworkRes.json();
              setHomework(data.homework || []);
            }
            
            if (attendanceRes.ok) {
              const data = await attendanceRes.json();
              setAttendance(data.attendance || []);
            }
          } else if (userRole === 'student') {
            // Student needs homework, timetable, fee records
            const [homeworkRes, timetableRes, feeRecordsRes, paymentRequestsRes] = await Promise.all([
              fetch('/backend/api.php/homework', { credentials: 'include' }),
              fetch('/backend/api.php/timetable', { credentials: 'include' }),
              fetch('/backend/api.php/fee-records', { credentials: 'include' }),
              fetch('/backend/api.php/payment-requests', { credentials: 'include' })
            ]);
            
            if (homeworkRes.ok) {
              const data = await homeworkRes.json();
              setHomework(data.homework || []);
            }
            
            if (timetableRes.ok) {
              const data = await timetableRes.json();
              setTimetable(data.timetable || []);
            }
            
            if (feeRecordsRes.ok) {
              const data = await feeRecordsRes.json();
              setFeeRecords(data.feeRecords || []);
            }
            
            if (paymentRequestsRes.ok) {
              const data = await paymentRequestsRes.json();
              setPaymentRequests(data.paymentRequests || []);
            }
          }
          
          setIsLoading(false);
        } catch (error) {
          console.error('Error loading data:', error);
          setLoadingError('Failed to load application data. Please refresh the page.');
          setIsLoading(false);
        }
      };
      
      fetchData();
    }
  }, [isAuthenticated, userRole]);
  
  const value = {
    // Data states
    teachers,
    students,
    topScorers,
    homework,
    attendance,
    feeRecords,
    paymentRequests,
    notifications,
    studentNotifications,
    timetable,
    cookieConsent,
    
    // Loading states
    isLoading,
    loadingError,
    
    // Update methods
    updateTeachers,
    updateStudents,
    updateTopScorers,
    updateHomework,
    updateAttendance,
    updateFeeRecords,
    updatePaymentRequests,
    updateNotifications,
    updateStudentNotifications,
    updateTimetable,
    updateCookieConsent
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};