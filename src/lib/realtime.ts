// Real-time synchronization utility using Supabase
import { supabase } from './supabase';

// Event listeners for different data types
const listeners: Record<string, Function[]> = {};

// Tables to subscribe to
const TABLES = [
  'teachers',
  'students',
  'top_scorers',
  'homework',
  'attendance',
  'fee_records',
  'payment_requests',
  'notifications',
  'student_notifications',
  'timetable',
  'cookie_consent'
];

// Initialize Supabase realtime subscriptions
export function initializeRealtime() {
  console.log('Initializing Supabase realtime subscriptions');
  
  // Subscribe to all tables
  const subscription = supabase
    .channel('schema-db-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
      },
      (payload) => {
        const { table, new: newRecord, old: oldRecord, eventType } = payload;
        
        // Notify all listeners for this table
        if (listeners[table]) {
          listeners[table].forEach(callback => 
            callback({ 
              type: eventType, 
              data: newRecord || oldRecord,
              old: oldRecord
            })
          );
        }
      }
    )
    .subscribe((status) => {
      console.log('Supabase realtime status:', status);
      
      if (status === 'SUBSCRIPTION_ERROR') {
        console.error('Supabase realtime subscription error');
        
        // Attempt to reconnect after a delay
        setTimeout(() => {
          initializeRealtime();
        }, 3000);
      }
    });
  
  // Return unsubscribe function
  return () => {
    subscription.unsubscribe();
  };
}

// Subscribe to real-time updates for a specific data type
export function subscribe(dataType: string, callback: Function) {
  if (!listeners[dataType]) {
    listeners[dataType] = [];
  }
  
  listeners[dataType].push(callback);
  
  // Return unsubscribe function
  return () => {
    if (listeners[dataType]) {
      listeners[dataType] = listeners[dataType].filter(cb => cb !== callback);
    }
  };
}

// Publish an update to a table
export function publish(dataType: string, data: any) {
  // For Supabase, we don't need to publish directly as changes are automatically
  // broadcast through the realtime subscription. Instead, we update the database.
  
  // This function is kept for API compatibility with the previous implementation
  console.log(`Publishing update to ${dataType}:`, data);
  
  // If the data has an id, update it, otherwise insert it
  if (data.id) {
    supabase
      .from(dataType)
      .update(data)
      .eq('id', data.id)
      .then(({ error }) => {
        if (error) {
          console.error(`Error updating ${dataType}:`, error);
        }
      });
  } else {
    supabase
      .from(dataType)
      .insert(data)
      .then(({ error }) => {
        if (error) {
          console.error(`Error inserting into ${dataType}:`, error);
        }
      });
  }
}

// Initialize the real-time connection when the module is imported
const unsubscribe = initializeRealtime();

// Clean up subscription when the app is unmounted
window.addEventListener('beforeunload', () => {
  unsubscribe();
});