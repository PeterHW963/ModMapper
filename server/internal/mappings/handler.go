package mappings

import (
	"context"
	"errors"
	"log"
	"modmapper/server/internal/platform/httprequest"
	"modmapper/server/internal/platform/httpresponse"
	"modmapper/server/internal/universities"
	"net/http"
	"time"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET /universities/{id}/mappings", h.List)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	limit, err := httprequest.ReadIntQuery(r, "limit", 50)
	if err != nil {
		httpresponse.WriteJSON(w, http.StatusBadRequest, map[string]string{
			"error": "limit must be an integer",
		})
		return
	}

	offset, err := httprequest.ReadIntQuery(r, "offset", 0)
	if err != nil {
		httpresponse.WriteJSON(w, http.StatusBadRequest, map[string]string{
			"error": "offset must be an integer",
		})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	page, err := h.service.List(
		ctx,
		r.PathValue("id"),
		r.URL.Query().Get("q"),
		limit,
		offset,
	)
	if err == nil {
		httpresponse.WriteJSON(w, http.StatusOK, page)
		return
	}

	switch {
	case errors.Is(err, ErrInvalidUniversityID), errors.Is(err, ErrInvalidPagination):
		httpresponse.WriteJSON(w, http.StatusBadRequest, map[string]string{
			"error": err.Error(),
		})
	case errors.Is(err, ErrHomeUniversity):
		httpresponse.WriteJSON(w, http.StatusBadRequest, map[string]string{
			"error": err.Error(),
			"code":  "HOME_UNIVERSITY",
		})
	case errors.Is(err, universities.ErrNotFound):
		httpresponse.WriteJSON(w, http.StatusNotFound, map[string]string{
			"error": err.Error(),
		})
	case r.Context().Err() != nil:
		return
	case errors.Is(err, context.DeadlineExceeded):
		log.Printf("mappings lookup timed out: %v", err)
		httpresponse.WriteJSON(w, http.StatusServiceUnavailable, map[string]string{
			"error": "mappings lookup timed out",
		})
	default:
		log.Printf("failed to list mappings: %v", err)
		httpresponse.WriteJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "failed to retrieve mappings",
		})
	}
}
