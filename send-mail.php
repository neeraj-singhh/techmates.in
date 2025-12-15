<?php
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(403);
    exit;
}

// Sanitize input
$firstName = trim($_POST['firstName'] ?? '');
$lastName  = trim($_POST['lastName'] ?? '');
$email     = trim($_POST['email'] ?? '');
$phone     = trim($_POST['phone'] ?? '');
$company   = trim($_POST['company'] ?? '');
$service   = trim($_POST['service'] ?? '');
$message   = trim($_POST['message'] ?? '');

if (!$firstName || !$lastName || !$email || !$message) {
    echo "error";
    exit;
}

// Change this to your email
$to = "contact@techmates.in";

// Email subject
$subject = "New Contact Form Submission";

// Email body
$body = "
New Contact Request

Name: $firstName $lastName
Email: $email
Phone: $phone
Company: $company
Service: $service

Message:
$message
";

// Headers
$headers = "From: Website Contact <noreply@techmates.in>\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8";

// Send mail
if (mail($to, $subject, $body, $headers)) {
    echo "success";
} else {
    echo "error";
}
