<?php
// Supabase integration for backend
require_once 'vendor/autoload.php';

// Supabase configuration
$supabaseUrl = 'https://uozayicotvxfoyxbkcob.supabase.co';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvemF5aWNvdHZ4Zm95eGJrY29iIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTIwNjQ1OSwiZXhwIjoyMDc0NzgyNDU5fQ.mV0ySVQlcofGbnDv0D3yXmFkaz-LDqnAax9UrKe_JhE';

// Initialize Supabase client
function getSupabaseClient() {
    global $supabaseUrl, $supabaseKey;
    
    $client = new \GuzzleHttp\Client([
        'base_uri' => $supabaseUrl,
        'headers' => [
            'apikey' => $supabaseKey,
            'Authorization' => 'Bearer ' . $supabaseKey,
            'Content-Type' => 'application/json',
            'Prefer' => 'return=representation'
        ]
    ]);
    
    return $client;
}

// Helper functions for common operations
function fetchFromSupabase($table, $select = '*', $filters = []) {
    $client = getSupabaseClient();
    
    $url = "/rest/v1/$table?select=" . urlencode($select);
    
    foreach ($filters as $key => $value) {
        $url .= "&$key=eq.$value";
    }
    
    try {
        $response = $client->request('GET', $url);
        $data = json_decode($response->getBody()->getContents(), true);
        return ['success' => true, 'data' => $data];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

function insertToSupabase($table, $data) {
    $client = getSupabaseClient();
    
    try {
        $response = $client->request('POST', "/rest/v1/$table", [
            'json' => $data
        ]);
        $result = json_decode($response->getBody()->getContents(), true);
        return ['success' => true, 'data' => $result];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

function updateInSupabase($table, $id, $data) {
    $client = getSupabaseClient();
    
    try {
        $response = $client->request('PATCH', "/rest/v1/$table?id=eq.$id", [
            'json' => $data
        ]);
        $result = json_decode($response->getBody()->getContents(), true);
        return ['success' => true, 'data' => $result];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

function deleteFromSupabase($table, $id) {
    $client = getSupabaseClient();
    
    try {
        $response = $client->request('DELETE', "/rest/v1/$table?id=eq.$id");
        return ['success' => true];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

// Authentication functions
function signUpUser($email, $password, $userData) {
    $client = getSupabaseClient();
    
    try {
        // Create auth user
        $response = $client->request('POST', '/auth/v1/signup', [
            'json' => [
                'email' => $email,
                'password' => $password
            ]
        ]);
        
        $authData = json_decode($response->getBody()->getContents(), true);
        
        if (isset($authData['id'])) {
            // Create profile
            $profileData = [
                'id' => $authData['id'],
                'email' => $email,
                'role' => $userData['role'] ?? 'student'
            ];
            
            insertToSupabase('profiles', $profileData);
            
            // Create role-specific record
            if (($userData['role'] ?? '') === 'teacher') {
                insertToSupabase('teachers', [
                    'profile_id' => $authData['id'],
                    'name' => $userData['name'] ?? '',
                    'email' => $email,
                    'subject' => $userData['subject'] ?? '',
                    'qualification' => $userData['qualification'] ?? '',
                    'experience' => $userData['experience'] ?? 0
                ]);
            } else if (($userData['role'] ?? '') === 'student') {
                insertToSupabase('students', [
                    'profile_id' => $authData['id'],
                    'name' => $userData['name'] ?? '',
                    'email' => $email,
                    'grade' => $userData['grade'] ?? '',
                    'section' => $userData['section'] ?? '',
                    'roll_number' => $userData['roll_number'] ?? ''
                ]);
            }
            
            return ['success' => true, 'data' => $authData];
        }
        
        return ['success' => false, 'error' => 'Failed to create user'];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

function signInUser($email, $password) {
    $client = getSupabaseClient();
    
    try {
        $response = $client->request('POST', '/auth/v1/token?grant_type=password', [
            'json' => [
                'email' => $email,
                'password' => $password
            ]
        ]);
        
        $authData = json_decode($response->getBody()->getContents(), true);
        
        if (isset($authData['access_token'])) {
            // Get user profile
            $profileResponse = $client->request('GET', '/rest/v1/profiles?email=eq.' . urlencode($email), [
                'headers' => [
                    'Authorization' => 'Bearer ' . $authData['access_token']
                ]
            ]);
            
            $profileData = json_decode($profileResponse->getBody()->getContents(), true);
            
            if (!empty($profileData)) {
                $userData = $profileData[0];
                
                // Get role-specific data
                if ($userData['role'] === 'teacher') {
                    $teacherResponse = $client->request('GET', '/rest/v1/teachers?profile_id=eq.' . $userData['id'], [
                        'headers' => [
                            'Authorization' => 'Bearer ' . $authData['access_token']
                        ]
                    ]);
                    
                    $teacherData = json_decode($teacherResponse->getBody()->getContents(), true);
                    
                    if (!empty($teacherData)) {
                        $userData = array_merge($userData, $teacherData[0]);
                    }
                } else if ($userData['role'] === 'student') {
                    $studentResponse = $client->request('GET', '/rest/v1/students?profile_id=eq.' . $userData['id'], [
                        'headers' => [
                            'Authorization' => 'Bearer ' . $authData['access_token']
                        ]
                    ]);
                    
                    $studentData = json_decode($studentResponse->getBody()->getContents(), true);
                    
                    if (!empty($studentData)) {
                        $userData = array_merge($userData, $studentData[0]);
                    }
                }
                
                return [
                    'success' => true, 
                    'data' => [
                        'token' => $authData['access_token'],
                        'user' => $userData
                    ]
                ];
            }
        }
        
        return ['success' => false, 'error' => 'Invalid credentials'];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

// WebSocket helper function
function broadcastEvent($channel, $event, $payload) {
    global $supabaseUrl, $supabaseKey;
    
    $client = getSupabaseClient();
    
    try {
        $response = $client->request('POST', "$supabaseUrl/rest/v1/broadcast", [
            'headers' => [
                'apikey' => $supabaseKey,
                'Authorization' => 'Bearer ' . $supabaseKey,
                'Content-Type' => 'application/json'
            ],
            'json' => [
                'channel' => $channel,
                'event' => $event,
                'payload' => $payload
            ]
        ]);
        
        return ['success' => true];
    } catch (\Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}