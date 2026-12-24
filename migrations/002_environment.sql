-- Unversioned saves already use JSON format 1. Leave data and revisions intact.
ALTER TABLE saves ADD COLUMN format_version INTEGER NOT NULL DEFAULT 1;
CREATE TABLE environment (
    singleton INTEGER PRIMARY KEY CHECK(singleton = 1),
    name TEXT NOT NULL CHECK(name IN ('dev', 'production', 'local'))
);
