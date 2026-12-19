<?php
declare(strict_types=1);

namespace Petopia\Controllers;

use InvalidArgumentException;
use Petopia\Services\PetCatalogService;
use Throwable;

class PetController
{
    public function __construct(private PetCatalogService $service) {}

    public function index(array $queryParams): void
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: *');

        try {
            $category = $queryParams['category'] ?? null;
            $keyword = $queryParams['keyword'] ?? null;
            $items    = $this->service->getCatalog($category, $keyword);

            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'meta'   => [
                    'total'    => count($items),
                    'category' => $category ?: 'semua',
                    'query'    => $keyword ?: '',
                ],
                'data'   => $items,
            ], JSON_PRETTY_PRINT);
        } catch (InvalidArgumentException $e) {
            http_response_code(400);
            echo json_encode([
                'status'  => 'error',
                'message' => $e->getMessage(),
                'data'    => [],
            ], JSON_PRETTY_PRINT);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode([
                'status'  => 'error',
                'message' => 'Terjadi kesalahan pada server katalog Petopia.',
                'data'    => [],
            ], JSON_PRETTY_PRINT);
        }
    }
}