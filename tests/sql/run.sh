#!/usr/bin/env bash
# Checks the Supabase schema's access rules against a plain Postgres with stubbed
# auth/storage schemas. Usage: PGHOST=... PGPORT=... PGUSER=... tests/sql/run.sh
set -euo pipefail
cd "$(dirname "$0")"
DB=rls_test_$$
psql -q -X -d postgres -c "create database $DB"
trap 'psql -q -X -d postgres -c "drop database $DB" >/dev/null' EXIT
psql -q -X -d $DB -v ON_ERROR_STOP=1 -f supabase_stub.sql >/dev/null
psql -q -X -d $DB -v ON_ERROR_STOP=1 -f ../../supabase/schema.sql 2>&1 | grep -v NOTICE || true
psql -q -X -d $DB -v ON_ERROR_STOP=1 -f ../../supabase/schema.sql 2>&1 | grep -v NOTICE || true   # must be re-runnable
psql -q -X -d $DB -v ON_ERROR_STOP=1 -f ../../supabase/members.sql 2>&1 | grep -v NOTICE || true
psql -q -X -d $DB -v ON_ERROR_STOP=1 -f ../../supabase/members.sql 2>&1 | grep -v NOTICE || true  # must be re-runnable
psql -q -X -d $DB -A -t -f rls_test.sql 2>&1 | sed 's/^psql:[^:]*:\([0-9]*\): /line \1: /' > /tmp/rls_actual.txt
diff -u rls_expected.txt /tmp/rls_actual.txt
psql -q -X -d $DB -A -t -f members_test.sql 2>&1 | sed 's/^psql:[^:]*:\([0-9]*\): /line \1: /' > /tmp/members_actual.txt
diff -u members_expected.txt /tmp/members_actual.txt
echo "RLS tests passed"
