-- [GROUPFEE] study group sessions are paid: the price of a session is split among those who attended
IF OBJECT_ID('dbo.Study_Group_Fee','U') IS NULL
CREATE TABLE dbo.Study_Group_Fee (
    group_fee_id   INT IDENTITY(1,1) PRIMARY KEY,
    study_group_id INT NOT NULL REFERENCES dbo.Study_Group(study_group_id),
    student_id     INT NOT NULL REFERENCES dbo.Student(student_id),
    tutor_id       INT NOT NULL REFERENCES dbo.Tutor(tutor_id),
    course_id      INT NOT NULL,
    amount         DECIMAL(10,2) NOT NULL,
    sessions       INT NOT NULL,
    created_date   DATETIME NOT NULL DEFAULT GETDATE()
);
-- session_price NULL = not charged; group_fee_id NULL = not billed yet, 0 = waived by the tutor
IF COL_LENGTH('dbo.Study_Group_Attendance','session_price') IS NULL
    ALTER TABLE dbo.Study_Group_Attendance ADD session_price DECIMAL(10,2) NULL, group_fee_id INT NULL;
IF COL_LENGTH('dbo.Request','session_price') IS NULL
    ALTER TABLE dbo.Request ADD session_price DECIMAL(10,2) NULL, group_fee_id INT NULL;
IF COL_LENGTH('dbo.Payment','group_fee_id') IS NULL
    ALTER TABLE dbo.Payment ADD group_fee_id INT NULL;
