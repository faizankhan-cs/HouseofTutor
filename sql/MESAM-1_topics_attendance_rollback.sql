ALTER TABLE dbo.Course_Topic DROP CONSTRAINT DF_Course_Topic_active;
ALTER TABLE dbo.Course_Topic DROP COLUMN is_active;
ALTER TABLE dbo.Request DROP COLUMN attendance_remarks, verification_status, rejection_reason, verified_date;
ALTER TABLE dbo.Study_Group_Attendance DROP COLUMN attendance_remarks, verification_status, rejection_reason, verified_date;
