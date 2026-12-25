-- [TASK-20: Announcements] additive, safe to run twice
IF OBJECT_ID('dbo.Announcement','U') IS NULL
CREATE TABLE dbo.Announcement (
    announcement_id INT IDENTITY(1,1) PRIMARY KEY,
    title           VARCHAR(100) NOT NULL,
    message         VARCHAR(1000) NOT NULL,
    audience        VARCHAR(10) NOT NULL CHECK (audience IN ('All','Student','Tutor','Parent')),
    created_date    DATETIME NOT NULL DEFAULT GETDATE()
);
