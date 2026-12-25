-- Removes the FRIEND-B3 tables and columns (their data is lost).
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF OBJECT_ID('dbo.Payment_Admin_Audit', 'U') IS NOT NULL DROP TABLE dbo.Payment_Admin_Audit;
IF OBJECT_ID('dbo.Tutor_Payment_Account', 'U') IS NOT NULL DROP TABLE dbo.Tutor_Payment_Account;
GO
IF COL_LENGTH('dbo.Payment', 'payment_status') IS NOT NULL
BEGIN
    ALTER TABLE dbo.Payment DROP CONSTRAINT DF_Payment_Status;
    ALTER TABLE dbo.Payment DROP COLUMN payment_status, submitted_by_user_id, transaction_reference, payment_proof_path,
        rejection_reason, reviewed_at, reviewed_by_tutor_id, account_id, paid_to_bank_name, paid_to_account_holder, paid_to_account_number;
END
GO
IF COL_LENGTH('dbo.Course', 'visiting_min_hourly_rate') IS NOT NULL
    ALTER TABLE dbo.Course DROP COLUMN visiting_min_hourly_rate, visiting_max_hourly_rate, non_visiting_min_hourly_rate, non_visiting_max_hourly_rate;
GO
