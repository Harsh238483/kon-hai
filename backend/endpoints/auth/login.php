<?php
require_once __DIR__ . '/../../config.php';

// Handle login requests
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = get_request_data();
    
    if (!isset($data['email']) || !isset($data['password']) || !isset($data['role'])) {
        send_error_response('Email, password, and role are required', 400);
    }
    
    $email = $data['email'];
    $password = $data['password'];
    $role = $data['role'];
    
    // Determine which table to query based on role
    $table = '';
    switch ($role) {
        case 'teacher':
            $table = 'auth_teachers';
            break;
        case 'student':
            $table = 'auth_students';
            break;
        case 'principal':
            // For principal, we'll do a direct check since there's only one
            if ($email === 'principal.1025@gmail.com' && $password === 'admin123') {
                send_json_response([
                    'success' => true,
                    'user' => [
                        'email' => 'principal.1025@gmail.com',
                        'role' => 'principal'
                    ]
                ]);
            } else {
                send_error_response('Invalid credentials', 401);
            }
            break;
        default:
            send_error_response('Invalid role', 400);
    }
    
    // Query the database for the user
    $result = supabase_request("/rest/v1/$table?email=eq.$email", 'GET');
    
    if ($result['status_code'] !== 200 || empty($result['response'])) {
        send_error_response('User not found', 404);
    }
    
    $user = $result['response'][0];
    
    // Verify password (in a real app, you'd use password_verify with hashed passwords)
    if ($password !== $user['password']) {
        send_error_response('Invalid credentials', 401);
    }
    
    // Get the full user data from the related table
    $user_id = $user['id'];
    $related_table = $role === 'teacher' ? 'teachers' : 'students';
    $related_id_field = $role === 'teacher' ? 'teacher_id' : 'student_id';
    
    $related_result = supabase_request("/rest/v1/$related_table?id=eq.$user[$related_id_field]", 'GET');
    
    if ($related_result['status_code'] !== 200 || empty($related_result['response'])) {
        send_error_response('User details not found', 404);
    }
    
    $user_details = $related_result['response'][0];
    
    // Return success response with user data
    send_json_response([
        'success' => true,
        'user' => array_merge($user, $user_details, ['role' => $role])
    ]);
} else {
    send_error_response('Method not allowed', 405);
}