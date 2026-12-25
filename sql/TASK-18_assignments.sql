-- [TASK-18: Assignments] additive, safe to run twice
IF OBJECT_ID('dbo.Assignment','U') IS NULL
CREATE TABLE dbo.Assignment (
    assignment_id  INT IDENTITY(1,1) PRIMARY KEY,
    tutor_id       INT NOT NULL REFERENCES dbo.Tutor(tutor_id),
    student_id     INT NOT NULL REFERENCES dbo.Student(student_id),
    course_id      INT NOT NULL REFERENCES dbo.Course(course_id),
    title          VARCHAR(100) NOT NULL,
    instructions   VARCHAR(500) NULL,
    due_date       DATE NOT NULL,
    total          DECIMAL(6,2) NOT NULL,
    created_date   DATETIME NOT NULL DEFAULT GETDATE(),
    file_path      VARCHAR(100) NULL,
    file_name      NVARCHAR(200) NULL,
    submitted_date DATETIME NULL,
    obtained       DECIMAL(6,2) NULL,
    remarks        VARCHAR(300) NULL,
    checked_date   DATETIME NULL,
    CONSTRAINT CK_Assignment_Marks CHECK (total > 0 AND (obtained IS NULL OR (obtained >= 0 AND obtained <= total)))
);

-- optional question file attached by the tutor
IF COL_LENGTH('dbo.Assignment','question_path') IS NULL
    ALTER TABLE dbo.Assignment ADD question_path VARCHAR(100) NULL, question_name NVARCHAR(200) NULL;
