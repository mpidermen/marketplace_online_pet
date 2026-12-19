<?php
declare(strict_types=1);

require_once __DIR__ . '/../../vendor/autoload.php';

use Petopia\Config\Database;
use Petopia\Controllers\PetController;
use Petopia\Repositories\PdoPetRepository;
use Petopia\Services\PetCatalogService;

try {
    $pdo = Database::connect();

    $repository = new PdoPetRepository($pdo);
    $service = new PetCatalogService($repository);
    $controller = new PetController($service);

    $controller->index($_GET);

} catch (Throwable $e) {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(500);

    echo json_encode([
        'status' => 'error',
        'message' => 'Koneksi database gagal.',
        'data' => [],
    ]);
}
