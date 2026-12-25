/* =====================================================================
   House of Tutor - DEMO DATA SEED  (data only, no schema changes)

   Run:  sqlcmd -S "FaizanThinkBook\SQLEXPRESS03" -d HouseofTutor -E -C -i seed_demo_data.sql
   Undo: demo-seed\reset_demo_data.sql   (WIPES ALL TABLES - demo DB only)

   Logins (see bottom of this file for the full table):
     Admin   admin123@gmail.com        / 123
     Tutors  <name>.tutor@demo.com     / Demo@123
     Student <name>.student@demo.com   / Demo@123
     Parent  login = father CNIC (e.g. 3520112345671), password = last 5 digits

   Dates are relative to today, so upcoming classes stay "upcoming" whenever
   the script is run.
   ===================================================================== */
SET QUOTED_IDENTIFIER ON;   -- sqlcmd defaults to OFF; Course has a computed column that requires ON
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET LANGUAGE us_english;

IF EXISTS (SELECT 1 FROM Users)
BEGIN
    PRINT 'Users table is not empty - seed skipped. Run reset_demo_data.sql first if you want a fresh seed.';
    RETURN;
END

BEGIN TRAN;

DECLARE @d0 DATE = CAST(GETDATE() AS DATE);
DECLARE @pw VARCHAR(20) = 'Demo@123';

/* ---------------------------------------------------------------- ADMIN */
INSERT Users(full_name,email,phone,cnic,password,role)
VALUES ('System Admin','admin123@gmail.com',NULL,NULL,'123','Admin');
DECLARE @adm INT = SCOPE_IDENTITY();

/* -------------------------------------------------------------- COURSES */
INSERT Course(course_title,admin_set_min_hourly_rate,admin_set_max_hourly_rate,has_lab_component,standard_duration_weeks,standard_classes_per_week)
VALUES ('Calculus I',500,1500,0,4,2),
       ('Object Oriented Programming',800,2000,1,4,2),
       ('Data Structures',800,2200,1,3,2),
       ('Physics I',600,1600,0,3,2),
       ('Database Systems',900,2400,1,4,2),
       ('Web Programming',700,2000,0,2,3),
       ('Linear Algebra',500,1400,0,2,2),
       ('English Composition',400,1200,0,2,2);

DECLARE @c1 INT,@c2 INT,@c3 INT,@c4 INT,@c5 INT,@c6 INT,@c7 INT,@c8 INT;
SELECT @c1=course_id FROM Course WHERE course_title='Calculus I';
SELECT @c2=course_id FROM Course WHERE course_title='Object Oriented Programming';
SELECT @c3=course_id FROM Course WHERE course_title='Data Structures';
SELECT @c4=course_id FROM Course WHERE course_title='Physics I';
SELECT @c5=course_id FROM Course WHERE course_title='Database Systems';
SELECT @c6=course_id FROM Course WHERE course_title='Web Programming';
SELECT @c7=course_id FROM Course WHERE course_title='Linear Algebra';
SELECT @c8=course_id FROM Course WHERE course_title='English Composition';

INSERT Course_Code(course_id,institute,course_code,program,description) VALUES
 (@c1,'FAST NUCES','MT1003','BS Computer Science','Calculus and Analytical Geometry'),
 (@c1,'COMSATS University','MTH101','BS Software Engineering','Calculus I'),
 (@c2,'FAST NUCES','CS1004','BS Computer Science','Object Oriented Programming'),
 (@c2,'COMSATS University','CSC241','BS Software Engineering','Object Oriented Programming'),
 (@c3,'FAST NUCES','CS2001','BS Computer Science','Data Structures'),
 (@c4,'FAST NUCES','NS1001','BS Computer Science','Applied Physics'),
 (@c5,'FAST NUCES','CS2005','BS Computer Science','Database Systems'),
 (@c6,'FAST NUCES','CS3037','BS Computer Science','Web Programming'),
 (@c7,'FAST NUCES','MT1008','BS Computer Science','Linear Algebra'),
 (@c8,'LUMS','ENGL101','BS Computer Science','English Composition and Comprehension');

INSERT Programming_Language(language_name,status) VALUES
 ('C++',1),('Java',1),('Python',1),('JavaScript',1),('C#',1),('SQL',1);
DECLARE @lCpp INT,@lJava INT,@lPy INT,@lJs INT,@lSql INT;
SELECT @lCpp=language_id FROM Programming_Language WHERE language_name='C++';
SELECT @lJava=language_id FROM Programming_Language WHERE language_name='Java';
SELECT @lPy=language_id FROM Programming_Language WHERE language_name='Python';
SELECT @lJs=language_id FROM Programming_Language WHERE language_name='JavaScript';
SELECT @lSql=language_id FROM Programming_Language WHERE language_name='SQL';

