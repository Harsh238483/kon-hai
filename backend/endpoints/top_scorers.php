<?php
require_once __DIR__ . '/../config.php';

// Handle top scorers data requests
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        // Get all top scorers
        $result = supabase_request("/rest/v1/top_scorers", 'GET');
        
        if ($result['status_code'] !== 200) {
            send_error_response('Failed to fetch top scorers', 500);
        }
        
        send_json_response($result['response']);
        break;
        
    case 'POST':
        // Create or update top scorers
        $data = get_request_data();
        
        if (!is_array($data)) {
            send_error_response('Invalid data format', 400);
        }
        
        // Delete existing records first
        $delete_result = supabase_request("/rest/v1/top_scorers", 'DELETE');
        
        if ($delete_result['status_code'] !== 204) {
            send_error_response('Failed to update top scorers', 500);
        }
        
        // Insert new records
        $result = supabase_request("/rest/v1/top_scorers", 'POST', $data);
        
        if ($result['status_code'] !== 201) {
            send_error_response('Failed to create top scorers', 500);
        }
        
        send_json_response(['success' => true, 'message' => 'Top scorers updated successfully']);
        break;
        
    default:
        send_error_response('Method not allowed', 405);
        break;
}