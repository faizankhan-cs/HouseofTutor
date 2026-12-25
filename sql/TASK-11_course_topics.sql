-- [TASK-11: Course topics] run on database HouseofTutor (additive: one new table)
-- Topics (e.g. T1, T2, T3) that the ADMIN defines per course; the tutor picks them when marking attendance.
IF OBJECT_ID('dbo.Course_Topic') IS NULL
BEGIN
    CREATE TABLE dbo.Course_Topic (
        topic_id     INT IDENTITY(1,1) PRIMARY KEY,
        course_id    INT NOT NULL REFERENCES dbo.Course(course_id),
        title        VARCHAR(150) NOT NULL,
        sort_order   INT NOT NULL DEFAULT 0,
        created_date DATETIME NOT NULL DEFAULT GETDATE(),
        CONSTRAINT UQ_Course_Topic UNIQUE (course_id, title)
    );
END
