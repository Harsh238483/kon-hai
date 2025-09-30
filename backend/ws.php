<?php
// WebSocket server for real-time synchronization
require_once __DIR__ . '/config.php';

// Set unlimited execution time for the WebSocket server
set_time_limit(0);

// Disable output buffering
ob_implicit_flush(1);
ob_end_flush();

// WebSocket protocol constants
define('WS_GUID', '258EAFA5-E914-47DA-95CA-C5AB0DC85B11');
define('WS_OPCODE_TEXT', 0x1);
define('WS_OPCODE_CLOSE', 0x8);

// Store active connections
$clients = [];

// Start the WebSocket server
$server = socket_create(AF_INET, SOCK_STREAM, SOL_TCP);
socket_set_option($server, SOL_SOCKET, SO_REUSEADDR, 1);
socket_bind($server, '0.0.0.0', 8080);
socket_listen($server);

// Add the server socket to the clients array
$clients[] = $server;

echo "WebSocket server started on port 8080\n";

// Main server loop
while (true) {
    // Create a copy of the clients array for socket_select
    $read = $clients;
    $write = $except = null;
    
    // Wait for activity on any socket
    if (socket_select($read, $write, $except, null) < 1) {
        continue;
    }
    
    // Check if there's a new connection
    if (in_array($server, $read)) {
        // Accept the new connection
        $client = socket_accept($server);
        
        // Perform WebSocket handshake
        $headers = '';
        while (true) {
            $line = socket_read($client, 2048, PHP_NORMAL_READ);
            $headers .= $line;
            
            if ($line == "\r\n" || $line == false) {
                break;
            }
        }
        
        // Extract the WebSocket key
        preg_match('/Sec-WebSocket-Key:\s(.*)\r\n/', $headers, $matches);
        
        if (isset($matches[1])) {
            $key = $matches[1];
            $accept = base64_encode(sha1($key . WS_GUID, true));
            
            // Send the WebSocket handshake response
            $response = "HTTP/1.1 101 Switching Protocols\r\n";
            $response .= "Upgrade: websocket\r\n";
            $response .= "Connection: Upgrade\r\n";
            $response .= "Sec-WebSocket-Accept: $accept\r\n\r\n";
            
            socket_write($client, $response);
            
            // Add the new client to the clients array
            $clients[] = $client;
        }
        
        // Remove the server socket from the read array
        $key = array_search($server, $read);
        unset($read[$key]);
    }
    
    // Process data from existing clients
    foreach ($read as $client) {
        // Read the WebSocket frame
        $data = socket_read($client, 2048);
        
        if ($data === false || $data === '') {
            // Client disconnected
            $key = array_search($client, $clients);
            unset($clients[$key]);
            socket_close($client);
            continue;
        }
        
        // Decode the WebSocket frame
        $frame = decodeWebSocketFrame($data);
        
        if ($frame['opcode'] == WS_OPCODE_CLOSE) {
            // Client sent a close frame
            $key = array_search($client, $clients);
            unset($clients[$key]);
            socket_close($client);
            continue;
        }
        
        if ($frame['opcode'] == WS_OPCODE_TEXT) {
            // Process the message
            $message = $frame['payload'];
            
            // Broadcast the message to all clients except the sender
            foreach ($clients as $recipient) {
                if ($recipient != $server && $recipient != $client) {
                    $encodedMessage = encodeWebSocketFrame($message, WS_OPCODE_TEXT);
                    socket_write($recipient, $encodedMessage);
                }
            }
        }
    }
}

// Decode a WebSocket frame
function decodeWebSocketFrame($data) {
    $frame = [];
    
    // Get the first byte
    $firstByte = ord($data[0]);
    $frame['fin'] = ($firstByte & 0x80) == 0x80;
    $frame['opcode'] = $firstByte & 0x0F;
    
    // Get the second byte
    $secondByte = ord($data[1]);
    $frame['mask'] = ($secondByte & 0x80) == 0x80;
    $frame['length'] = $secondByte & 0x7F;
    
    // Get the extended length if needed
    $offset = 2;
    if ($frame['length'] == 126) {
        $frame['length'] = unpack('n', substr($data, $offset, 2))[1];
        $offset += 2;
    } elseif ($frame['length'] == 127) {
        $frame['length'] = unpack('J', substr($data, $offset, 8))[1];
        $offset += 8;
    }
    
    // Get the masking key if the frame is masked
    if ($frame['mask']) {
        $frame['mask_key'] = substr($data, $offset, 4);
        $offset += 4;
    }
    
    // Get the payload
    $frame['payload'] = substr($data, $offset, $frame['length']);
    
    // Unmask the payload if needed
    if ($frame['mask']) {
        $frame['payload'] = unmaskWebSocketPayload($frame['payload'], $frame['mask_key']);
    }
    
    return $frame;
}

// Unmask a WebSocket payload
function unmaskWebSocketPayload($payload, $maskKey) {
    $unmasked = '';
    $payloadLength = strlen($payload);
    
    for ($i = 0; $i < $payloadLength; $i++) {
        $unmasked .= $payload[$i] ^ $maskKey[$i % 4];
    }
    
    return $unmasked;
}

// Encode a WebSocket frame
function encodeWebSocketFrame($payload, $opcode) {
    $frame = '';
    
    // Set the first byte (FIN + opcode)
    $frame .= chr(0x80 | $opcode);
    
    // Set the second byte (no mask + payload length)
    $payloadLength = strlen($payload);
    
    if ($payloadLength <= 125) {
        $frame .= chr($payloadLength);
    } elseif ($payloadLength <= 65535) {
        $frame .= chr(126) . pack('n', $payloadLength);
    } else {
        $frame .= chr(127) . pack('J', $payloadLength);
    }
    
    // Add the payload
    $frame .= $payload;
    
    return $frame;
}