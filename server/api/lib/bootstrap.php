<?php
declare(strict_types=1);

/*
 * Shared helpers for the three form endpoints. Nothing here is reachable from the web:
 * api/lib is denied in .htaccess.
 *
 * Private data (config.php and the store folder) lives outside the document root when
 * the host allows it, in ../qelvian-private next to public_html. Otherwise it falls back
 * to api/private, which has its own deny-all .htaccess.
 */

const QELVIAN_DEFAULTS = [
    'notify_email' => '',
    'from_email' => '',
    'salt' => '',
    'site_url' => 'https://qelvian.net',
    'mail_mode' => 'mail',          // mail | log | fail (log and fail are for testing)
    'retention_days' => 730,         // contact messages are deleted after this
    'rate_limit' => [
        'contact' => [5, 600],       // at most 5 posts per 10 minutes per connection
        'newsletter' => [5, 600],
        'unsubscribe' => [10, 600],
    ],
];

function private_dir(): string
{
    $env = getenv('QELVIAN_PRIVATE_DIR');
    if ($env) return rtrim($env, '/\\');
    $docRoot = rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? ''), '/\\');
    $outside = dirname($docRoot) . '/qelvian-private';
    if ($docRoot !== '' && is_dir($outside)) return $outside;
    return dirname(__DIR__) . '/private';
}

function config(): array
{
    static $config = null;
    if ($config !== null) return $config;
    $file = private_dir() . '/config.php';
    $own = is_file($file) ? (array)(include $file) : [];
    $config = array_replace_recursive(QELVIAN_DEFAULTS, $own);
    return $config;
}

function store_path(string $name): string
{
    $dir = config()['store_dir'] ?? (private_dir() . '/store');
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException('Store folder cannot be created');
    }
    return $dir . '/' . $name;
}

/** Opens a JSON file under an exclusive lock, lets $change edit it, and writes it back. */
function with_json(string $name, callable $change)
{
    $path = store_path($name);
    $handle = @fopen($path, 'c+');
    if (!$handle) throw new RuntimeException("Cannot open $name");
    try {
        if (!flock($handle, LOCK_EX)) throw new RuntimeException("Cannot lock $name");
        $raw = stream_get_contents($handle);
        $data = $raw ? json_decode($raw, true) : [];
        if (!is_array($data)) $data = [];
        $result = $change($data);
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if (!ftruncate($handle, 0) || !rewind($handle) || fwrite($handle, $json) === false || !fflush($handle)) {
            throw new RuntimeException("Cannot write $name");
        }
        return $result;
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

function client_key(): string
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    return hash_hmac('sha256', $ip, (string)config()['salt']);
}

/** True when this connection may post again. Counts are kept for 24 hours at most. */
function rate_limit_ok(string $bucket): bool
{
    [$max, $window] = config()['rate_limit'][$bucket] ?? [5, 600];
    $now = time();
    $key = client_key();
    return with_json('ratelimits.json', function (array &$data) use ($bucket, $max, $window, $now, $key) {
        foreach ($data as $b => $clients) {
            foreach ($clients as $k => $times) {
                $data[$b][$k] = array_values(array_filter($times, fn($t) => $t > $now - 86400));
                if (!$data[$b][$k]) unset($data[$b][$k]);
            }
        }
        $recent = array_filter($data[$bucket][$key] ?? [], fn($t) => $t > $now - $window);
        if (count($recent) >= $max) return false;
        $data[$bucket][$key][] = $now;
        return true;
    });
}

function log_mail_problem(string $what): void
{
    try {
        @file_put_contents(store_path('mail.log'), gmdate('c') . ' ' . $what . "\n", FILE_APPEND | LOCK_EX);
    } catch (Throwable) {
        error_log('Qelvian mail: ' . $what);
    }
}

function clean_header(string $value): string
{
    return trim(preg_replace('/[\r\n]+/', ' ', $value));
}

/** Tries to send a plain-text email. Never throws; failures are logged. */
function send_mail(string $to, string $subject, string $body, string $replyTo = ''): bool
{
    $config = config();
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
        log_mail_problem("not sent ($subject): no valid recipient configured");
        return false;
    }
    $headers = ['Content-Type: text/plain; charset=utf-8'];
    if ($config['from_email']) $headers[] = 'From: Qelvian <' . clean_header($config['from_email']) . '>';
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . clean_header($replyTo);

    $mode = $config['mail_mode'];
    if ($mode === 'log') {
        @file_put_contents(store_path('outbox.log'), "To: $to\nSubject: $subject\n\n$body\n----\n", FILE_APPEND | LOCK_EX);
        return true;
    }
    $sent = $mode === 'mail' && @mail($to, clean_header($subject), $body, implode("\r\n", $headers));
    if (!$sent) log_mail_problem("failed ($subject) to $to");
    return $sent;
}

function wants_json(): bool
{
    return str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');
}

function field(string $name, int $max = 5000): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? mb_substr(trim($value), 0, $max) : '';
}

/**
 * Answers the browser: JSON for the scripted forms, a full page for a plain post.
 * $back is where the page's button leads.
 */
function respond(int $status, bool $ok, string $title, string $message, array $errors = [], string $back = '/'): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    if (wants_json()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message, 'errors' => (object)$errors], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $e = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    $body = '<p>' . $e($message) . '</p>';
    if ($errors) {
        $body .= '<ul>' . implode('', array_map(fn($m) => '<li>' . $e($m) . '</li>', $errors)) . '</ul>';
    }
    $template = @file_get_contents(dirname(__DIR__) . '/templates/message.html');
    if (!$template) {
        $template = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%%TITLE%%</title></head>'
            . '<body><main><h1>%%TITLE%%</h1>%%BODY%%<p><a href="%%BACK_HREF%%">%%BACK_LABEL%%</a></p></main></body></html>';
    }
    header('Content-Type: text/html; charset=utf-8');
    echo strtr($template, [
        '%%TITLE%%' => $e($title),
        '%%BODY%%' => $body,
        '%%BACK_HREF%%' => $e($back),
        '%%BACK_LABEL%%' => $ok ? 'Back to the site' : 'Go back and try again',
    ]);
    exit;
}

function require_post(string $back): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        respond(405, false, 'Use the form', 'This address only accepts the form on the page.', [], $back);
    }
}

function reject_bots(string $back): void
{
    if (field('company_site') !== '') {
        respond(422, false, 'Not sent', 'We could not accept this form. If you are a person, please call one of our offices.', [], $back);
    }
}

function store_failed(string $back): never
{
    respond(500, false, 'Not saved', 'We could not save this on our side, so nothing was sent. Please try again later, or call one of our offices.', [], $back);
}
