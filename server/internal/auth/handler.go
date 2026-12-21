package auth

import (
	"context"
	"errors"
	"modmapper/server/internal/platform/httpresponse"
	"net/http"
	"time"
)

type Handler struct {
	service        *SessionService
	secureCookies  bool
	frontendOrigin string
}

func NewHandler(
	service *SessionService,
	secureCookies bool,
	frontendOrigin string,
) *Handler {
	return &Handler{
		service:        service,
		secureCookies:  secureCookies,
		frontendOrigin: frontendOrigin,
	}
}

func (h *Handler) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET /auth/me", h.Me)
	mux.HandleFunc("POST /auth/logout", h.Logout)
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	cookie, err := r.Cookie(SessionCookieName)

	if err != nil {
		httpresponse.WriteJSON(w, http.StatusUnauthorized,
			map[string]string{"error": "not authenticated"})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	profile, err := h.service.CurrentUser(ctx, cookie.Value)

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

	httpresponse.WriteJSON(w, http.StatusOK, profile)
}

func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")

	if r.Header.Get("Origin") != h.frontendOrigin {
		httpresponse.WriteJSON(w, http.StatusForbidden,
			map[string]string{"error": "origin not allowed"})
		return
	}

	cookie, err := r.Cookie(SessionCookieName)

	if err == nil {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		if err := h.service.Revoke(ctx, cookie.Value); err != nil {
			httpresponse.WriteJSON(w, http.StatusServiceUnavailable,
				map[string]string{"error": "logout failed"})
			return
		}
	}

	clearSessionCookie(w, h.secureCookies)
	w.WriteHeader(http.StatusNoContent)
}
