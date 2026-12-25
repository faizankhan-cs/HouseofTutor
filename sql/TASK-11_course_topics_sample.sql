-- [TASK-11: Course topics] OPTIONAL SAMPLE DATA (run only if you want demo topics; the admin can also add them in the app)
-- Data Structures (course_id 3). Safe to re-run.
INSERT INTO dbo.Course_Topic (course_id, title, sort_order)
SELECT 3, v.title, v.ord FROM (VALUES ('Arrays',1),('Linked Lists',2),('Stacks',3),('Queues',4),('Trees',5)) AS v(title, ord)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Course_Topic t WHERE t.course_id = 3 AND t.title = v.title);
