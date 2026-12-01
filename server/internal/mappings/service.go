package mappings

import (
	"context"
	"modmapper/server/internal/universities"

	"github.com/jackc/pgx/v5/pgtype"
)

type Service struct {
	repository   *Repository
	universities *universities.Repository
}

func NewService(
	repository *Repository,
	universitiesRepository *universities.Repository,
) *Service {
	return &Service{
		repository:   repository,
		universities: universitiesRepository,
	}
}

func (s *Service) List(
	ctx context.Context,
	universityID string,
	limit, offset int,
) (Page, error) {
	var id pgtype.UUID
	if err := id.Scan(universityID); err != nil || !id.Valid {
		return Page{}, ErrInvalidUniversityID
	}
	if limit < 1 || limit > 100 || offset < 0 {
		return Page{}, ErrInvalidPagination
	}

	partner, err := s.universities.FindByID(ctx, id.String())
	if err != nil {
		return Page{}, err
	}
	homeID, err := s.universities.DefaultHomeID(ctx)
	if err != nil {
		return Page{}, err
	}
	if partner.ID == homeID {
		return Page{}, ErrHomeUniversity
	}

	items, total, err := s.repository.List(ctx, homeID, partner.ID, limit, offset)
	if err != nil {
		return Page{}, err
	}

	return Page{
		University: universities.University{
			ID:      partner.ID,
			Name:    partner.Name,
			Country: partner.Country,
		},
		Mappings: items,
		Total:    total,
		Limit:    limit,
		Offset:   offset,
	}, nil
}
