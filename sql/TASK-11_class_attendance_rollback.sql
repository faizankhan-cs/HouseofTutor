-- [TASK-11: Class attendance] ROLLBACK
IF COL_LENGTH('dbo.Request','topic_covered') IS NOT NULL ALTER TABLE dbo.Request DROP COLUMN topic_covered;
IF COL_LENGTH('dbo.Request','is_present')    IS NOT NULL ALTER TABLE dbo.Request DROP COLUMN is_present;
