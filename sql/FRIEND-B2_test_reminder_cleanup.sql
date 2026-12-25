-- Puts demo class 58 back to Monday 28 Dec 2026, 4:00-5:00 pm and removes its test reminders.
SET QUOTED_IDENTIFIER ON;
UPDATE dbo.Request SET class_date = '2026-12-28', [day] = 'Mon', [time] = '4:00-5:00 pm' WHERE request_id = 58;
DELETE FROM dbo.Class_Reminder WHERE request_id = 58;
DELETE FROM dbo.Notification WHERE related_request_id = 58 AND notification_type = 'UpcomingClassReminder';
