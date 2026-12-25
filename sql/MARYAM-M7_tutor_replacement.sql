-- [MARYAM-M7] a student asks to change the tutor of a running one-to-one course
IF OBJECT_ID('dbo.Tutor_Replacement_Request','U') IS NULL
CREATE TABLE dbo.Tutor_Replacement_Request (
    replacement_id      INT IDENTITY(1,1) PRIMARY KEY,
    student_id          INT NOT NULL REFERENCES dbo.Student(student_id),
    course_id           INT NOT NULL,
    request_group_id    INT NOT NULL,
    current_tutor_id    INT NOT NULL REFERENCES dbo.Tutor(tutor_id),
    preferred_tutor_id  INT NULL,
    assigned_tutor_id   INT NULL,
    reason              VARCHAR(60) NOT NULL,
    description         VARCHAR(1000) NULL,
    status              VARCHAR(30) NOT NULL,
    admin_remarks       VARCHAR(500) NULL,
    tutor_reject_reason VARCHAR(500) NULL,
    completed_classes   INT NULL,
    transferred_classes INT NULL,
    settled_fee         DECIMAL(10,2) NULL,
    previous_rate       DECIMAL(10,2) NULL,
    new_rate            DECIMAL(10,2) NULL,
    request_date        DATETIME NOT NULL DEFAULT GETDATE(),
    transfer_date       DATETIME NULL
);
-- which class rows moved (audit, also used to undo a transfer by hand)
IF OBJECT_ID('dbo.Tutor_Replacement_Transfer','U') IS NULL
CREATE TABLE dbo.Tutor_Replacement_Transfer (
    transfer_id    INT IDENTITY(1,1) PRIMARY KEY,
    replacement_id INT NOT NULL REFERENCES dbo.Tutor_Replacement_Request(replacement_id),
    request_id     INT NOT NULL,
    from_tutor_id  INT NOT NULL,
    to_tutor_id    INT NOT NULL,
    transferred_at DATETIME NOT NULL DEFAULT GETDATE()
);
