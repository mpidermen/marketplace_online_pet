<?php

namespace Petopia\Config;

use PDO;
use Dotenv\Dotenv;
use RuntimeException;

class Database
{
    public static function connect(): PDO
    {
        // Membaca konfigurasi dari backend/.env
        $dotenv = Dotenv::createImmutable(dirname(__DIR__, 2));
        $dotenv->safeLoad();

        $host = $_ENV['DB_HOST'] ?? '';
        $port = $_ENV['DB_PORT'] ?? '5432';
        $dbname = $_ENV['DB_NAME'] ?? '';
        $user = $_ENV['DB_USER'] ?? '';
        $password = $_ENV['DB_PASSWORD'] ?? '';

        if (!$host || !$dbname || !$user || !$password) {
            throw new RuntimeException(
                'Konfigurasi database belum lengkap.'
            );
        }

        $dsn = "pgsql:host=$host;port=$port;dbname=$dbname;sslmode=require";

        return new PDO($dsn, $user, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
}
