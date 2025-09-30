<?php
require_once __DIR__ . '/../config.php';

// Handle teacher data requests
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // Get all teachers or a specific teacher
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if ($id) {
            $result = supabase_request("/rest/v1/teachers?id=eq.$id", 'GET');
        } else {
            $result = supabase_request("/rest/v1/teachers", 'GET');
        }
        
        if ($result['status_code'] !== 200) {
            send_error_response('Failed to fetch teachers', 500);
        }
        
        send_json_response($result['response']);
        break;
        
    case 'POST':
        // Create a new teacher
        $data = get_request_data();
        
        if (!isset($data['name']) || !isset($data['email'])) {
            send_error_response('Name and email are required', 400);
        }
        
        $result = supabase_request("/rest/v1/teachers", 'POST', $data);
        
        if ($result['status_code'] !== 201) {
            send_error_response('Failed to create teacher', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Teacher created successfully']);
        break;
        
    case 'PUT':
        // Update an existing teacher
        $data = get_request_data();
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if (!$id) {
            send_error_response('Teacher ID is required', 400);
        }
        
        $data['updated_at'] = date('c');
        $result = supabase_request("/rest/v1/teachers?id=eq.$id", 'PATCH', $data);
        
        if ($result['status_code'] !== 204) {
            send_error_response('Failed to update teacher', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Teacher updated successfully']);
        break;
        
    case 'DELETE':
        // Delete a teacher
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        
        if (!$id) {
            send_error_response('Teacher ID is required', 400);
        }
        
        $result = supabase_request("/rest/v1/teachers?id=eq.$id", 'DELETE');
        
        if ($result['status_code'] !== 204) {
            send_error_response('Failed to delete teacher', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Teacher deleted successfully']);
        break;
        
    default:
        send_error_response('Method not allowed', 405);
        break;
}