/* ---------------------------------------------------------- TUTOR USERS */
INSERT Users(full_name,email,phone,cnic,password,role) VALUES
 ('Ahmed Raza',   'ahmed.tutor@demo.com',  '0300-1111101','3520111111101',@pw,'Tutor'),
 ('Sara Khan',    'sara.tutor@demo.com',   '0300-1111102','3520111111102',@pw,'Tutor'),
 ('Bilal Hussain','bilal.tutor@demo.com',  '0300-1111103','3520111111103',@pw,'Tutor'),
 ('Hina Malik',   'hina.tutor@demo.com',   '0300-1111104','3520111111104',@pw,'Tutor'),
 ('Usman Tariq',  'usman.tutor@demo.com',  '0300-1111105','3520111111105',@pw,'Tutor'),
 ('Zara Ahmed',   'zara.tutor@demo.com',   '0300-1111106','3520111111106',@pw,'Tutor'),
 ('Kamran Shah',  'kamran.tutor@demo.com', '0300-1111107','3520111111107',@pw,'Tutor');

INSERT Tutor(user_id,qualification,experience,location,radius,status,Latitude,Longitude,teaching_mode)
SELECT u.user_id, v.q, v.exp, v.loc, v.rad, v.st, v.lat, v.lng, v.mode
FROM (VALUES
 ('ahmed.tutor@demo.com','MS Mathematics',5,'Gulberg III, Lahore',15,'Approved',31.5204,74.3587,'Visiting'),
 ('sara.tutor@demo.com','BS Computer Science',3,'Model Town, Lahore',10,'Approved',31.4826,74.3239,'Visiting'),
 ('bilal.tutor@demo.com','MS Software Engineering',6,NULL,NULL,'Approved',NULL,NULL,'Non-Visiting'),
 ('hina.tutor@demo.com','MPhil Physics',8,'DHA Phase 5, Lahore',20,'Approved',31.4697,74.4089,'Visiting'),
 ('usman.tutor@demo.com','BS Computer Science',1,'Johar Town, Lahore',12,'Pending',31.4697,74.2728,'Visiting'),
 ('zara.tutor@demo.com','BS Information Technology',2,NULL,NULL,'Pending',NULL,NULL,'Non-Visiting'),
 ('kamran.tutor@demo.com','MSc Mathematics',4,'Wapda Town, Lahore',8,'Blocked',31.4322,74.2723,'Visiting')
) v(email,q,exp,loc,rad,st,lat,lng,mode)
JOIN Users u ON u.email=v.email;

DECLARE @t1 INT,@t2 INT,@t3 INT,@t4 INT,@t5 INT,@t6 INT,@t7 INT;
SELECT @t1=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='ahmed.tutor@demo.com';
SELECT @t2=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='sara.tutor@demo.com';
SELECT @t3=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='bilal.tutor@demo.com';
SELECT @t4=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='hina.tutor@demo.com';
SELECT @t5=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='usman.tutor@demo.com';
SELECT @t6=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='zara.tutor@demo.com';
SELECT @t7=t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='kamran.tutor@demo.com';

/* ------------------------------------------------- TUTOR COURSES + RATES */
INSERT Tutor_Course(tutor_id,course_id,grade,is_completed,completed_date,institute,lab_completed,grade_verification_status,verified_by,verified_date,verification_remarks)
VALUES
 (@t1,@c1,'A', 0,NULL,'FAST NUCES',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t1,@c7,'A-',0,NULL,'FAST NUCES',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t1,@c4,'B+',0,NULL,'LUMS',NULL,'Pending',NULL,NULL,NULL),
 (@t2,@c2,'A', 0,NULL,'FAST NUCES',1,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t2,@c3,'A-',0,NULL,'FAST NUCES',1,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t2,@c6,'A', 0,NULL,'FAST NUCES',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t3,@c5,'A', 1,DATEADD(day,-15,GETDATE()),'NUST',1,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t3,@c3,'B+',0,NULL,'NUST',1,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t3,@c2,'A-',0,NULL,'NUST',1,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t4,@c1,'A', 0,NULL,'LUMS',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t4,@c4,'A-',1,DATEADD(day,-12,GETDATE()),'LUMS',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t4,@c8,'A', 0,NULL,'LUMS',NULL,'Verified',@adm,GETDATE(),'Transcript checked'),
 (@t5,@c2,'B+',0,NULL,'COMSATS University',0,'Pending',NULL,NULL,NULL),
 (@t5,@c6,'A-',0,NULL,'COMSATS University',NULL,'Pending',NULL,NULL,NULL),
 (@t6,@c5,'A', 0,NULL,'PUCIT',0,'Pending',NULL,NULL,NULL),
 (@t7,@c1,'A-',0,NULL,'UET Lahore',NULL,'Verified',@adm,GETDATE(),'Transcript checked');

