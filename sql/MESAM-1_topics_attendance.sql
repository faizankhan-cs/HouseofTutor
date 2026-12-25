-- [MESAM] topics can be switched off; attendance remarks and student verification
IF COL_LENGTH('dbo.Course_Topic','is_active') IS NULL
    ALTER TABLE dbo.Course_Topic ADD is_active BIT NOT NULL CONSTRAINT DF_Course_Topic_active DEFAULT 1;
IF COL_LENGTH('dbo.Request','attendance_remarks') IS NULL
    ALTER TABLE dbo.Request ADD attendance_remarks NVARCHAR(300) NULL, verification_status VARCHAR(10) NULL,
        rejection_reason NVARCHAR(500) NULL, verified_date DATETIME NULL;
IF COL_LENGTH('dbo.Study_Group_Attendance','attendance_remarks') IS NULL
    ALTER TABLE dbo.Study_Group_Attendance ADD attendance_remarks NVARCHAR(300) NULL, verification_status VARCHAR(10) NULL,
        rejection_reason NVARCHAR(500) NULL, verified_date DATETIME NULL;
