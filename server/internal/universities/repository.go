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
) ([]DirectoryUniversity, error) {
	homeID, err := r.DefaultHomeID(ctx)
	if err != nil {
		return nil, err
	}
	query := `
		WITH directory_page AS (
			SELECT id, name, country
			FROM universities
			WHERE id <> $3
			ORDER BY name, id
			LIMIT $1 OFFSET $2
		),
		mapping_counts AS (
			SELECT partner_mods.university_id, COUNT(*) AS mapping_count
			FROM directory_page AS dp
			JOIN modules AS partner_mods ON partner_mods.university_id = dp.id
			JOIN mappings AS m ON m.partner_module_id = partner_mods.id
			JOIN modules AS home_mods ON home_mods.id = m.home_module_id
			WHERE home_mods.university_id = $3
			GROUP BY partner_mods.university_id)
		SELECT dp.id::text, dp.name, dp.country, COALESCE(mc.mapping_count, 0)
		FROM directory_page AS dp
		LEFT JOIN mapping_counts AS mc ON mc.university_id = dp.id
		ORDER BY dp.name, dp.id
	`

	rows, err := r.pool.Query(ctx, query, limit, offset, homeID)
	if err != nil {
		return nil, fmt.Errorf("failed to query universities: %w", err)
	}
	defer rows.Close()

	universities := make([]DirectoryUniversity, 0, limit)

	for rows.Next() {
		var university DirectoryUniversity
		err := rows.Scan(
			&university.ID,
			&university.Name,
			&university.Country,
			&university.MappingCount,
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
