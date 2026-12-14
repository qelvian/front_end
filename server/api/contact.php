<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

$back = '/#contact-form';
require_post($back);
reject_bots($back);

$plans = ['', 'starter', 'professional', 'enterprise'];
$input = [
    'name' => field('name', 120),
    'email' => field('email', 254),
    'organization' => field('organization', 160),
    'plan' => field('plan', 40),
    'message' => field('message', 5000),
];

$errors = [];
if ($input['name'] === '') $errors['name'] = 'Enter your full name.';
if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Enter a work email address like name@company.com.';
if ($input['organization'] === '') $errors['organization'] = 'Enter the name of your organization.';
if (!in_array($input['plan'], $plans, true)) $errors['plan'] = 'Choose one of the listed plans, or no preference.';
if (mb_strlen($input['message']) < 10) $errors['message'] = 'Tell us a little more, at least 10 characters.';
if (($_POST['consent'] ?? '') !== 'yes') $errors['consent'] = 'Tick the box so we may store your details to reply.';

if ($errors) {
    respond(422, false, 'Please check the form', 'Some fields need a second look.', $errors, $back);
}

try {
    if (!rate_limit_ok('contact')) {
        respond(429, false, 'Too many messages', 'You have sent several messages in a short time. Please wait ten minutes and try again.', [], $back);
    }
    $record = ['id' => bin2hex(random_bytes(8)), 'received_at' => gmdate('c')] + $input;
    $cutoff = time() - 86400 * (int)config()['retention_days'];
    with_json('submissions.json', function (array &$all) use ($record, $cutoff) {
        // Old messages are deleted as new ones arrive, as the Privacy Policy says.
        $all = array_values(array_filter($all, fn($r) => strtotime($r['received_at'] ?? '') > $cutoff));
        $all[] = $record;
    });
} catch (Throwable $error) {
    error_log('Qelvian contact store failed: ' . $error->getMessage());
    store_failed($back);
}

$planName = $input['plan'] !== '' ? ucfirst($input['plan']) : 'No preference';
$body = "New enquiry from the qelvian.net contact form\n\n"
    . "Name: {$input['name']}\nEmail: {$input['email']}\nOrganization: {$input['organization']}\n"
    . "Plan: $planName\nReceived: {$record['received_at']}\n\n{$input['message']}\n";
// The message is already stored, so a mail failure is logged but does not fail the request.
send_mail((string)config()['notify_email'], 'Qelvian enquiry from ' . clean_header($input['name']), $body, $input['email']);

respond(200, true, 'Message received', "Thanks, {$input['name']}. Your message is saved and we will reply to {$input['email']}.", [], '/');
