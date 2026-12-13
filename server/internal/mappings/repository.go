package mappings

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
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
	homeUniversityID, partnerUniversityID string,
	search string,
	limit, offset int,
) ([]Mapping, int64, error) {
	const scope = `
		FROM mappings AS m
		JOIN modules AS home ON home.id = m.home_module_id
		JOIN modules AS partner ON partner.id = m.partner_module_id
		WHERE home.university_id = $1 AND partner.university_id = $2 
		AND (
			$3::text = ''
			OR strpos(lower(home.code), lower($3::text)) > 0
			OR strpos(lower(home.title), lower($3::text)) > 0
			OR strpos(lower(partner.code), lower($3::text)) > 0
			OR strpos(lower(partner.title), lower($3::text)) > 0
		)
	`

	const pageQuery = `
		SELECT m.id::text, 
			home.code, home.title,
			partner.code, partner.title,
			m.academic_year, m.semester, m.university_decision,
			m.partner_module_desc, m.partner_module_link
	` + scope + `
		ORDER BY m.academic_year DESC, m.semester DESC, m.id ASC
		LIMIT $4 OFFSET $5
	`

	// note postgres repeatableread prevents phantom reads
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{
		IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly,
	})
	if err != nil {
		return nil, 0, fmt.Errorf("begin mappings read: %w", err)
	}
	defer tx.Rollback(context.Background())

	var total int64
	err = tx.QueryRow(ctx, `SELECT COUNT(*) `+scope,
		homeUniversityID, partnerUniversityID, search,
	).Scan(&total)
	if err != nil {
		return nil, 0, fmt.Errorf("count mappings: %w", err)
	}

	rows, err := tx.Query(ctx, pageQuery,
		homeUniversityID, partnerUniversityID, search, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("query mappings: %w", err)
	}
	defer rows.Close()

	items := make([]Mapping, 0, limit)
	for rows.Next() {
		var item Mapping
		if err := rows.Scan(
			&item.ID,
			&item.HomeModuleCode,
			&item.HomeModuleTitle,
			&item.PartnerModuleCode,
			&item.PartnerModuleTitle,
			&item.AcademicYear,
			&item.Semester,
			&item.UniversityDecision,
			&item.PartnerModuleDesc,
			&item.PartnerModuleLink,
		); err != nil {
			return nil, 0, fmt.Errorf("scan mapping: %w", err)
		}
		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("read mappings: %w", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, 0, fmt.Errorf("finish mappings read: %w", err)
	}

	return items, total, nil
}
