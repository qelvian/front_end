<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

$back = '/unsubscribe';
require_post($back);

$token = strtolower(field('token', 64));
if (!preg_match('/^[a-f0-9]{32}$/', $token)) {
    respond(422, false, 'Check the code', 'That code does not look right. Copy it again from the newsletter email.', ['token' => 'Copy the code again from the email.'], $back);
}

try {
    if (!rate_limit_ok('unsubscribe')) {
        respond(429, false, 'Too many attempts', 'Please wait ten minutes and try again.', [], $back);
    }
    $removed = with_json('subscribers.json', function (array &$all) use ($token) {
        foreach ($all as $key => $subscriber) {
            if (hash_equals((string)$subscriber['token'], $token)) {
                unset($all[$key]);
                return true;
            }
        }
        return false;
    });
} catch (Throwable $error) {
    error_log('Qelvian unsubscribe failed: ' . $error->getMessage());
    store_failed($back);
}

if (!$removed) {
    respond(404, false, 'Not found', 'We could not find that subscription. It may already be removed, or the code may be mistyped.', [], $back);
}

respond(200, true, 'You are unsubscribed', 'Your address has been deleted from the newsletter list.', [], '/');
