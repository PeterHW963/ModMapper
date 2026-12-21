package auth

import (
	"context"
	"errors"
	"modmapper/server/internal/platform/httpresponse"
	"modmapper/server/internal/users"
	"net/http"
	"time"
)

type contextKey int

const userContextKey contextKey = iota // counter

func UserFromContext(ctx context.Context) (users.Profile, bool) {
	user, ok := ctx.Value(userContextKey).(users.Profile)
	return user, ok
}

func (s *SessionService) RequireUser(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")

		cookie, err := r.Cookie(SessionCookieName)
		if err != nil {
			httpresponse.WriteJSON(w, http.StatusUnauthorized,
				map[string]string{"error": "not authenticated"})
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		profile, err := s.CurrentUser(ctx, cookie.Value)

		if errors.Is(err, ErrInvalidSession) {
			httpresponse.WriteJSON(w, http.StatusUnauthorized,
				map[string]string{"error": "invalid session"})
			return
		}

		if err != nil {
			httpresponse.WriteJSON(w, http.StatusServiceUnavailable,
				map[string]string{"error": "authentication unavailable"})
			return
		}

		userCtx := context.WithValue(
			r.Context(),
			userContextKey,
			profile,
		)

		next.ServeHTTP(w, r.WithContext(userCtx))
	})
}

func (s *SessionService) RequireAdmin(next http.Handler) http.Handler {
	return s.RequireUser(http.HandlerFunc(
		func(w http.ResponseWriter, r *http.Request) {
			user, ok := UserFromContext(r.Context())

			if !ok || user.Role != "admin" {
				httpresponse.WriteJSON(w, http.StatusForbidden,
					map[string]string{"error": "admin access required"})
				return
			}

			next.ServeHTTP(w, r)
		},
	))
}
