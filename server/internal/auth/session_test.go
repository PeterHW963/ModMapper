package auth

import (
	"bytes"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"testing"
)

func TestGenerateToken(t *testing.T) {
	seen := make(map[string]bool)

	for i := 0; i < 100; i++ {
		token, err := generateToken()
		if err != nil {
			t.Fatal(err)
		}

		decoded, err := base64.RawURLEncoding.DecodeString(token)
		if err != nil {
			t.Fatalf("invalid generated token: %v", err)
		}

		if len(decoded) != 32 {
			t.Fatalf("expected 32 bytes, got %d", len(decoded))
		}

		if _, err := hashToken(token); err != nil {
			t.Fatalf("generated token failed validation: %v", err)
		}

		if seen[token] {
			t.Fatal("generated a duplicate session token")
		}
		seen[token] = true
	}
}

func TestHashToken(t *testing.T) {
	raw := make([]byte, 32)
	token := base64.RawURLEncoding.EncodeToString(raw)
	expectedHash := sha256.Sum256(raw)

	actualHash, err := hashToken(token)
	if err != nil {
		t.Fatal(err)
	}

	if !bytes.Equal(actualHash, expectedHash[:]) {
		t.Fatal("token hash does not match expected SHA-256 hash")
	}
}

func TestHashTokenInvalid(t *testing.T) {
	validToken := base64.RawURLEncoding.EncodeToString(make([]byte, 32))

	tests := []struct {
		name  string
		token string
	}{
		{"empty token", ""},
		{"invalid characters", "!@#$%^"},
		{"too short", "TEST"},
		{"too long", base64.RawURLEncoding.EncodeToString(make([]byte, 33))},
		{"padded encoding", validToken + "="},
		{"non-canonical encoding", validToken[:len(validToken)-1] + "B"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := hashToken(tt.token)
			if !errors.Is(err, ErrInvalidSession) {
				t.Fatalf("expected ErrInvalidSession, got %v", err)
			}
		})
	}
}
