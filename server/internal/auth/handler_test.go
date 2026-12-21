package auth

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestMeUnauthorized(t *testing.T) {
	handler := NewHandler(NewSessionService(nil), false, "http://localhost:5173")
	req := httptest.NewRequest(http.MethodGet, "/auth/me", nil)
	recorder := httptest.NewRecorder()

	handler.Me(recorder, req)

	if recorder.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401, got %d", recorder.Code)
	}
}
