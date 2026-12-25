-- [FRIEND-B1] Admin marks which courses are programming courses. Safe to run more than once.
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF COL_LENGTH('dbo.Course', 'is_programming') IS NULL
BEGIN
    ALTER TABLE dbo.Course
        ADD is_programming BIT NOT NULL CONSTRAINT DF_Course_IsProgramming DEFAULT (0);

    -- First run only: courses with a lab, and Web Programming. Can be changed in Edit subject.
    EXEC('UPDATE dbo.Course SET is_programming = 1
          WHERE has_lab_component = 1 OR course_title = ''Web Programming''');
END
