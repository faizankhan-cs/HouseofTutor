ALTER TABLE Request DROP CONSTRAINT CK_Request_attendance_status;
ALTER TABLE Request DROP COLUMN attendance_status;
ALTER TABLE Study_Group_Attendance DROP CONSTRAINT CK_Study_Group_Attendance_status;
ALTER TABLE Study_Group_Attendance DROP COLUMN attendance_status;
