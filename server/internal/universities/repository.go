package universities

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) List(
	ctx context.Context,
	limit, offset int,
) ([]University, error) {
	query := `
		SELECT id::text, name, country
		FROM universities
		WHERE (name, country) <> ($3, $4)
		ORDER BY name, id
		LIMIT $1 OFFSET $2
	`

	rows, err := r.pool.Query(ctx, query, limit, offset, "National University of Singapore (NUS)", "Singapore")
	if err != nil {
		return nil, fmt.Errorf("failed to query universities: %w", err)
	}
	defer rows.Close()

	universities := make([]University, 0, limit)

	for rows.Next() {
		var university University
		err := rows.Scan(
			&university.ID,
			&university.Name,
			&university.Country,
		)

		if err != nil {
			return nil, fmt.Errorf("failed to read university: %w", err)
		}

		universities = append(universities, university)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("failed to iterate through universities: %w", err)
	}

	return universities, nil
}

func (r *Repository) Exists(
	ctx context.Context,
	id string,
) (bool, error) {
	var exists bool
	err := r.pool.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM universities WHERE id = $1)", id).Scan(&exists)

	if err != nil {
		return false, fmt.Errorf("failed to check university: %w", err)
	}

	return exists, nil
}
