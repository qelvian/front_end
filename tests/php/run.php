<?php
declare(strict_types=1);
/*
 * Tests for the form handlers. Runs the real endpoints under `php -S` with a temporary
 * private folder, and rewrites its config.php between cases.
 * Usage: php tests/php/run.php
 */

$root = dirname(__DIR__, 2);
$private = $root . '/tests/.tmp/php-private';
$port = 8765;
$failures = 0;
$count = 0;

function reset_private(string $dir, array $config = []): void
{
    if (is_dir($dir)) {
        foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f) {
            $f->isDir() ? rmdir($f->getPathname()) : unlink($f->getPathname());
        }
    } else {
        mkdir($dir, 0700, true);
    }
    $config += ['salt' => 'test-salt', 'mail_mode' => 'log', 'notify_email' => 'owner@example.test'];
    file_put_contents("$dir/config.php", '<?php return ' . var_export($config, true) . ';');
}

function post(string $path, array $fields, bool $json = true, string $method = 'POST'): array
{
    global $port;
    $ch = curl_init("http://127.0.0.1:$port$path");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $json ? ['Accept: application/json'] : ['Accept: text/html'],
    ]);
    if ($method === 'POST') curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($fields));
    $body = (string)curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $type = (string)curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    curl_close($ch);
    return ['status' => $status, 'body' => $body, 'json' => json_decode($body, true), 'type' => $type];
}

function check(string $name, bool $pass, string $detail = ''): void
{
    global $failures, $count;
    $count++;
    if ($pass) {
        echo "  ok   $name\n";
    } else {
        $failures++;
        echo "  FAIL $name" . ($detail ? "\n       $detail" : '') . "\n";
    }
}

function stored(string $dir, string $file): array
{
    $path = "$dir/store/$file";
    return is_file($path) ? (json_decode((string)file_get_contents($path), true) ?: []) : [];
}

$valid = [
    'name' => 'Test Person',
    'email' => 'test@example.test',
    'organization' => 'Example Org',
    'plan' => 'professional',
    'message' => 'We want to map our departments and contracts.',
    'consent' => 'yes',
    'company_site' => '',
];

reset_private($private);
$server = proc_open(
    [PHP_BINARY, '-S', "127.0.0.1:$port", '-t', "$root/server"],
    [0 => ['pipe', 'r'], 1 => ['file', $root . '/tests/.tmp/php-server.log', 'w'], 2 => ['file', $root . '/tests/.tmp/php-server.log', 'a']],
    $pipes,
    null,
    array_merge(getenv(), ['QELVIAN_PRIVATE_DIR' => $private])
);
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

