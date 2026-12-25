-- [FRIEND-B2] Stored notifications and class reminders. Safe to run more than once.
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF OBJECT_ID('dbo.Notification', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Notification (
        notification_id    BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Notification PRIMARY KEY,
        user_id            INT NOT NULL CONSTRAINT FK_Notification_User REFERENCES dbo.Users(user_id) ON DELETE CASCADE,
        notification_type  VARCHAR(40) NOT NULL,
        title              NVARCHAR(160) NOT NULL,
        message            NVARCHAR(1000) NOT NULL,
        related_request_id INT NULL,
        is_read            BIT NOT NULL CONSTRAINT DF_Notification_Read DEFAULT 0,
        created_at         DATETIME2(0) NOT NULL CONSTRAINT DF_Notification_Created DEFAULT SYSDATETIME(),
        read_at            DATETIME2(0) NULL,
        dedupe_key         VARCHAR(200) NOT NULL,
        CONSTRAINT UQ_Notification_Dedupe UNIQUE (user_id, dedupe_key)
    );
END
GO
IF OBJECT_ID('dbo.Class_Reminder', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Class_Reminder (
        reminder_id    INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Class_Reminder PRIMARY KEY,
        request_id     INT NOT NULL CONSTRAINT FK_Class_Reminder_Request REFERENCES dbo.Request(request_id) ON DELETE CASCADE,
        recipient_role VARCHAR(20) NOT NULL,
        sent_count     INT NOT NULL CONSTRAINT DF_Class_Reminder_Sent DEFAULT 0,
        last_sent_at   DATETIME NULL,
        is_accepted    BIT NOT NULL CONSTRAINT DF_Class_Reminder_Accepted DEFAULT 0,
        accepted_at    DATETIME NULL,
        created_date   DATETIME NOT NULL CONSTRAINT DF_Class_Reminder_Created DEFAULT GETDATE(),
        CONSTRAINT UQ_Class_Reminder UNIQUE (request_id, recipient_role)
    );
END
GO
