<?php
declare(strict_types=1);

namespace Petopia\Repositories;

use PDO;
use Petopia\Contracts\PetRepositoryInterface;
use Petopia\Models\Pet;

class PdoPetRepository implements PetRepositoryInterface
{
    public function __construct(private PDO $connection) {}

    public function findAll(
        ?string $category = null,
        ?string $keyword = null
    ): array {
        $sql = "
            SELECT
                p.pet_id AS id,
                p.pet_name AS name,
                p.species AS category,
                COALESCE(p.breed, '') AS breed,
                p.price,
                p.age_month AS age_months,
                COALESCE(pr.is_verified, FALSE) AS seller_verified,
                COALESCE(p.image_url, '') AS image_url
            FROM public.pets_view p
            LEFT JOIN public.profiles pr
                ON pr.user_id = p.seller_id
            WHERE 1=1
        ";

        $params = [];

        if ($category !== null && $category !== '') {
            $sql .= " AND LOWER(p.species) = LOWER(:category)";
            $params[':category'] = $category;
        }

        
        if ($keyword !== null && trim($keyword) !== '') {
            $keywords = preg_split('/\s+/', trim($keyword));

            foreach ($keywords as $index => $word) {
                $param = ':kw' . $index;
                $searchKeyword = '%' . $word . '%';

                $sql .= "
                    AND (
                        LOWER(COALESCE(p.pet_name, '')) LIKE LOWER($param)
                        OR LOWER(COALESCE(p.species, '')) LIKE LOWER($param)
                        OR LOWER(COALESCE(p.breed, '')) LIKE LOWER($param)
                        OR LOWER(COALESCE(p.description, '')) LIKE LOWER($param)
                        OR LOWER(COALESCE(p.gender, '')) LIKE LOWER($param)
                        OR CAST(p.age_month AS TEXT) LIKE $param
                    )
                ";

                $params[$param] = $searchKeyword;
            }
        }


        $sql .= " ORDER BY p.created_at DESC";

        $stmt = $this->connection->prepare($sql);
        $stmt->execute($params);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row): Pet => new Pet(
                (int) $row['id'],
                $row['name'],
                $row['category'],
                $row['breed'],
                (int) $row['price'],
                (int) $row['age_months'],
                (bool) $row['seller_verified'],
                $row['image_url']
            ),
            $rows
        );
    }

    public function findById(int $id): ?Pet
    {
        $sql = "
            SELECT
                p.pet_id AS id,
                p.pet_name AS name,
                p.species AS category,
                COALESCE(p.breed, '') AS breed,
                p.price,
                p.age_month AS age_months,
                COALESCE(pr.is_verified, FALSE) AS seller_verified,
                COALESCE(p.image_url, '') AS image_url
            FROM public.pets_view p
            LEFT JOIN public.profiles pr
                ON pr.user_id = p.seller_id
            WHERE p.pet_id = :id
            LIMIT 1
        ";

        $stmt = $this->connection->prepare($sql);
        $stmt->execute([':id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row) {
            return null;
        }

        return new Pet(
            (int) $row['id'],
            $row['name'],
            $row['category'],
            $row['breed'],
            (int) $row['price'],
            (int) $row['age_months'],
            (bool) $row['seller_verified'],
            $row['image_url']
        );
    }
}