try {
    echo "contact.php\n";
    reset_private($private);
    $r = post('/api/contact.php', $valid);
    check('valid message is accepted', $r['status'] === 200 && $r['json']['ok'] === true, $r['body']);
    check('valid message is stored', count(stored($private, 'submissions.json')) === 1);
    check('owner email is attempted', str_contains((string)@file_get_contents("$private/store/outbox.log"), 'owner@example.test'));
    check('success names the reply address', str_contains($r['json']['message'], 'test@example.test'));

    $r = post('/api/contact.php', ['name' => '', 'email' => 'nope', 'organization' => '', 'plan' => 'gold', 'message' => 'hi']);
    check('invalid fields are rejected', $r['status'] === 422 && $r['json']['ok'] === false);
    check('every bad field is named', array_keys($r['json']['errors']) == ['name', 'email', 'organization', 'plan', 'message', 'consent'], json_encode($r['json']['errors']));
    check('invalid message is not stored', count(stored($private, 'submissions.json')) === 1);

    $r = post('/api/contact.php', ['company_site' => 'http://spam.test'] + $valid);
    check('honeypot is rejected', $r['status'] === 422 && $r['json']['ok'] === false);
    check('honeypot is not stored', count(stored($private, 'submissions.json')) === 1);

    $r = post('/api/contact.php', $valid, false);
    check('plain post gets an HTML page', $r['status'] === 200 && str_contains($r['type'], 'text/html') && str_contains($r['body'], 'Message received'));

    $r = post('/api/contact.php', [], true, 'GET');
    check('GET is refused', $r['status'] === 405);

    reset_private($private, ['rate_limit' => ['contact' => [2, 600]]]);
    post('/api/contact.php', $valid);
    post('/api/contact.php', $valid);
    $r = post('/api/contact.php', $valid);
    check('rate limit stops the third post', $r['status'] === 429 && $r['json']['ok'] === false);
    check('rate limited post is not stored', count(stored($private, 'submissions.json')) === 2);
    $limits = (string)file_get_contents("$private/store/ratelimits.json");
    check('rate limit keeps no raw IP address', !str_contains($limits, '127.0.0.1'));

    reset_private($private, ['mail_mode' => 'fail']);
    $r = post('/api/contact.php', $valid);
    check('mail failure still shows success', $r['status'] === 200 && $r['json']['ok'] === true);
    check('mail failure still stores the message', count(stored($private, 'submissions.json')) === 1);
    check('mail failure is logged', str_contains((string)@file_get_contents("$private/store/mail.log"), 'failed'));

    reset_private($private, ['notify_email' => '']);
    $r = post('/api/contact.php', $valid);
    check('missing owner address still stores and succeeds', $r['json']['ok'] === true && count(stored($private, 'submissions.json')) === 1);
    check('missing owner address is logged', str_contains((string)@file_get_contents("$private/store/mail.log"), 'no valid recipient'));

    reset_private($private, ['store_dir' => "$private/blocker-file/store"]);
    file_put_contents("$private/blocker-file", 'not a folder');
    $r = post('/api/contact.php', $valid);
    check('store failure is reported, not success', $r['status'] === 500 && $r['json']['ok'] === false, $r['body']);

    reset_private($private, ['retention_days' => 1]);
    mkdir("$private/store");
    file_put_contents("$private/store/submissions.json", json_encode([['received_at' => gmdate('c', time() - 3 * 86400), 'name' => 'Old']]));
    post('/api/contact.php', $valid);
    $all = stored($private, 'submissions.json');
    check('messages past the retention period are deleted', count($all) === 1 && $all[0]['name'] === 'Test Person');

    echo "newsletter.php\n";
    reset_private($private);
    $r = post('/api/newsletter.php', ['email' => 'reader@example.test']);
    check('valid address is subscribed', $r['status'] === 200 && $r['json']['ok'] === true);
    $subs = stored($private, 'subscribers.json');
    check('subscriber is stored with a token', isset($subs['reader@example.test']) && strlen($subs['reader@example.test']['token']) === 32);
    $outbox = (string)@file_get_contents("$private/store/outbox.log");
    check('confirmation email carries the unsubscribe link', str_contains($outbox, '/unsubscribe?token=' . $subs['reader@example.test']['token']));

    $r = post('/api/newsletter.php', ['email' => 'Reader@Example.test']);
    check('duplicate is refused politely', $r['status'] === 409 && str_contains($r['json']['message'], 'already on the list'));
    check('duplicate is not stored twice', count(stored($private, 'subscribers.json')) === 1);

    $r = post('/api/newsletter.php', ['email' => 'not-an-email']);
    check('invalid address is rejected', $r['status'] === 422 && isset($r['json']['errors']['email']));

    $r = post('/api/newsletter.php', ['email' => 'bot@example.test', 'company_site' => 'x']);
    check('honeypot is rejected', $r['status'] === 422 && count(stored($private, 'subscribers.json')) === 1);

    reset_private($private, ['rate_limit' => ['newsletter' => [1, 600]]]);
    post('/api/newsletter.php', ['email' => 'one@example.test']);
    $r = post('/api/newsletter.php', ['email' => 'two@example.test']);
    check('rate limit applies', $r['status'] === 429 && count(stored($private, 'subscribers.json')) === 1);

    reset_private($private, ['mail_mode' => 'fail']);
    $r = post('/api/newsletter.php', ['email' => 'reader@example.test']);
    check('mail failure still subscribes', $r['json']['ok'] === true && count(stored($private, 'subscribers.json')) === 1);
    check('mail failure is logged', str_contains((string)@file_get_contents("$private/store/mail.log"), 'failed'));

    reset_private($private, ['store_dir' => "$private/blocker-file/store"]);
    file_put_contents("$private/blocker-file", 'not a folder');
    $r = post('/api/newsletter.php', ['email' => 'reader@example.test']);
    check('store failure never shows success', $r['status'] === 500 && $r['json']['ok'] === false);

    echo "unsubscribe.php\n";
    reset_private($private);
    post('/api/newsletter.php', ['email' => 'reader@example.test']);
    $token = stored($private, 'subscribers.json')['reader@example.test']['token'];
    $r = post('/api/unsubscribe.php', ['token' => 'zzz']);
    check('malformed code is rejected', $r['status'] === 422);
    $r = post('/api/unsubscribe.php', ['token' => str_repeat('a', 32)]);
    check('unknown code is reported', $r['status'] === 404 && $r['json']['ok'] === false);
    $r = post('/api/unsubscribe.php', ['token' => $token]);
    check('valid code unsubscribes', $r['status'] === 200 && $r['json']['ok'] === true);
    check('address is deleted', stored($private, 'subscribers.json') === []);
    $r = post('/api/unsubscribe.php', ['token' => $token]);
    check('second use is reported as not found', $r['status'] === 404);
    $r = post('/api/unsubscribe.php', ['token' => $token], false);
    check('plain post gets an HTML page', str_contains($r['type'], 'text/html') && str_contains($r['body'], 'Not found'));
} finally {
    proc_terminate($server);
    reset_private($private);
}

echo "\n$count checks, $failures failed\n";
exit($failures ? 1 : 0);