INSERT Tutor_Course_Programming_Language(tutor_id,course_id,language_id) VALUES
 (@t2,@c2,@lCpp),(@t2,@c2,@lJava),(@t2,@c3,@lCpp),(@t2,@c6,@lJs),
 (@t3,@c2,@lJava),(@t3,@c3,@lPy),(@t3,@c5,@lSql),
 (@t5,@c2,@lCpp),(@t5,@c6,@lJs),(@t6,@c5,@lSql);

INSERT Tutor_Course_Rate(tutor_id,course_id,hourly_rate,admin_set_min_hourly_rate,admin_set_max_hourly_rate)
SELECT v.t,v.c,v.r,c.admin_set_min_hourly_rate,c.admin_set_max_hourly_rate
FROM (VALUES
 (@t1,@c1,900),(@t1,@c7,800),(@t1,@c4,1000),
 (@t2,@c2,1400),(@t2,@c3,1500),(@t2,@c6,1200),
 (@t3,@c5,1600),(@t3,@c3,1300),(@t3,@c2,1500),
 (@t4,@c1,1000),(@t4,@c4,1100),(@t4,@c8,800),
 (@t5,@c2,1000),(@t5,@c6,900),(@t6,@c5,1500),(@t7,@c1,700)
) v(t,c,r) JOIN Course c ON c.course_id=v.c;

