-- Applied once by the database owner, inside a transaction.
CREATE TABLE environment (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    name text NOT NULL CHECK (name IN ('local','dev','production')),
    schema_version integer NOT NULL CHECK (schema_version > 0)
);

CREATE TABLE accounts (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code_hash bytea NOT NULL UNIQUE CHECK (octet_length(code_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    disabled_at timestamptz
);

CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32),
    account_id bigint NOT NULL REFERENCES accounts ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at)
);
CREATE INDEX sessions_account ON sessions (account_id, created_at DESC);
CREATE INDEX sessions_expiry ON sessions (expires_at);

-- The simulation validates a complete versioned snapshot. No queries on its contents.
CREATE TABLE saves (
    account_id bigint PRIMARY KEY REFERENCES accounts ON DELETE RESTRICT,
    revision bigint NOT NULL CHECK (revision > 0),
    format_version bigint NOT NULL CHECK (format_version > 0),
    data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
    updated_at timestamptz NOT NULL DEFAULT now()
);
