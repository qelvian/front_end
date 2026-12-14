<?php
// Copy to config.php inside the private folder (see docs/DEPLOY.md) and fill in.
// This file is never deployed to the public site and never committed with real values.
return [
    // Where new contact form messages are emailed. Leave blank until an address exists:
    // messages are still saved, and the missing address is noted in mail.log.
    'notify_email' => '',
    // The sender address for outgoing mail, on a domain the host can send for.
    'from_email' => '',
    // A long random string, used to scramble IP addresses for rate limiting.
    'salt' => '',
    'site_url' => 'https://qelvian.net',
    'mail_mode' => 'mail',
    'retention_days' => 730,
];
