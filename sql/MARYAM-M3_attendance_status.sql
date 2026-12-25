-- [MARYAM-M3] Late / Excused. is_present stays: Late = present, Excused = not present and not counted.
IF COL_LENGTH('Request', 'attendance_status') IS NULL
    ALTER TABLE Request ADD attendance_status varchar(10) NULL
        CONSTRAINT CK_Request_attendance_status CHECK (attendance_status IN ('Late', 'Excused'));
IF COL_LENGTH('Study_Group_Attendance', 'attendance_status') IS NULL
    ALTER TABLE Study_Group_Attendance ADD attendance_status varchar(10) NULL
        CONSTRAINT CK_Study_Group_Attendance_status CHECK (attendance_status IN ('Late', 'Excused'));
