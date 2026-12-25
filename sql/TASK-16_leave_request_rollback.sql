IF COL_LENGTH('dbo.Request','leave_status') IS NOT NULL ALTER TABLE dbo.Request DROP COLUMN leave_status;
IF COL_LENGTH('dbo.Request','leave_reason') IS NOT NULL ALTER TABLE dbo.Request DROP COLUMN leave_reason;
