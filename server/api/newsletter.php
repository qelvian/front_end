<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

$back = '/#site-footer';
require_post($back);
reject_bots($back);

$email = field('email', 254);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Check the address', 'Enter an email address like name@example.com.', ['email' => 'Enter an email address like name@example.com.'], $back);
}

$key = mb_strtolower($email);
$token = bin2hex(random_bytes(16));

try {
    if (!rate_limit_ok('newsletter')) {
        respond(429, false, 'Too many attempts', 'Please wait ten minutes and try again.', [], $back);
    }
    $added = with_json('subscribers.json', function (array &$all) use ($key, $email, $token) {
        if (isset($all[$key])) return false;
        $all[$key] = ['email' => $email, 'token' => $token, 'subscribed_at' => gmdate('c')];
        return true;
    });
} catch (Throwable $error) {
    error_log('Qelvian newsletter store failed: ' . $error->getMessage());
    store_failed($back);
}

if (!$added) {
    respond(409, false, 'Already subscribed', 'That address is already on the list, so there is nothing more to do.', [], $back);
}

$site = rtrim((string)config()['site_url'], '/');
send_mail(
    $email,
    'You are subscribed to the Qelvian newsletter',
    "Thanks for subscribing to the Qelvian newsletter.\n\n"
        . "To unsubscribe at any time, open this link:\n$site/unsubscribe?token=$token\n\n"
        . "Or paste this code on $site/unsubscribe:\n$token\n"
);

respond(200, true, 'Subscribed', "Thanks. $email is on the list. Every newsletter has an unsubscribe link.", [], '/');
