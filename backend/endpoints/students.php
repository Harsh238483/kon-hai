<?php
require_once __DIR__ . '/../config.php';

// Handle student data requests
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // Get all students or a specific student
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if ($id) {
            $result = supabase_request("/rest/v1/students?id=eq.$id", 'GET');
        } else {
            $result = supabase_request("/rest/v1/students", 'GET');
        }
        
        if ($result['status_code'] !== 200) {
            send_error_response('Failed to fetch students', 500);
        }
        
        send_json_response($result['response']);
        break;
        
    case 'POST':
        // Create a new student
        $data = get_request_data();
        
        if (!isset($data['name'])) {
            send_error_response('Name is required', 400);
        }
        
        $result = supabase_request("/rest/v1/students", 'POST', $data);
        
        if ($result['status_code'] !== 201) {
            send_error_response('Failed to create student', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Student created successfully']);
        break;
        
    case 'PUT':
        // Update an existing student
        $data = get_request_data();
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if (!$id) {
            send_error_response('Student ID is required', 400);
        }
        
        $data['updated_at'] = date('c');
        $result = supabase_request("/rest/v1/students?id=eq.$id", 'PATCH', $data);
        
        if ($result['status_code'] !== 204) {
            send_error_response('Failed to update student', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Student updated successfully']);
        break;
        
    case 'DELETE':
        // Delete a student
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if (!$id) {
            send_error_response('Student ID is required', 400);
        }
        
        $result = supabase_request("/rest/v1/students?id=eq.$id", 'DELETE');
        
        if ($result['status_code'] !== 204) {
            send_error_response('Failed to delete student', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Student deleted successfully']);
        break;
        
    default:
        send_error_response('Method not allowed', 405);
        break;
}