package mappings

import (
	"errors"
	"modmapper/server/internal/universities"
)

var (
	ErrInvalidUniversityID = errors.New("invalid university ID")
	ErrInvalidPagination   = errors.New("limit must be between 1 and 100, and offset must be non-negative")
	ErrHomeUniversity      = errors.New("Choose a partner university")
)

type Mapping struct {
	ID                 string  `json:"id"`
	HomeModuleCode     string  `json:"homeModuleCode"`
	HomeModuleTitle    string  `json:"homeModuleTitle"`
	PartnerModuleCode  string  `json:"partnerModuleCode"`
	PartnerModuleTitle string  `json:"partnerModuleTitle"`
	AcademicYear       int16   `json:"academicYear"`
	Semester           int16   `json:"semester"`
	UniversityDecision string  `json:"universityDecision"`
	PartnerModuleDesc  *string `json:"partnerModuleDesc"`
	PartnerModuleLink  *string `json:"partnerModuleLink"`
}

type Page struct {
	University universities.University `json:"university"`
	Mappings   []Mapping               `json:"mappings"`
	Total      int64                   `json:"total"`
	Limit      int                     `json:"limit"`
	Offset     int                     `json:"offset"`
}
