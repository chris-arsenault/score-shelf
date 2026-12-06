# Database Migrations

Platform PostgreSQL migrations for the `score_shelf` database.

Migration files follow the Ahara layout:

```text
db/migrations/001_create_shelf.sql
db/migrations/002_replace_and_retire_versions.sql
db/migrations/003_native_project_file_kinds.sql
db/migrations/rollback/001_create_shelf.sql
db/migrations/rollback/002_replace_and_retire_versions.sql
db/migrations/rollback/003_native_project_file_kinds.sql
```

The model holds pieces, their numbered versions (pending until committed,
then ready), and the files each version holds. Since 002 a version can be
replaced by a later publish that takes over its number, or retired; both
states are hidden, and numbers are unique among ready versions only. File bytes live in the
project's private S3 bucket; `version_files.object_key` points at them.
Migration 003 adds file kinds for Dorico and Vienna Ensemble Pro projects.
Its rollback changes those kinds to `other` and keeps the uploaded files.

`backend/api/tests/store_pg.rs` applies this migration against PostgreSQL in
a container, exercises the store, and applies the rollback (`make db-test`).

Do not create database roles, users, grants, default privileges, or databases in
project migrations. The Ahara migration service owns those platform concerns.
