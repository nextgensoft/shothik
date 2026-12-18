-- Automatically create dev and test databases alongside the main shothik_db
SELECT 'CREATE DATABASE shothik_dev'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'shothik_dev')\gexec

SELECT 'CREATE DATABASE shothik_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'shothik_test')\gexec
