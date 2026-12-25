-- [TASK-21: Complaints] additive, safe to run twice
IF OBJECT_ID('dbo.Complaint','U') IS NULL
CREATE TABLE dbo.Complaint (
    complaint_id  INT IDENTITY(1,1) PRIMARY KEY,
    user_id       INT NOT NULL REFERENCES dbo.Users(user_id),
    subject       VARCHAR(100) NOT NULL,
    message       VARCHAR(1000) NOT NULL,
    status        VARCHAR(10) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Resolved')),
    reply         VARCHAR(1000) NULL,
    created_date  DATETIME NOT NULL DEFAULT GETDATE(),
    resolved_date DATETIME NULL
);
