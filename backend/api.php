<?php
// Main API router
require_once 'config.php';

// Get the request path
$request_uri = $_SERVER['REQUEST_URI'];
$base_path = '/backend/api.php';
$path = str_replace($base_path, '', $request_uri);
$path = strtok($path, '?');

// Route the request to the appropriate handler
switch ($path) {
    // Teachers endpoints
    case '/teachers':
        require_once 'endpoints/teachers.php';
        break;
    
    // Auth Teachers endpoints
    case '/auth-teachers':
        require_once 'endpoints/auth_teachers.php';
        break;
    
    // Students endpoints
    case '/students':
        require_once 'endpoints/students.php';
        break;
    
    // Auth Students endpoints
    case '/auth-students':
        require_once 'endpoints/auth_students.php';
        break;
    
    // Top Scorers endpoints
    case '/top-scorers':
        require_once 'endpoints/top_scorers.php';
        break;
    
    // Categories endpoints
    case '/categories':
        require_once 'endpoints/categories.php';
        break;
    
    // Years endpoints
    case '/years':
        require_once 'endpoints/years.php';
        break;
    
    // About content endpoints
    case '/about':
        require_once 'endpoints/about.php';
        break;
    
    // Homework endpoints
    case '/homework':
        require_once 'endpoints/homework.php';
        break;
    
    // Attendance endpoints
    case '/attendance':
        require_once 'endpoints/attendance.php';
        break;
    
    // Student reports endpoints
    case '/student-reports':
        require_once 'endpoints/student_reports.php';
        break;
    
    // Holidays endpoints
    case '/holidays':
        require_once 'endpoints/holidays.php';
        break;
    
    // Teacher profiles endpoints
    case '/teacher-profiles':
        require_once 'endpoints/teacher_profiles.php';
        break;
    
    // Student profiles endpoints
    case '/student-profiles':
        require_once 'endpoints/student_profiles.php';
        break;
    
    // Fee records endpoints
    case '/fee-records':
        require_once 'endpoints/fee_records.php';
        break;
    
    // Payment requests endpoints
    case '/payment-requests':
        require_once 'endpoints/payment_requests.php';
        break;
    
    // Notifications endpoints
    case '/notifications':
        require_once 'endpoints/notifications.php';
        break;
    
    // Student notifications endpoints
    case '/student-notifications':
        require_once 'endpoints/student_notifications.php';
        break;
    
    // Principal remarks endpoints
    case '/principal-remarks':
        require_once 'endpoints/principal_remarks.php';
        break;
    
    // Timetable endpoints
    case '/timetable':
        require_once 'endpoints/timetable.php';
        break;
    
    // Admissions endpoints
    case '/admissions':
        require_once 'endpoints/admissions.php';
        break;
    
    // Pricing endpoints
    case '/pricing':
        require_once 'endpoints/pricing.php';
        break;
    
    // Gallery endpoints
    case '/gallery':
        require_once 'endpoints/gallery.php';
        break;
    
    // Authentication endpoints
    case '/auth/login':
        require_once 'endpoints/auth/login.php';
        break;
    
    case '/auth/logout':
        require_once 'endpoints/auth/logout.php';
        break;
    
    // Default - endpoint not found
    default:
        send_error_response('Endpoint not found', 404);
        break;
}