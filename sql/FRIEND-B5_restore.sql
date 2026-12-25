-- [FRIEND-B5] restore appeals (safe to run twice)
SET QUOTED_IDENTIFIER ON;
GO
IF OBJECT_ID('Account_Restore_Request') IS NULL
CREATE TABLE Account_Restore_Request (
    restore_request_id int IDENTITY PRIMARY KEY,
    user_id int NOT NULL REFERENCES Users(user_id),
    request_message nvarchar(1000) NULL,
    request_status varchar(20) NOT NULL DEFAULT 'Pending',
    requested_at datetime2(0) NOT NULL,
    reviewed_by_user_id int NULL,
    reviewed_at datetime2(0) NULL,
    admin_remarks nvarchar(1000) NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_RestoreRequest_OnePendingPerUser')
CREATE UNIQUE INDEX UX_RestoreRequest_OnePendingPerUser ON Account_Restore_Request(user_id) WHERE request_status = 'Pending';
GO
