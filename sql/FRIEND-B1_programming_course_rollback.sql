-- [FRIEND-B1] Removes the programming-course flag.
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
IF COL_LENGTH('dbo.Course', 'is_programming') IS NOT NULL
BEGIN
    ALTER TABLE dbo.Course DROP CONSTRAINT DF_Course_IsProgramming;
    ALTER TABLE dbo.Course DROP COLUMN is_programming;
END
