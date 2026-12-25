-- [TASK-17: Test marks] additive, safe to run twice
IF OBJECT_ID('dbo.Test_Mark','U') IS NULL
CREATE TABLE dbo.Test_Mark (
    test_mark_id INT IDENTITY(1,1) PRIMARY KEY,
    tutor_id     INT NOT NULL REFERENCES dbo.Tutor(tutor_id),
    student_id   INT NOT NULL REFERENCES dbo.Student(student_id),
    course_id    INT NOT NULL REFERENCES dbo.Course(course_id),
    title        VARCHAR(100) NOT NULL,
    topic        VARCHAR(150) NULL,
    obtained     DECIMAL(6,2) NOT NULL,
    total        DECIMAL(6,2) NOT NULL,
    test_date    DATE NOT NULL,
    created_date DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT CK_Test_Mark_Range CHECK (total > 0 AND obtained >= 0 AND obtained <= total)
);
