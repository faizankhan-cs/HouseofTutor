-- [FRIEND-B3] Payments, payment accounts and separate Visiting / Non-Visiting fee ranges.
-- Safe to run more than once.
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF COL_LENGTH('dbo.Payment', 'payment_status') IS NULL
    ALTER TABLE dbo.Payment ADD
        payment_status         VARCHAR(20) NOT NULL CONSTRAINT DF_Payment_Status DEFAULT 'Pending',
        submitted_by_user_id   INT NULL,
        transaction_reference  VARCHAR(100) NULL,
        payment_proof_path     VARCHAR(300) NULL,
        rejection_reason       NVARCHAR(500) NULL,
        reviewed_at            DATETIME NULL,
        reviewed_by_tutor_id   INT NULL,
        account_id             INT NULL,
        paid_to_bank_name      VARCHAR(100) NULL,
        paid_to_account_holder VARCHAR(150) NULL,
        paid_to_account_number VARCHAR(50) NULL;
GO
UPDATE dbo.Payment SET payment_status = 'Accepted' WHERE tutor_status = 'Received' AND payment_status = 'Pending';
UPDATE dbo.Payment SET payment_status = 'Rejected' WHERE tutor_status = 'NotReceived' AND payment_status = 'Pending';
GO
IF COL_LENGTH('dbo.Course', 'visiting_min_hourly_rate') IS NULL
    ALTER TABLE dbo.Course ADD
        visiting_min_hourly_rate     DECIMAL(10,2) NULL,
        visiting_max_hourly_rate     DECIMAL(10,2) NULL,
        non_visiting_min_hourly_rate DECIMAL(10,2) NULL,
        non_visiting_max_hourly_rate DECIMAL(10,2) NULL;
GO
-- existing subjects start with their current range for both
UPDATE dbo.Course SET
    visiting_min_hourly_rate = admin_set_min_hourly_rate, visiting_max_hourly_rate = admin_set_max_hourly_rate,
    non_visiting_min_hourly_rate = admin_set_min_hourly_rate, non_visiting_max_hourly_rate = admin_set_max_hourly_rate
WHERE visiting_min_hourly_rate IS NULL AND non_visiting_min_hourly_rate IS NULL;
GO
IF OBJECT_ID('dbo.Tutor_Payment_Account', 'U') IS NULL
    CREATE TABLE dbo.Tutor_Payment_Account (
        account_id          INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Tutor_Payment_Account PRIMARY KEY,
        tutor_id            INT NOT NULL CONSTRAINT FK_Payment_Account_Tutor REFERENCES dbo.Tutor(tutor_id) ON DELETE CASCADE,
        bank_name           VARCHAR(100) NOT NULL,
        account_holder_name VARCHAR(150) NOT NULL,
        account_number      VARCHAR(50) NOT NULL,
        account_type        VARCHAR(20) NOT NULL CONSTRAINT DF_Payment_Account_Type DEFAULT 'Bank',
        is_active           BIT NOT NULL CONSTRAINT DF_Payment_Account_Active DEFAULT 1,
        created_at          DATETIME NOT NULL CONSTRAINT DF_Payment_Account_Created DEFAULT GETDATE(),
        updated_at          DATETIME NULL
    );
GO
IF OBJECT_ID('dbo.Payment_Admin_Audit', 'U') IS NULL
    CREATE TABLE dbo.Payment_Admin_Audit (
        audit_id               INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Payment_Admin_Audit PRIMARY KEY,
        payment_id             INT NOT NULL,
        admin_user_id          INT NOT NULL,
        action                 VARCHAR(30) NOT NULL,
        previous_status        VARCHAR(20) NOT NULL,
        new_status             VARCHAR(20) NOT NULL,
        confirmation_reference NVARCHAR(100) NOT NULL,
        note                   NVARCHAR(500) NULL,
        created_at             DATETIME2(0) NOT NULL
    );
GO
