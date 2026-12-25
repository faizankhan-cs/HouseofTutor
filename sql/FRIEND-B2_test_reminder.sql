-- TEST ONLY: moves demo class 58 (Ayesha / Sara, OOP) to 10 minutes from now.
-- Undo with FRIEND-B2_test_reminder_cleanup.sql
SET QUOTED_IDENTIFIER ON;
DECLARE @s DATETIME = DATEADD(MINUTE, 10, GETDATE());
UPDATE dbo.Request
SET class_date = CAST(@s AS DATE),
    [day]      = LEFT(DATENAME(WEEKDAY, @s), 3),
    [time]     = LOWER(LTRIM(RIGHT(CONVERT(VARCHAR(20), @s, 100), 7))) + '-11:59 pm'
WHERE request_id = 58;
DELETE FROM dbo.Class_Reminder WHERE request_id = 58;
DELETE FROM dbo.Notification WHERE related_request_id = 58 AND notification_type = 'UpcomingClassReminder';
