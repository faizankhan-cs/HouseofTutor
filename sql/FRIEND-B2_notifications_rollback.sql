-- Removes the FRIEND-B2 tables (their data is lost).
IF OBJECT_ID('dbo.Class_Reminder', 'U') IS NOT NULL DROP TABLE dbo.Class_Reminder;
IF OBJECT_ID('dbo.Notification', 'U') IS NOT NULL DROP TABLE dbo.Notification;
