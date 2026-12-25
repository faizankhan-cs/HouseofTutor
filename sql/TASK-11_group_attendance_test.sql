-- [TASK-11: Class attendance] GROUP ATTENDANCE TEST DATA   (run on database HouseofTutor)
-- Adds a second student (Hamza, student_id 2) to the SAME class as request 65
-- (tutor 3 Bilal, Data Structures, 2026-12-01, 4:00-5:00 pm, normally only Ayesha).
-- Then log in as bilal.tutor@demo.com, open All Classes and press Complete on that class:
-- the window must list BOTH students.
-- When finished run TASK-11_group_attendance_test_cleanup.sql.
IF NOT EXISTS (SELECT 1 FROM Request t JOIN Request o ON o.request_id = 65
               WHERE t.student_id = 2 AND t.tutor_id = o.tutor_id AND t.course_id = o.course_id
                 AND t.class_date = o.class_date AND t.Time = o.Time)
BEGIN
    INSERT INTO Request (student_id, tutor_id, course_id, request_date, Status, Time, class_date, day,
                         request_type, learning_mode, learning_duration, learning_duration_unit)
    SELECT 2, tutor_id, course_id, GETDATE(), 'Accepted', Time, class_date, day,
           'Normal', learning_mode, learning_duration, learning_duration_unit
    FROM Request WHERE request_id = 65;     -- request_group_id stays NULL so it is easy to recognise as test data
    PRINT 'Test row added.';
END
ELSE PRINT 'Student 2 already has a row in that slot - nothing added.';

-- what the tutor will see for that class (same tutor + course + date + time):
SELECT r.request_id, r.student_id, u.full_name, r.Status, r.topic_covered, r.is_present
FROM Request r
JOIN Request o ON o.request_id = 65
JOIN Student s ON s.student_id = r.student_id JOIN Users u ON u.user_id = s.user_id
WHERE r.tutor_id = o.tutor_id AND r.course_id = o.course_id AND r.class_date = o.class_date AND r.Time = o.Time
  AND r.Status IN ('Accepted','Complete');
