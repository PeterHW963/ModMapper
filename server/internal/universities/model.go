package universities

import "errors"

var (
	ErrInvalidPagination = errors.New("limit must be between 1 to 100, and offset must be non-negative")
	ErrNotFound          = errors.New("university not found")
)

type University struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Country string `json:"country"`
}

type DirectoryUniversity struct {
	University
	MappingCount int64 `json:"mappingCount"`
}
