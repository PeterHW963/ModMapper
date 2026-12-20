-- +goose Up
create table user_identities (
    provider text not null, 
    subject text not null,
    user_id uuid references users(id) on delete cascade,
    created_at TIMESTAMPTZ not null default now(),

    onboarding_token_hash bytea unique check (octet_length(onboarding_token_hash) = 32),
    onboarding_expires_at TIMESTAMPTZ,
    pending_email text, -- from google
    pending_suggested_name text, -- from google
    pending_is_email_verified boolean,

    primary key (provider, subject),
    unique (user_id, provider),

    check (
        (
            user_id is null and onboarding_token_hash is not null
            and onboarding_expires_at is not null 
            and pending_email is not null
            and pending_is_email_verified is not null
        )
        or
        (
            user_id is not null and onboarding_token_hash is null
            and onboarding_expires_at is null
            and pending_email is null
            and pending_suggested_name is null
            and pending_is_email_verified is null
        )
    ) 
);

-- this idx helps cleanup 
create index user_identities_onboarding_expiry_idx
    on user_identities(onboarding_expires_at)
    where user_id is null;

create table sessions (
    token_hash bytea primary key check (octet_length(token_hash) = 32),
    user_id uuid not null references users(id) on delete cascade,
    created_at TIMESTAMPTZ not null default now(),
    expires_at TIMESTAMPTZ not null
);

create index sessions_user_id_idx
    on sessions (user_id);

create index sessions_expiry_idx
    on sessions (expires_at);

create table auth_email_tokens (
    token_hash bytea primary key check (octet_length(token_hash) = 32),
    purpose text not null,
    email text not null,

    user_id uuid REFERENCES users(id) ON DELETE CASCADE,
    onboarding_token_hash bytea references user_identities(onboarding_token_hash)
        on delete cascade,
    
    created_at TIMESTAMPTZ not null default now(),
    expires_at TIMESTAMPTZ not null,

    check (
        (
            purpose in ('email_verification', 'password_reset')
            and user_id is not null
            and onboarding_token_hash is null
        )
        or
        (
            purpose = 'google_email_verification'
            and user_id is null
            and onboarding_token_hash is not null
        )
    )
);

create index auth_email_tokens_expiry_idx
    on auth_email_tokens(expires_at);

create index auth_email_tokens_user_id_idx
    on auth_email_tokens(user_id);

create index auth_email_tokens_onboarding_idx
    on auth_email_tokens(onboarding_token_hash);

-- +goose Down
DROP TABLE auth_email_tokens;
DROP TABLE sessions;
DROP TABLE user_identities;
