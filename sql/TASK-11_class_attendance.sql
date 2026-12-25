-- [TASK-11: Class attendance] Topic taught + Present/Absent flag, stored on the class row (Request = one student in one class).
-- Run against database HouseofTutor.
IF COL_LENGTH('dbo.Request','topic_covered') IS NULL
    ALTER TABLE dbo.Request ADD topic_covered VARCHAR(300) NULL;   -- [TASK-11] what the tutor taught in this class
IF COL_LENGTH('dbo.Request','is_present') IS NULL
    ALTER TABLE dbo.Request ADD is_present BIT NULL;               -- [TASK-11] NULL = not marked, 1 = Present, 0 = Absent
