<?php
// Local stand-in for the production .htaccess, for `php -S` (preview, Playwright, Lighthouse).
// Usage: php -S 127.0.0.1:4173 -t deploy tools/router.php

$root = rtrim($_SERVER['DOCUMENT_ROOT'], '/\\');
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

function security_headers(string $root): void
{
    $htaccess = @file_get_contents($root . '/.htaccess') ?: '';
    if (preg_match('/Content-Security-Policy "([^"]+)"/', $htaccess, $m)) {
        header('Content-Security-Policy: ' . $m[1]);
    }
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
}

function send_page(string $file, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-cache');
    readfile($file);
    exit;
}

function not_found(string $root): void
{
    send_page($root . '/404.html', 404);
}

function redirect(string $to): void
{
    header('Location: ' . $to, true, 301);
    exit;
}

security_headers($root);

$blocked = [
    '#(^|/)\.(?!well-known/)#',
    '#^/(\.git|\.env|tools|node_modules|storage|private|qelvian-private|src|tests|docs|server|dist|deploy)(/|$)#',
    '#\.(map|env|log|jsonl|lock|sqlite|bak|md|ts|tsx|mjs|json|ini|sh|sql)$#',
    '#^/api/(lib|private|templates)(/|$)#',
];
foreach ($blocked as $pattern) {
    if (preg_match($pattern, $uri)) not_found($root);
}

if ($uri === '/index.html') redirect('/');
if (preg_match('#^/(product|privacy|terms|unsubscribe)\.html$#', $uri, $m)) redirect('/' . $m[1]);
if (preg_match('#^/(product|privacy|terms|unsubscribe)/?$#', $uri, $m)) send_page("$root/{$m[1]}.html");
if ($uri === '/404' || $uri === '/404.html') not_found($root);
if ($uri === '/') send_page("$root/index.html");

$path = realpath($root . $uri);
if ($path && str_starts_with($path, realpath($root)) && is_file($path)) {
    if (str_ends_with($path, '.php') && !preg_match('#^/api/[a-z-]+\.php$#', $uri)) not_found($root);
    if (str_ends_with($path, '.woff2')) header('Content-Type: font/woff2');
    if (str_ends_with($path, '.webmanifest')) header('Content-Type: application/manifest+json');
    return false;
}

not_found($root);
