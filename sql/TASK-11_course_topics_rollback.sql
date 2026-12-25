-- [TASK-11: Course topics] ROLLBACK: removes the table (and its data)
IF OBJECT_ID('dbo.Course_Topic') IS NOT NULL DROP TABLE dbo.Course_Topic;
