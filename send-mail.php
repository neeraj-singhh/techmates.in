<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed.'
    ]);
    exit;
}

/**
 * Strip CR/LF characters to prevent email header injection.
 */
function clean_header_value(string $value): string {
    return trim(str_replace(["\r", "\n"], ' ', $value));
}

function clean_text(string $value, int $maxLength = 2000): string {
    $trimmed = trim(strip_tags($value));
    return function_exists('mb_substr') ? mb_substr($trimmed, 0, $maxLength) : substr($trimmed, 0, $maxLength);
}

function post_string(string $key): string {
    return (isset($_POST[$key]) && is_string($_POST[$key])) ? $_POST[$key] : '';
}

$firstName = clean_text(post_string('firstName'), 100);
$lastName  = clean_text(post_string('lastName'), 100);
$email     = clean_header_value(post_string('email'));
$phone     = clean_text(post_string('phone'), 30);
$company   = clean_text(post_string('company'), 150);
$service   = clean_text(post_string('service'), 120);
$message   = clean_text(post_string('message'), 4000);

if ($firstName === '' || $lastName === '' || $email === '' || $message === '') {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please fill in all required fields.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide a valid email address.'
    ]);
    exit;
}

// Destination mailbox (configure server mail/SMTP transport on host)
$to = 'contact@techmates.in';
$subject = 'New Contact Form Submission — ' . clean_header_value($firstName . ' ' . $lastName);

$bodyLines = [
    'New Contact Request via techmates.in',
    '--------------------------------------',
    "Name: {$firstName} {$lastName}",
    "Email: {$email}",
    'Phone: ' . ($phone !== '' ? $phone : 'Not provided'),
    'Company: ' . ($company !== '' ? $company : 'Not provided'),
    'Service: ' . ($service !== '' ? $service : 'Not specified'),
    '',
    'Message:',
    $message,
];
$body = implode("\r\n", $bodyLines);

$headers = [
    'From: Website Contact <noreply@techmates.in>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    echo json_encode([
        'success' => true,
        'message' => 'Thank you. Your message has been sent successfully.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Mail server could not send your message. Please email contact@techmates.in directly.'
    ]);
}