INSERT Tutor_Course_Evidence(tutor_id,course_id,evidence_type,file_name,file_path,verification_status,verified_by,verified_date,remarks)
VALUES
 (@t1,@c1,'Transcript','ahmed_calculus_transcript.pdf','/uploads/demo/ahmed_calculus_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
 (@t2,@c2,'Transcript','sara_oop_transcript.pdf','/uploads/demo/sara_oop_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
 (@t2,@c3,'Certificate','sara_ds_certificate.pdf','/uploads/demo/sara_ds_certificate.pdf','Verified',@adm,GETDATE(),'OK'),
 (@t3,@c5,'Transcript','bilal_db_transcript.pdf','/uploads/demo/bilal_db_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
 (@t4,@c4,'Transcript','hina_physics_transcript.pdf','/uploads/demo/hina_physics_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
 (@t1,@c4,'Transcript','ahmed_physics_transcript.pdf','/uploads/demo/ahmed_physics_transcript.pdf','Pending',NULL,NULL,NULL),
 (@t5,@c2,'Transcript','usman_oop_transcript.pdf','/uploads/demo/usman_oop_transcript.pdf','Pending',NULL,NULL,NULL),
 (@t5,@c6,'Certificate','usman_web_certificate.pdf','/uploads/demo/usman_web_certificate.pdf','Pending',NULL,NULL,NULL),
 (@t6,@c5,'Transcript','zara_db_transcript.pdf','/uploads/demo/zara_db_transcript.pdf','Pending',NULL,NULL,NULL);

INSERT Tutor_Previous_Teacher(tutor_id,teacher_name,institute,course_id,study_year,description) VALUES
 (@t1,'Dr. Imran Qureshi','FAST NUCES',@c1,2019,'Taught Calculus I, very concept-driven'),
 (@t2,'Prof. Naveed Ahmed','FAST NUCES',@c2,2021,'OOP with C++ and Java'),
 (@t3,'Dr. Farhan Saeed','NUST',@c5,2020,'Database Systems and SQL tuning'),
 (@t4,'Dr. Ayesha Siddiqui','LUMS',@c4,2018,'Applied Physics');

/* ------------------------------------------------- TUTOR SCHEDULE SLOTS */
;WITH d(day) AS (SELECT * FROM (VALUES ('Mon'),('Tue'),('Wed'),('Thu'),('Fri'),('Sat'),('Sun')) x(day)),
      s(tm)  AS (SELECT * FROM (VALUES ('4:00-5:00 pm'),('5:00-6:00 pm')) x(tm)),
      t(tid) AS (SELECT * FROM (VALUES (@t1),(@t2),(@t4),(@t3)) x(tid))
INSERT Schedule(tutor_id,day,time,start_date,end_date,Type)
SELECT t.tid,d.day,s.tm,NULL,NULL,'Long Time' FROM t CROSS JOIN d CROSS JOIN s;
-- Bilal (non-visiting) gets an extra evening slot; Ahmed also has a dated "Short Time" slot
INSERT Schedule(tutor_id,day,time,start_date,end_date,Type) VALUES
 (@t3,'Mon','7:00-8:00 pm',NULL,NULL,'Long Time'),
 (@t3,'Wed','7:00-8:00 pm',NULL,NULL,'Long Time'),
 (@t1,'Sat','10:00-11:00 am',@d0,DATEADD(day,30,@d0),'Short Time');

/* ------------------------------------------------------- STUDENT USERS */
INSERT Users(full_name,email,phone,cnic,password,role) VALUES
 ('Ayesha Khalid', 'ayesha.student@demo.com', '0301-2222201','3520222222201',@pw,'Student'),
 ('Hamza Khalid',  'hamza.student@demo.com',  '0301-2222202','3520222222202',@pw,'Student'),
 ('Fatima Anwar',  'fatima.student@demo.com', '0301-2222203','3520222222203',@pw,'Student'),
 ('Omar Farooq',   'omar.student@demo.com',   '0301-2222204','3520222222204',@pw,'Student'),
 ('Zainab Qureshi','zainab.student@demo.com', '0301-2222205','3520222222205',@pw,'Student'),
 ('Daniyal Butt',  'daniyal.student@demo.com','0301-2222206','3520222222206',@pw,'Student');

-- Parent accounts exactly as AuthController creates them: email = cnic = father CNIC, password = last 5 digits
INSERT Users(full_name,email,phone,cnic,password,role) VALUES
 ('Khalid Mehmood','3520112345671','0322-3333301','3520112345671','45671','Parent'),
 ('Anwar Siddiqui','3520198765432','0322-3333302','3520198765432','65432','Parent'),
 ('Farooq Ahmed',  '3520155555551','0322-3333303','3520155555551','55551','Parent'),
 ('Tariq Qureshi', '3520166666662','0322-3333304','3520166666662','66662','Parent'),
 ('Rashid Butt',   '3520177777773','0322-3333305','3520177777773','77773','Parent');

INSERT Student(user_id,status,location,Latitude,Longitude,Father_Cnic,fee_responsibility)
SELECT u.user_id,'Active',v.loc,v.lat,v.lng,v.fcnic,v.fee
FROM (VALUES
 ('ayesha.student@demo.com','Gulberg II, Lahore',31.5170,74.3500,'3520112345671','ByParent'),
 ('hamza.student@demo.com','Gulberg II, Lahore',31.5180,74.3520,'3520112345671','ByParent'),
 ('fatima.student@demo.com','DHA Phase 4, Lahore',31.4780,74.4000,'3520198765432','ByParent'),
 ('omar.student@demo.com','Model Town, Lahore',31.4850,74.3260,'3520155555551','ByMe'),
 ('zainab.student@demo.com','Johar Town, Lahore',31.4690,74.2700,'3520166666662','ByMe'),
 ('daniyal.student@demo.com','Faisal Town, Lahore',31.5100,74.3300,'3520177777773','ByMe')
) v(email,loc,lat,lng,fcnic,fee) JOIN Users u ON u.email=v.email;

DECLARE @s1 INT,@s2 INT,@s3 INT,@s4 INT,@s5 INT,@s6 INT;
SELECT @s1=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='ayesha.student@demo.com';
SELECT @s2=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='hamza.student@demo.com';
SELECT @s3=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='fatima.student@demo.com';
SELECT @s4=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='omar.student@demo.com';
SELECT @s5=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='zainab.student@demo.com';
SELECT @s6=s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='daniyal.student@demo.com';

;WITH d(day) AS (SELECT * FROM (VALUES ('Mon'),('Tue'),('Wed'),('Thu'),('Fri'),('Sat'),('Sun')) x(day)),
      s(tm)  AS (SELECT * FROM (VALUES ('4:00-5:00 pm'),('5:00-6:00 pm')) x(tm)),
      st(sid) AS (SELECT * FROM (VALUES (@s1),(@s2),(@s3),(@s4),(@s5),(@s6)) x(sid))
INSERT Student_Schedule(student_id,day,time,start_date,end_date,Type)
SELECT st.sid,d.day,s.tm,NULL,NULL,'Long Time' FROM st CROSS JOIN d CROSS JOIN s;

INSERT Student_Course(student_id,course_id,grade,preferred_language_id) VALUES
 (@s1,@c1,'B',NULL),(@s1,@c2,'B+',@lJava),(@s1,@c3,'B',@lCpp),
 (@s2,@c2,'C+',@lCpp),(@s2,@c3,'B',@lCpp),
 (@s3,@c4,'B',NULL),(@s3,@c1,'B-',NULL),(@s3,@c7,'B',NULL),
 (@s4,@c5,'B+',@lSql),(@s4,@c3,'B',@lPy),
 (@s5,@c6,'A-',@lJs),(@s5,@c8,'B',NULL),
 (@s6,@c1,'C',NULL),(@s6,@c7,'C+',NULL);

INSERT Student_Course_Content(student_id,course_id,title,file_name,file_path,description) VALUES
 (@s1,@c1,'Calculus - Week 1 Notes','calc_week1.pdf','/uploads/demo/calc_week1.pdf','Limits and continuity'),
 (@s1,@c1,'Calculus - Practice Set','calc_practice.pdf','/uploads/demo/calc_practice.pdf','Derivatives practice problems'),
 (@s2,@c2,'OOP - Inheritance Slides','oop_inheritance.pdf','/uploads/demo/oop_inheritance.pdf','Inheritance and polymorphism'),
 (@s3,@c4,'Physics - Kinematics','physics_kinematics.pdf','/uploads/demo/physics_kinematics.pdf','Motion in 1D and 2D'),
 (@s4,@c5,'DB - ER Diagrams','db_er.pdf','/uploads/demo/db_er.pdf','Entity relationship modelling');

/* ----------------------------------------------- REQUESTS / PLANS / CLASSES
   One #grp row per Request_Group; #cls rows become Request rows.            */
CREATE TABLE #grp(g INT, sid INT, cid INT, gstatus VARCHAR(30), pstatus VARCHAR(20), ptutor INT, gid INT NULL);
INSERT #grp(g,sid,cid,gstatus,pstatus,ptutor) VALUES
 (1,@s1,@c1,'Accepted' ,'Approved' ,@t1),   -- ongoing Calculus (Ahmed)
 (2,@s2,@c2,'Accepted' ,'Completed',@t2),   -- all OOP classes done, course not yet finalised
 (3,@s3,@c4,'Accepted' ,'Completed',@t4),   -- Physics finished + fee + payments (ByParent)
 (4,@s4,@c5,'Accepted' ,'Completed',@t3),   -- Database finished + fee + payments (ByMe)
 (5,@s5,@c6,'Accepted' ,'Approved' ,@t2),   -- ongoing Web Programming (Sara)
 (6,@s6,@c1,'Searching','Pending'  ,NULL),  -- tutor inbox: Ahmed pending, Hina queued
 (7,@s1,@c3,'Searching','Pending'  ,NULL),  -- tutor inbox: Sara pending, Bilal queued
 (8,@s5,@c8,'Rejected' ,'Rejected' ,NULL),  -- Hina rejected
 (9,@s3,@c7,'Cancelled','Pending'  ,NULL);  -- student cancelled

INSERT Request_Group(student_id,course_id,created_date,status)
SELECT sid,cid,DATEADD(day,-1,GETDATE()),gstatus FROM #grp ORDER BY g;
-- map groups back (inserted in g order, so identity order == g order)
;WITH n AS (SELECT group_id=request_group_id, rn=ROW_NUMBER() OVER (ORDER BY request_group_id) FROM Request_Group)
UPDATE gp SET gp.gid=n.group_id FROM #grp gp JOIN n ON n.rn=gp.g;

INSERT Request_Course_Plan(request_group_id,original_duration_weeks,original_classes_per_week,requested_duration_weeks,requested_classes_per_week,total_classes,plan_type,start_date,target_end_date,status,created_date,tutor_remarks,approved_date,approved_by_tutor_id,class_duration_minutes)
SELECT gp.gid,c.standard_duration_weeks,c.standard_classes_per_week,c.standard_duration_weeks,c.standard_classes_per_week,
       c.standard_duration_weeks*c.standard_classes_per_week,'Normal',
       CASE gp.g WHEN 1 THEN DATEADD(day,-10,@d0) WHEN 2 THEN DATEADD(day,-30,@d0) WHEN 3 THEN DATEADD(day,-40,@d0)
                 WHEN 4 THEN DATEADD(day,-35,@d0) WHEN 5 THEN DATEADD(day,-3,@d0) ELSE DATEADD(day,3,@d0) END,
       NULL,gp.pstatus,DATEADD(day,-1,GETDATE()),
       CASE WHEN gp.pstatus IN('Approved','Completed') THEN 'Happy to teach this course.' ELSE NULL END,
       CASE WHEN gp.pstatus IN('Approved','Completed') THEN DATEADD(day,-1,GETDATE()) END,
       gp.ptutor,60
FROM #grp gp JOIN Course c ON c.course_id=gp.cid;

CREATE TABLE #cls(g INT, tid INT, dd INT, st VARCHAR(20), seq INT NULL, tm VARCHAR(20) DEFAULT '4:00-5:00 pm');
INSERT #cls(g,tid,dd,st,seq) VALUES
 -- g1 Ayesha / Calculus / Ahmed : 3 done, 5 upcoming, 1 cancelled
 (1,@t1,-10,'Complete',NULL),(1,@t1,-8,'Complete',NULL),(1,@t1,-5,'Complete',NULL),
 (1,@t1,2,'Accepted',NULL),(1,@t1,4,'Accepted',NULL),(1,@t1,6,'Accepted',NULL),(1,@t1,9,'Accepted',NULL),(1,@t1,11,'Accepted',NULL),
 (1,@t1,15,'Cancelled',NULL),
 -- g2 Hamza / OOP / Sara : 8 done
 (2,@t2,-30,'Complete',NULL),(2,@t2,-27,'Complete',NULL),(2,@t2,-23,'Complete',NULL),(2,@t2,-20,'Complete',NULL),
 (2,@t2,-16,'Complete',NULL),(2,@t2,-13,'Complete',NULL),(2,@t2,-9,'Complete',NULL),(2,@t2,-6,'Complete',NULL),
 -- g3 Fatima / Physics / Hina : 6 done
 (3,@t4,-40,'Complete',NULL),(3,@t4,-37,'Complete',NULL),(3,@t4,-33,'Complete',NULL),(3,@t4,-30,'Complete',NULL),(3,@t4,-26,'Complete',NULL),(3,@t4,-23,'Complete',NULL),
 -- g4 Omar / Database / Bilal : 8 done
 (4,@t3,-35,'Complete',NULL),(4,@t3,-32,'Complete',NULL),(4,@t3,-28,'Complete',NULL),(4,@t3,-25,'Complete',NULL),
 (4,@t3,-21,'Complete',NULL),(4,@t3,-18,'Complete',NULL),(4,@t3,-14,'Complete',NULL),(4,@t3,-11,'Complete',NULL),
 -- g5 Zainab / Web / Sara : 1 done, 5 upcoming
 (5,@t2,-3,'Complete',NULL),(5,@t2,1,'Accepted',NULL),(5,@t2,3,'Accepted',NULL),(5,@t2,5,'Accepted',NULL),(5,@t2,8,'Accepted',NULL),(5,@t2,10,'Accepted',NULL),
 -- g6 Daniyal / Calculus : Ahmed pending (inbox), Hina queued
 (6,@t1,3,'Pending',1),(6,@t4,3,'Queued',2),
 -- g7 Ayesha / Data Structures : Sara pending (inbox), Bilal queued
 (7,@t2,4,'Pending',1),(7,@t3,4,'Queued',2),
 -- g8 Zainab / English : Hina rejected
 (8,@t4,2,'Rejected',1),
 -- g9 Fatima / Linear Algebra : cancelled by student
 (9,@t1,2,'Cancelled',1);

INSERT Request(student_id,tutor_id,course_id,request_date,Status,Time,class_date,day,request_type,parent_request_id,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline)
SELECT gp.sid,c.tid,gp.cid,DATEADD(day,-1,GETDATE()),c.st,
       LEFT(DATENAME(weekday,DATEADD(day,c.dd,@d0)),3)+', '+c.tm,
       DATEADD(day,c.dd,@d0),LEFT(DATENAME(weekday,DATEADD(day,c.dd,@d0)),3),
       'Normal',NULL,'SpecificTime',4,'Weeks',gp.gid,c.seq,
       CASE WHEN c.st='Pending' THEN DATEADD(day,7,GETDATE()) END
FROM #cls c JOIN #grp gp ON gp.g=c.g;

-- groups that already have an active request point at it
UPDATE rg SET current_request_id=(SELECT TOP 1 r.request_id FROM Request r WHERE r.request_group_id=rg.request_group_id AND r.Status IN('Pending','Accepted') ORDER BY r.tutor_sequence,r.request_id)
FROM Request_Group rg WHERE rg.status IN('Searching','Accepted');

-- reschedule / preschedule requests (no group, as the controllers expect)
DECLARE @g1 INT,@g5 INT; SELECT @g1=gid FROM #grp WHERE g=1; SELECT @g5=gid FROM #grp WHERE g=5;
DECLARE @p1 INT = (SELECT TOP 1 request_id FROM Request WHERE request_group_id=@g5 AND class_date=DATEADD(day,3,@d0));
DECLARE @p2 INT = (SELECT TOP 1 request_id FROM Request WHERE request_group_id=@g1 AND class_date=DATEADD(day,6,@d0));
INSERT Request(student_id,tutor_id,course_id,request_date,Status,Time,class_date,day,request_type,parent_request_id,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline) VALUES
 (@s5,@t2,@c6,GETDATE(),'RequestedByStudent',LEFT(DATENAME(weekday,DATEADD(day,12,@d0)),3)+', 5:00-6:00 pm',DATEADD(day,12,@d0),LEFT(DATENAME(weekday,DATEADD(day,12,@d0)),3),'Reschedule',@p1,'SpecificTime',2,'Weeks',NULL,NULL,NULL),
 (@s1,@t1,@c1,GETDATE(),'RequestedByTutor',  LEFT(DATENAME(weekday,DATEADD(day,14,@d0)),3)+', 5:00-6:00 pm',DATEADD(day,14,@d0),LEFT(DATENAME(weekday,DATEADD(day,14,@d0)),3),'Reschedule',@p2,'SpecificTime',4,'Weeks',NULL,NULL,NULL),
 (@s1,@t1,@c1,GETDATE(),'RequestedByStudent',LEFT(DATENAME(weekday,DATEADD(day,7,@d0)),3)+', 5:00-6:00 pm', DATEADD(day,7,@d0), LEFT(DATENAME(weekday,DATEADD(day,7,@d0)),3), 'Preschedule',NULL,'SpecificTime',4,'Weeks',NULL,NULL,NULL);

-- Course_Plan_Session rows for every plan that has live classes
INSERT Course_Plan_Session(plan_id,class_number,week_number,class_date,start_time,end_time,status)
SELECT p.plan_id,
       ROW_NUMBER() OVER (PARTITION BY p.plan_id ORDER BY r.class_date,r.request_id),
       (ROW_NUMBER() OVER (PARTITION BY p.plan_id ORDER BY r.class_date,r.request_id)-1)/p.requested_classes_per_week+1,
       r.class_date,'16:00','17:00',
       CASE r.Status WHEN 'Complete' THEN 'Completed' ELSE 'Scheduled' END
FROM Request r JOIN Request_Course_Plan p ON p.request_group_id=r.request_group_id
WHERE r.Status IN('Complete','Accepted');

/* ------------------------------------- FINALISED COURSES: FEES + PAYMENTS */
-- fee = classes(1h each) x tutor hourly rate, exactly as TutorController finalises it
INSERT Student_Course_Fee(student_id,tutor_id,course_id,total_fee,created_date,fee_responsibility) VALUES
 (@s3,@t4,@c4,6600.00, DATEADD(day,-22,GETDATE()),'ByParent'),   -- 6 x 1100
 (@s4,@t3,@c5,12800.00,DATEADD(day,-10,GETDATE()),'ByMe');       -- 8 x 1600
DECLARE @f1 INT=(SELECT fee_id FROM Student_Course_Fee WHERE student_id=@s3);
DECLARE @f2 INT=(SELECT fee_id FROM Student_Course_Fee WHERE student_id=@s4);
INSERT Payment(fee_id,amount,payment_type,payment_date,parent_status,tutor_status,remarks) VALUES
 (@f1,3000,'Partial',DATEADD(day,-20,GETDATE()),'Sent','Received',   'Bank transfer - first instalment'),
 (@f1,1500,'Partial',DATEADD(day,-8, GETDATE()),'Sent','Pending',    'Easypaisa - second instalment'),
 (@f1,2100,'Partial',DATEADD(day,-3, GETDATE()),'Sent','NotReceived','Parent says sent, tutor disagrees'),
 (@f2,4000,'Partial',DATEADD(day,-9, GETDATE()),'Sent','Received',   'Cash handed over'),
 (@f2,2000,'Partial',DATEADD(day,-2, GETDATE()),'Sent','Pending',    'JazzCash');

/* ---------------------------------------------------------------- FEEDBACK */
INSERT Feedback(student_id,tutor_id,course_id,rating,comment,feedback_date,feedback_by) VALUES
 (@s3,@t4,@c4,5,'Excellent explanations, made Physics easy.',DATEADD(day,-21,GETDATE()),'Student'),
 (@s4,@t3,@c5,4,'Very knowledgeable, sessions were a bit fast.',DATEADD(day,-10,GETDATE()),'Student'),
 (@s2,@t2,@c2,5,'Best OOP tutor, clear and patient.',DATEADD(day,-5,GETDATE()),'Student'),
 (@s1,@t1,@c1,4,'Good so far, concepts are getting clearer.',DATEADD(day,-4,GETDATE()),'Student'),
 (@s3,@t4,@c4,4,'Punctual and hard-working student.',DATEADD(day,-21,GETDATE()),'Tutor'),
 (@s4,@t3,@c5,5,'Great attitude and consistent homework.',DATEADD(day,-10,GETDATE()),'Tutor');

/* ----------------------------------------------------- FRIENDS + STUDY GROUPS */
INSERT Student_Friend(student_id,friend_student_id,status,requested_date,accepted_date) VALUES
 (@s1,@s2,'Accepted',DATEADD(day,-20,GETDATE()),DATEADD(day,-19,GETDATE())),
 (@s1,@s3,'Accepted',DATEADD(day,-15,GETDATE()),DATEADD(day,-14,GETDATE())),
 (@s4,@s1,'Pending', GETDATE(),NULL),
 (@s5,@s1,'Pending', GETDATE(),NULL),
 (@s6,@s1,'Rejected',DATEADD(day,-6,GETDATE()),NULL),
 (@s3,@s6,'Blocked', DATEADD(day,-9,GETDATE()),NULL);

INSERT Study_Group(group_name,created_by_student_id,course_id,tutor_id,max_students,status) VALUES
 ('Calculus Crew',@s1,@c1,@t1,5,'Active'),
 ('DS Study Circle',@s2,@c3,NULL,6,'Open');
DECLARE @sg1 INT=(SELECT study_group_id FROM Study_Group WHERE group_name='Calculus Crew');
DECLARE @sg2 INT=(SELECT study_group_id FROM Study_Group WHERE group_name='DS Study Circle');
INSERT Study_Group_Member(study_group_id,student_id,status) VALUES
 (@sg1,@s1,'Active'),(@sg1,@s2,'Active'),(@sg1,@s6,'Active'),(@sg2,@s2,'Active');
INSERT Study_Group_Invitation(study_group_id,invited_student_id,invited_by_student_id,status) VALUES
 (@sg1,@s3,@s1,'Pending'),(@sg2,@s1,@s2,'Pending');

/* ------------------------------------------------------ LT ROOMS + BOOKING */
INSERT LT_Room(room_name,capacity,status) VALUES ('LT-101',3,'Active'),('LT-102',5,'Active'),('LT-201',10,'Active'),('LT-301',4,'Inactive');
;WITH d(day) AS (SELECT * FROM (VALUES ('Mon'),('Tue'),('Wed'),('Thu'),('Fri')) x(day)),
      s(tm)  AS (SELECT * FROM (VALUES ('4:00-5:00 pm'),('5:00-6:00 pm')) x(tm))
INSERT LT_Room_Schedule(lt_room_id,day,time,start_date,end_date,status)
SELECT r.lt_room_id,d.day,s.tm,@d0,DATEADD(day,90,@d0),'Available'
FROM LT_Room r CROSS JOIN d CROSS JOIN s WHERE r.status='Active';

DECLARE @room1 INT=(SELECT lt_room_id FROM LT_Room WHERE room_name='LT-101');
DECLARE @bk DATE = DATEADD(day,5,@d0);
INSERT LT_Room_Booking(lt_room_id,tutor_id,course_id,study_group_id,day,start_time,end_time,class_date,status)
VALUES (@room1,@t1,@c1,@sg1,LEFT(DATENAME(weekday,@bk),3),'17:00','18:00',@bk,'Booked');

COMMIT TRAN;

/* ------------------------------------------------------------- SUMMARY */
SELECT 'Users' t,COUNT(*) n FROM Users UNION ALL SELECT 'Tutor',COUNT(*) FROM Tutor UNION ALL SELECT 'Student',COUNT(*) FROM Student
UNION ALL SELECT 'Course',COUNT(*) FROM Course UNION ALL SELECT 'Schedule',COUNT(*) FROM Schedule
UNION ALL SELECT 'Request',COUNT(*) FROM Request UNION ALL SELECT 'Request_Course_Plan',COUNT(*) FROM Request_Course_Plan
UNION ALL SELECT 'Course_Plan_Session',COUNT(*) FROM Course_Plan_Session UNION ALL SELECT 'Student_Course_Fee',COUNT(*) FROM Student_Course_Fee
UNION ALL SELECT 'Payment',COUNT(*) FROM Payment UNION ALL SELECT 'Feedback',COUNT(*) FROM Feedback
UNION ALL SELECT 'Study_Group',COUNT(*) FROM Study_Group UNION ALL SELECT 'LT_Room',COUNT(*) FROM LT_Room;

DROP TABLE #cls; DROP TABLE #grp;
