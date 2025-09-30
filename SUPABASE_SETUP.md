# Supabase Integration Setup

This document provides instructions for setting up the Supabase integration for the School Masters application.

## Configuration

The application is configured to use Supabase for data storage, authentication, and real-time updates. The following files have been created or modified:

- `src/lib/supabase.ts` - Supabase client configuration
- `database/supabase_schema.sql` - SQL schema for Supabase tables and RLS policies
- `backend/supabase.php` - Backend API integration with Supabase
- `src/contexts/DataContext.tsx` - Updated to use Supabase data
- `src/contexts/AuthContext.tsx` - Updated to use Supabase authentication
- `src/lib/realtime.ts` - Updated to use Supabase real-time functionality

## Setup Instructions

1. **Create a Supabase Project**:
   - Go to [Supabase](https://supabase.com/) and create a new project
   - Note your project URL and API keys

2. **Run the SQL Schema**:
   - Navigate to the SQL Editor in your Supabase dashboard
   - Copy the contents of `database/supabase_schema.sql`
   - Run the SQL to create all necessary tables and RLS policies

3. **Configure Environment Variables**:
   - Update the Supabase URL and API keys in the application if needed
   - Client-side: `src/lib/supabase.ts`
   - Server-side: `backend/supabase.php`

4. **Test Authentication**:
   - The application now uses Supabase authentication
   - Users can sign up and sign in with email and password
   - User profiles are stored in the `profiles` table

5. **Real-time Updates**:
   - All tables are configured for real-time updates
   - The application subscribes to changes in the database
   - Updates are automatically reflected in the UI

## Security

- Row Level Security (RLS) policies are implemented for all tables
- The service role key is used only in the backend for secure operations
- The anonymous key is used for client-side operations with appropriate restrictions

## Troubleshooting

If you encounter issues:
1. Check the browser console for errors
2. Verify that the Supabase project is properly configured
3. Ensure that the SQL schema has been executed successfully
4. Check that the API keys are correctly set in the application