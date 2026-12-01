package universities

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	defaultHomeName    = "National University of Singapore (NUS)"
	defaultHomeCountry = "Singapore"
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

	rows, err := r.pool.Query(ctx, query, limit, offset, defaultHomeName, defaultHomeCountry)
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

func (r *Repository) FindByID(ctx context.Context, id string) (University, error) {
	const query = `
		SELECT id::text, name, country
		FROM universities
		WHERE id = $1
	`

	var university University
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&university.ID,
		&university.Name,
		&university.Country,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return University{}, ErrNotFound
	}
	if err != nil {
		return University{}, fmt.Errorf("find university by ID: %w", err)
	}

	return university, nil
}

// default home uni to call when no home uni params passed
func (r *Repository) DefaultHomeID(ctx context.Context) (string, error) {
	const query = `
		SELECT id::text
		FROM universities
		WHERE name = $1 AND country = $2
	`

	var id string
	err := r.pool.QueryRow(ctx, query, defaultHomeName, defaultHomeCountry).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf(
			"deafult home university %q (%s) is missing",
			defaultHomeName, defaultHomeCountry,
		)
	}
	if err != nil {
		return "", fmt.Errorf("resolve default home university: %w", err)
	}

	return id, nil
}
