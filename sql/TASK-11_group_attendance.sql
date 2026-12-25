-- [TASK-11: Group attendance] run on database HouseofTutor (additive: one new table, nothing existing changes)
-- Stores the attendance of a STUDY GROUP for one class (date + time slot): topic + present/absent per member.
-- Saving the same group + date + time again edits the rows (unique key below).
IF OBJECT_ID('dbo.Study_Group_Attendance') IS NULL
BEGIN
    CREATE TABLE dbo.Study_Group_Attendance (
        attendance_id  INT IDENTITY(1,1) PRIMARY KEY,
        study_group_id INT NOT NULL REFERENCES dbo.Study_Group(study_group_id),
        class_date     DATE NOT NULL,
        class_time     VARCHAR(30) NOT NULL,                        -- tutor's slot, e.g. '4:00-5:00 pm'
        topic          VARCHAR(300) NOT NULL,
        student_id     INT NOT NULL REFERENCES dbo.Student(student_id),
        is_present     BIT NOT NULL,                                -- 1 Present, 0 Absent
        marked_date    DATETIME NOT NULL DEFAULT GETDATE(),
        CONSTRAINT UQ_Study_Group_Attendance UNIQUE (study_group_id, class_date, class_time, student_id)
    );
END
