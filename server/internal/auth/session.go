package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"modmapper/server/internal/users"
	"time"

	"github.com/jackc/pgx/v5"
)

const SessionDuration = 7 * 24 * time.Hour

var ErrInvalidSession = errors.New("invalid sessions")

type SessionService struct {
	repository *Repository
}

func NewSessionService(repository *Repository) *SessionService {
	return &SessionService{repository: repository}
}

type Session struct {
	Token     string
	ExpiresAt time.Time
}

// generates base64-encoded session token
func generateToken() (string, error) {
	randomBytes := make([]byte, 32)

	if _, err := rand.Read(randomBytes); err != nil {
		return "", err
	}

	return base64.RawURLEncoding.EncodeToString(randomBytes), nil
}

// accepts base64-encoded session token, decodes it, then sha-256 hashes it
func hashToken(token string) ([]byte, error) {
	decoded, err := base64.RawURLEncoding.DecodeString(token)

	// enforce canonical encoding
	if err != nil ||
		len(decoded) != 32 ||
		base64.RawURLEncoding.EncodeToString(decoded) != token {
		return nil, ErrInvalidSession
	}

	hash := sha256.Sum256(decoded)

	return hash[:], nil
}

func (s *SessionService) Issue(
	ctx context.Context,
	tx pgx.Tx,
	userID string,
) (Session, error) {
	token, err := generateToken()
	if err != nil {
		return Session{}, err
	}

	tokenHash, err := hashToken(token)
	if err != nil {
		return Session{}, err
	}

	expiresAt := time.Now().UTC().Add(SessionDuration)

	err = s.repository.InsertSessions(ctx, tx, tokenHash, userID, expiresAt)

	if err != nil {
		return Session{}, err
	}

	return Session{
		Token: token, ExpiresAt: expiresAt,
	}, nil
}

func (s *SessionService) CurrentUser(
	ctx context.Context,
	rawToken string,
) (users.Profile, error) {
	tokenHash, err := hashToken(rawToken)
	if err != nil {
		return users.Profile{}, err
	}

	return s.repository.FindSessionUser(ctx, tokenHash)
}

func (s *SessionService) Revoke(
	ctx context.Context,
	rawToken string,
) error {
	tokenHash, err := hashToken(rawToken)
	if err != nil {
		return nil
	}

	return s.repository.DeleteSession(ctx, tokenHash)
}

func (s *SessionService) RevokeAll(
	ctx context.Context,
	userID string,
) error {
	return s.repository.DeleteUserSessions(ctx, userID)
}
