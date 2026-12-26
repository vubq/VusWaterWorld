CREATE TABLE dev_snapshots (
    account_id bigint NOT NULL REFERENCES accounts ON DELETE RESTRICT,
    name text NOT NULL,
    format_version bigint NOT NULL CHECK (format_version > 0),
    data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
    PRIMARY KEY (account_id, name)
);
