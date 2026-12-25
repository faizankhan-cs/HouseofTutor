-- [TASK-16: Leave request] additive, safe to run twice
IF COL_LENGTH('dbo.Request','leave_status') IS NULL
    ALTER TABLE dbo.Request ADD leave_status VARCHAR(10) NULL;   -- Pending / Approved / Rejected
IF COL_LENGTH('dbo.Request','leave_reason') IS NULL
    ALTER TABLE dbo.Request ADD leave_reason VARCHAR(200) NULL;
