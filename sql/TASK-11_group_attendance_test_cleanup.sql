-- [TASK-11: Class attendance] CLEANUP for TASK-11_group_attendance_test.sql   (run on database HouseofTutor)
-- 1) removes the test row of student 2 in the same slot as request 65 (only if it has no real course group)
DELETE t FROM Request t JOIN Request o ON o.request_id = 65
WHERE t.student_id = 2 AND t.request_id <> 65 AND t.request_group_id IS NULL
  AND t.tutor_id = o.tutor_id AND t.course_id = o.course_id AND t.class_date = o.class_date AND t.Time = o.Time;
-- 2) puts request 65 back to a not-yet-held class
UPDATE Request SET Status = 'Accepted', topic_covered = NULL, is_present = NULL WHERE request_id = 65;
SELECT request_id, student_id, Status, topic_covered, is_present FROM Request WHERE request_id = 65;
