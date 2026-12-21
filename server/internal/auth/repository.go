package auth

import (
	"context"
	"errors"
	"modmapper/server/internal/users"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) InsertSessions(
	ctx context.Context,
	tx pgx.Tx,
	tokenHash []byte,
	userID string,
	expiresAt time.Time,
) error {
	const query = `
		INSERT INTO sessions (token_hash, user_id, expires_at)
		VALUES ($1, $2, $3)
	`

	_, err := tx.Exec(ctx, query, tokenHash, userID, expiresAt)
	return err
}

func (r *Repository) FindSessionUser(
	ctx context.Context,
	tokenHash []byte,
) (users.Profile, error) {
	// password_hash check for email/pass users
	// exists clause check for google oauth users
	const query = `
		SELECT u.id::text, 
            u.name,
            u.username,
            u.email,
            u.university_id::text,
            u.role,
            u.is_email_verified,
            u.password_hash IS NOT NULL,
            EXISTS (
                SELECT 1
                FROM user_identities AS i
                WHERE i.user_id = u.id
                    AND i.provider = 'google'
            )
        FROM sessions AS s
        JOIN users AS u ON u.id = s.user_id
        WHERE s.token_hash = $1
            AND s.expires_at > now()
	`

	var profile users.Profile

	err := r.pool.QueryRow(ctx, query, tokenHash).Scan(
		&profile.ID,
		&profile.Name,
		&profile.Username,
		&profile.Email,
		&profile.UniversityID,
		&profile.Role,
		&profile.IsEmailVerified,
		&profile.HasPassword,
		&profile.HasGoogleIdentity,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		return users.Profile{}, ErrInvalidSession
	}

	return profile, err
}

func (r *Repository) DeleteSession(
	ctx context.Context,
	tokenHash []byte,
) error {
	const query = `
		DELETE FROM sessions
		WHERE token_hash = $1
	`

	_, err := r.pool.Exec(ctx, query, tokenHash)
	return err
}

func (r *Repository) DeleteUserSessions(
	ctx context.Context,
	userID string,
) error {
	const query = `
        DELETE FROM sessions
        WHERE user_id = $1
    `

	_, err := r.pool.Exec(ctx, query, userID)
	return err
}
