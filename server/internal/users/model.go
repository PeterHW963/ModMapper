package users

// named Profile for API resp purposes. Reserve User for full db record
type Profile struct {
	ID              string `json:"id"`
	Name            string `json:"name"`
	Username        string `json:"username"`
	Email           string `json:"email"`
	UniversityID    string `json:"universityId"`
	Role            string `json:"role"`
	IsEmailVerified bool   `json:"isEmailVerified"`
	// determine which auth method user has
	HasPassword       bool `json:"hasPassword"`
	HasGoogleIdentity bool `json:"hasGoogleIdentity"`
}
