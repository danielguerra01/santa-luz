<?php
// Copy this file to config.php on the SERVER (Hostinger), fill in the real
// values, and never commit config.php with real credentials anywhere public.
//
// Find these values in hPanel → Databases → MySQL Databases:
// - db_name and db_user are prefixed with your account id, e.g. u123456789_santaluz
// - db_pass is the password you set when creating the database user
return [
    'db_host' => 'localhost',
    'db_name' => 'u123456789_santaluz',
    'db_user' => 'u123456789_dbuser',
    'db_pass' => 'REPLACE_WITH_REAL_PASSWORD',

    // Set this to your real domain once it's live — the API only accepts
    // requests from this origin. Include the scheme, no trailing slash.
    'allowed_origin' => 'https://santaluzfilms.com',

    // Every submission emails this address, with Reply-To set to the
    // visitor — hit Reply in your own inbox and it goes straight to them.
    'notify_email' => 'hello@santaluzfilms.com',

    // --- SMTP: authenticates as a real mailbox instead of using PHP's
    // built-in mail(), which Hostinger (and most providers) mark as spam
    // since it can't prove the domain actually sent it (no DKIM/SPF
    // alignment). This must be a real, existing mailbox with a real
    // password — find/set these in hPanel → Emails.
    'smtp_host' => 'smtp.hostinger.com',
    'smtp_port' => 465, // 465 = implicit SSL, 587 = STARTTLS
    'smtp_username' => 'hello@santaluzfilms.com', // the real mailbox
    'smtp_password' => 'REPLACE_WITH_REAL_MAILBOX_PASSWORD',

    // The From address on outgoing notification emails — for SMTP auth to
    // succeed this normally has to match smtp_username exactly.
    'from_email' => 'hello@santaluzfilms.com',

    // --- Private inbox page (/api/admin.php): the user and password the client signs
    // in with. Use a long password that is not used anywhere else (12+ characters,
    // without ' or \). Without these two lines the page stays closed.
    'admin_user' => 'santaluz',
    'admin_password' => '',
];
