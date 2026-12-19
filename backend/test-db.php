
<?php

require_once __DIR__ . '/vendor/autoload.php';

use Petopia\Config\Database;

try {
    $pdo = Database::connect();

    echo "Berhasil terhubung ke Supabase PostgreSQL!";
} catch (Throwable $e) {
    echo "Koneksi gagal: " . $e->getMessage();
}
