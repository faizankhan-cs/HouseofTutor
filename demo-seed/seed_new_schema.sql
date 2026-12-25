/* =====================================================================
   HouseofTutorDb - SEED DATA for the new schema (Visiting + Non-Visiting)
   Run AFTER the creation script (admin user + 11 languages already exist).
   Logins: all passwords Demo@123 except Admin (Admin@123) and Parents
   (login = father CNIC, password = last 5 digits).
   ===================================================================== */
USE HouseofTutorDb;
GO
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET LANGUAGE us_english;
GO
BEGIN TRAN;

DECLARE @d0 DATE = CAST(GETDATE() AS DATE);
DECLARE @pw VARCHAR(20) = 'Demo@123';

/* ================= USERS ================= */
-- Visiting tutors
INSERT Users(full_name,email,phone,cnic,password,role,account_status) VALUES
('Ali Raza','ali.visit@demo.com','03001110001','3520100000001',@pw,'Tutor','Active'),
('Sara Khan','sara.visit@demo.com','03001110002','3520100000002',@pw,'Tutor','Active'),
('Hamza Malik','hamza.visit@demo.com','03001110003','3520100000003',@pw,'Tutor','Active'),
('Noor Fatima','noor.visit@demo.com','03001110004','3520100000004',@pw,'Tutor','Pending');
-- Non-Visiting tutors
INSERT Users(full_name,email,phone,cnic,password,role,account_status) VALUES
('Bilal Ahmed','bilal.nv@demo.com','03002220001','3520200000001',@pw,'Tutor','Active'),
('Ayesha Siddiqui','ayesha.nv@demo.com','03002220002','3520200000002',@pw,'Tutor','Active'),
('Usman Tariq','usman.nv@demo.com','03002220003','3520200000003',@pw,'Tutor','Active'),
('Hira Javed','hira.nv@demo.com','03002220004','3520200000004',@pw,'Tutor','Pending');
-- Students
INSERT Users(full_name,email,phone,cnic,password,role,account_status) VALUES
('Ahmed Hassan','ahmed.student@demo.com','03003330001','3520300000001',@pw,'Student','Active'),
('Zainab Ali','zainab.student@demo.com','03003330002','3520300000002',@pw,'Student','Active'),
('Omar Farooq','omar.student@demo.com','03003330003','3520300000003',@pw,'Student','Active'),
('Maryam Shah','maryam.student@demo.com','03003330004','3520300000004',@pw,'Student','Active'),
('Blocked Student','blocked.student@demo.com','03003330005','3520300000005',@pw,'Student','Blocked');
-- Parents (login = father CNIC, password = last 5 digits)
INSERT Users(full_name,email,phone,cnic,password,role,account_status) VALUES
('Hassan Mahmood','hassan.parent@demo.com','03004440001','3520411111111','11111','Parent','Active'),
('Ali Murtaza','murtaza.parent@demo.com','03004440002','3520422222222','22222','Parent','Active'),
('Farooq Khan','farooq.parent@demo.com','03004440003','3520433333333','33333','Parent','Active'),
('Shah Nawaz','nawaz.parent@demo.com','03004440004','3520444444444','44444','Parent','Active');

/* ================= COURSES ================= */
INSERT Course(course_title,admin_set_min_hourly_rate,admin_set_max_hourly_rate,has_lab_component,standard_duration_weeks,standard_classes_per_week,is_programming,programming_language) VALUES
('Calculus I',500,1500,0,4,2,0,NULL),
('Object Oriented Programming',800,2000,1,4,2,1,'C++'),
('Data Structures',800,2200,1,3,2,1,'C++'),
('Physics I',600,1600,0,3,2,0,NULL),
('Database Systems',900,2400,1,4,2,1,'SQL'),
('Linear Algebra',500,1400,0,2,2,0,NULL);

DECLARE @c1 INT=(SELECT course_id FROM Course WHERE course_title='Calculus I');
DECLARE @c2 INT=(SELECT course_id FROM Course WHERE course_title='Object Oriented Programming');
DECLARE @c3 INT=(SELECT course_id FROM Course WHERE course_title='Data Structures');
DECLARE @c4 INT=(SELECT course_id FROM Course WHERE course_title='Physics I');
DECLARE @c5 INT=(SELECT course_id FROM Course WHERE course_title='Database Systems');
DECLARE @c6 INT=(SELECT course_id FROM Course WHERE course_title='Linear Algebra');

INSERT Course_Code(course_id,institute,course_code,program,description) VALUES
(@c1,'FAST NUCES','MT1003','BS Computer Science','Calculus and Analytical Geometry'),
(@c1,'COMSATS University','MTH101','BS Software Engineering','Calculus I'),
(@c2,'FAST NUCES','CS1004','BS Computer Science','Object Oriented Programming'),
(@c3,'FAST NUCES','CS2001','BS Computer Science','Data Structures'),
(@c4,'FAST NUCES','NS1001','BS Computer Science','Applied Physics'),
(@c5,'FAST NUCES','CS2005','BS Computer Science','Database Systems'),
(@c6,'FAST NUCES','MT1008','BS Computer Science','Linear Algebra');

DECLARE @lCpp INT=(SELECT language_id FROM Programming_Language WHERE language_name='C++');
DECLARE @lSql INT=(SELECT language_id FROM Programming_Language WHERE language_name='SQL');
DECLARE @lJava INT=(SELECT language_id FROM Programming_Language WHERE language_name='Java');

/* ================= TUTORS ================= */
-- Visiting: location + lat/long + radius
INSERT Tutor(user_id,qualification,experience,location,radius,status,Latitude,Longitude,teaching_mode)
SELECT user_id,'BS Computer Science',3,'Johar Town, Lahore',10,'Approved',31.4697,74.2728,'Visiting' FROM Users WHERE email='ali.visit@demo.com'
UNION ALL SELECT user_id,'MS Mathematics',5,'DHA Phase 5, Lahore',15,'Approved',31.4720,74.4000,'Visiting' FROM Users WHERE email='sara.visit@demo.com'
UNION ALL SELECT user_id,'BS Software Engineering',2,'Model Town, Lahore',8,'Approved',31.4830,74.3270,'Visiting' FROM Users WHERE email='hamza.visit@demo.com'
UNION ALL SELECT user_id,'BS Physics',1,'Gulberg, Lahore',10,'Pending',31.5204,74.3587,'Visiting' FROM Users WHERE email='noor.visit@demo.com';
-- Non-Visiting: no radius / coordinates
INSERT Tutor(user_id,qualification,experience,location,radius,status,Latitude,Longitude,teaching_mode)
SELECT user_id,'MS Computer Science',4,NULL,NULL,'Approved',NULL,NULL,'Non-Visiting' FROM Users WHERE email='bilal.nv@demo.com'
UNION ALL SELECT user_id,'BS Mathematics',3,NULL,NULL,'Approved',NULL,NULL,'Non-Visiting' FROM Users WHERE email='ayesha.nv@demo.com'
UNION ALL SELECT user_id,'BS Computer Science',2,NULL,NULL,'Approved',NULL,NULL,'Non-Visiting' FROM Users WHERE email='usman.nv@demo.com'
UNION ALL SELECT user_id,'BS Physics',1,NULL,NULL,'Pending',NULL,NULL,'Non-Visiting' FROM Users WHERE email='hira.nv@demo.com';

DECLARE @tv1 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='ali.visit@demo.com');
DECLARE @tv2 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='sara.visit@demo.com');
DECLARE @tv3 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='hamza.visit@demo.com');
DECLARE @tv4 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='noor.visit@demo.com');
DECLARE @tn1 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='bilal.nv@demo.com');
DECLARE @tn2 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='ayesha.nv@demo.com');
DECLARE @tn3 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='usman.nv@demo.com');
DECLARE @tn4 INT=(SELECT t.tutor_id FROM Tutor t JOIN Users u ON u.user_id=t.user_id WHERE u.email='hira.nv@demo.com');
DECLARE @adm INT=(SELECT user_id FROM Users WHERE role='Admin' AND email='admin@houseoftutor.com');

/* ================= TUTOR COURSES / RATES / EVIDENCE ================= */
INSERT Tutor_Course(tutor_id,course_id,grade,is_completed,institute,lab_completed,grade_verification_status,verified_by,verified_date,verification_remarks) VALUES
(@tv1,@c2,'A',1,'FAST NUCES',1,'Verified',@adm,GETDATE(),'OK'),
(@tv1,@c3,'A-',1,'FAST NUCES',1,'Verified',@adm,GETDATE(),'OK'),
(@tv2,@c1,'A+',1,'LUMS',NULL,'Verified',@adm,GETDATE(),'OK'),
(@tv2,@c6,'A',1,'LUMS',NULL,'Verified',@adm,GETDATE(),'OK'),
(@tv3,@c2,'B+',1,'COMSATS University',1,'Verified',@adm,GETDATE(),'OK'),
(@tv3,@c5,'A-',1,'COMSATS University',1,'Pending',NULL,NULL,NULL),
(@tv4,@c4,'A',1,'FAST NUCES',NULL,'Pending',NULL,NULL,NULL),
(@tn1,@c3,'A+',1,'FAST NUCES',1,'Verified',@adm,GETDATE(),'OK'),
(@tn1,@c5,'A',1,'FAST NUCES',1,'Verified',@adm,GETDATE(),'OK'),
(@tn2,@c1,'A',1,'NUST',NULL,'Verified',@adm,GETDATE(),'OK'),
(@tn2,@c6,'A-',1,'NUST',NULL,'Verified',@adm,GETDATE(),'OK'),
(@tn3,@c2,'A',1,'FAST NUCES',1,'Verified',@adm,GETDATE(),'OK'),
(@tn3,@c4,'B',1,'FAST NUCES',NULL,'Rejected',@adm,GETDATE(),'Grade proof unclear'),
(@tn4,@c4,'A',1,'LUMS',NULL,'Pending',NULL,NULL,NULL);

INSERT Tutor_Course_Rate(tutor_id,course_id,hourly_rate,admin_set_min_hourly_rate,admin_set_max_hourly_rate) VALUES
(@tv1,@c2,1200,800,2000),(@tv1,@c3,1300,800,2200),
(@tv2,@c1,900,500,1500),(@tv2,@c6,800,500,1400),
(@tv3,@c2,1000,800,2000),(@tv3,@c5,1400,900,2400),
(@tn1,@c3,1500,800,2200),(@tn1,@c5,1600,900,2400),
(@tn2,@c1,700,500,1500),(@tn2,@c6,650,500,1400),
(@tn3,@c2,1100,800,2000);

INSERT Tutor_Course_Programming_Language(tutor_id,course_id,language_id) VALUES
(@tv1,@c2,@lCpp),(@tv1,@c3,@lCpp),(@tv3,@c2,@lCpp),(@tv3,@c5,@lSql),
(@tn1,@c3,@lCpp),(@tn1,@c5,@lSql),(@tn3,@c2,@lCpp),(@tn3,@c2,@lJava);

INSERT Tutor_Course_Evidence(tutor_id,course_id,evidence_type,file_name,file_path,verification_status,verified_by,verified_date,remarks) VALUES
(@tv1,@c2,'Transcript','ali_transcript.pdf','/uploads/evidence/ali_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
(@tv2,@c1,'Certificate','sara_cert.pdf','/uploads/evidence/sara_cert.pdf','Verified',@adm,GETDATE(),'OK'),
(@tv3,@c5,'Transcript','hamza_transcript.pdf','/uploads/evidence/hamza_transcript.pdf','Pending',NULL,NULL,NULL),
(@tn1,@c3,'Transcript','bilal_transcript.pdf','/uploads/evidence/bilal_transcript.pdf','Verified',@adm,GETDATE(),'OK'),
(@tn3,@c4,'Other','usman_other.pdf','/uploads/evidence/usman_other.pdf','Rejected',@adm,GETDATE(),'Unclear');

INSERT Tutor_Previous_Teacher(tutor_id,teacher_name,institute,course_id,study_year,description) VALUES
(@tv1,'Dr. Imran Shah','FAST NUCES',@c2,2022,'OOP instructor'),
(@tv2,'Prof. Nadia Hussain','LUMS',@c1,2021,'Calculus instructor'),
(@tn1,'Dr. Kamran Butt','FAST NUCES',@c3,2021,'DSA instructor'),
(@tn2,'Dr. Saima Rauf','NUST',@c6,2022,'Linear Algebra instructor');

/* ================= TUTOR SCHEDULE ================= */
INSERT Schedule(tutor_id,day,time,start_date,end_date,Type) VALUES
(@tv1,'Monday','16:00-18:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tv1,'Wednesday','16:00-18:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tv2,'Tuesday','15:00-17:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tv2,'Thursday','15:00-17:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tv3,'Saturday','10:00-13:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tn1,'Monday','18:00-20:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tn1,'Thursday','18:00-20:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tn2,'Tuesday','17:00-19:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@tn3,'Friday','16:00-19:00',@d0,DATEADD(MONTH,3,@d0),'Available');

/* ================= STUDENTS ================= */
INSERT Student(user_id,status,location,Latitude,Longitude,Father_Cnic,fee_responsibility)
SELECT user_id,'Active','Johar Town, Lahore',31.4700,74.2750,'3520411111111','Parent' FROM Users WHERE email='ahmed.student@demo.com'
UNION ALL SELECT user_id,'Active','DHA Phase 5, Lahore',31.4730,74.4010,'3520422222222','Parent' FROM Users WHERE email='zainab.student@demo.com'
UNION ALL SELECT user_id,'Active','Model Town, Lahore',31.4840,74.3280,'3520433333333','Student' FROM Users WHERE email='omar.student@demo.com'
UNION ALL SELECT user_id,'Active','Gulberg, Lahore',31.5210,74.3590,'3520444444444','Parent' FROM Users WHERE email='maryam.student@demo.com'
UNION ALL SELECT user_id,'Blocked','Lahore',31.5,74.3,'3520400000000','Parent' FROM Users WHERE email='blocked.student@demo.com';

DECLARE @s1 INT=(SELECT s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='ahmed.student@demo.com');
DECLARE @s2 INT=(SELECT s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='zainab.student@demo.com');
DECLARE @s3 INT=(SELECT s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='omar.student@demo.com');
DECLARE @s4 INT=(SELECT s.student_id FROM Student s JOIN Users u ON u.user_id=s.user_id WHERE u.email='maryam.student@demo.com');

INSERT Student_Course(student_id,course_id,grade,preferred_language_id,selected_plan_type,selected_duration_weeks,selected_classes_per_week,selected_total_classes) VALUES
(@s1,@c2,NULL,@lCpp,'Normal',4,2,8),
(@s1,@c1,NULL,NULL,'Normal',4,2,8),
(@s2,@c1,NULL,NULL,'Accelerated',2,4,8),
(@s2,@c6,NULL,NULL,'Normal',2,2,4),
(@s3,@c3,NULL,@lCpp,'Normal',3,2,6),
(@s3,@c5,NULL,@lSql,'Normal',4,2,8),
(@s4,@c4,NULL,NULL,'Normal',3,2,6);

INSERT Student_Schedule(student_id,day,time,start_date,end_date,Type) VALUES
(@s1,'Monday','16:00-18:00',@d0,DATEADD(MONTH,2,@d0),'Available'),
(@s2,'Tuesday','15:00-17:00',@d0,DATEADD(MONTH,2,@d0),'Available'),
(@s3,'Monday','18:00-20:00',@d0,DATEADD(MONTH,2,@d0),'Available'),
(@s4,'Saturday','10:00-12:00',@d0,DATEADD(MONTH,2,@d0),'Available');

INSERT Student_Course_Content(student_id,course_id,title,file_name,file_path,description) VALUES
(@s1,@c2,'OOP Lecture 1','oop_l1.pdf','/uploads/content/oop_l1.pdf','Classes and objects'),
(@s3,@c3,'DSA Notes','dsa_notes.pdf','/uploads/content/dsa_notes.pdf','Stacks and queues'),
(@s2,@c1,'Calculus Worksheet','calc_ws.pdf','/uploads/content/calc_ws.pdf','Limits practice');

/* ================= FEES & PAYMENTS ================= */
INSERT Student_Course_Fee(student_id,tutor_id,course_id,total_fee,fee_responsibility) VALUES
(@s1,@tv1,@c2,9600,'Parent'),
(@s2,@tv2,@c1,7200,'Parent'),
(@s3,@tn1,@c3,9000,'Student'),
(@s3,@tn1,@c5,12800,'Student');

DECLARE @f1 INT=(SELECT fee_id FROM Student_Course_Fee WHERE student_id=@s1 AND tutor_id=@tv1 AND course_id=@c2);
DECLARE @f2 INT=(SELECT fee_id FROM Student_Course_Fee WHERE student_id=@s2 AND tutor_id=@tv2 AND course_id=@c1);
DECLARE @f3 INT=(SELECT fee_id FROM Student_Course_Fee WHERE student_id=@s3 AND tutor_id=@tn1 AND course_id=@c3);

INSERT Payment(fee_id,amount,payment_type,payment_date,parent_status,tutor_status,remarks) VALUES
(@f1,4800,'Partial',DATEADD(DAY,-5,GETDATE()),'Sent','Received','First half'),
(@f1,4800,'Partial',DATEADD(DAY,-1,GETDATE()),'Sent','Pending','Second half'),
(@f2,7200,'Full',DATEADD(DAY,-3,GETDATE()),'Sent','Received','Paid in full'),
(@f3,3000,'Partial',DATEADD(DAY,-2,GETDATE()),'Sent','NotReceived','Tutor did not receive');

/* ================= REQUEST GROUPS + REQUESTS ================= */
DECLARE @g1 INT,@g2 INT,@g3 INT,@g4 INT,@g5 INT;
DECLARE @r1 INT,@r2 INT,@r3 INT,@r4 INT,@r5 INT,@r6 INT;
DECLARE @dt1 DATE=DATEADD(DAY,2,@d0), @dt2 DATE=DATEADD(DAY,3,@d0), @dt3 DATE=DATEADD(DAY,4,@d0);

-- G1: Visiting, Accepted (s1 -> tv1, OOP)
INSERT Request_Group(student_id,course_id,status) VALUES(@s1,@c2,'Accepted'); SET @g1=SCOPE_IDENTITY();
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline)
VALUES(@s1,@tv1,@c2,'Accepted','16:00-17:00',@dt1,DATENAME(WEEKDAY,@dt1),'Normal','SpecificTime',4,'Weeks',@g1,1,DATEADD(DAY,1,GETDATE()));
SET @r1=SCOPE_IDENTITY(); UPDATE Request_Group SET current_request_id=@r1 WHERE request_group_id=@g1;

-- G2: Visiting, Searching/Pending (s2 -> tv2, Calculus)
INSERT Request_Group(student_id,course_id,status) VALUES(@s2,@c1,'Searching'); SET @g2=SCOPE_IDENTITY();
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline)
VALUES(@s2,@tv2,@c1,'Pending','15:00-16:00',@dt2,DATENAME(WEEKDAY,@dt2),'Normal','SpecificTime',2,'Weeks',@g2,1,DATEADD(DAY,1,GETDATE()));
SET @r2=SCOPE_IDENTITY(); UPDATE Request_Group SET current_request_id=@r2 WHERE request_group_id=@g2;

-- G3: Non-Visiting, Accepted (s3 -> tn1, Data Structures)
INSERT Request_Group(student_id,course_id,status) VALUES(@s3,@c3,'Accepted'); SET @g3=SCOPE_IDENTITY();
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline)
VALUES(@s3,@tn1,@c3,'Accepted','18:00-19:00',@dt1,DATENAME(WEEKDAY,@dt1),'Normal','SpecificTime',3,'Weeks',@g3,1,DATEADD(DAY,1,GETDATE()));
SET @r3=SCOPE_IDENTITY(); UPDATE Request_Group SET current_request_id=@r3 WHERE request_group_id=@g3;

-- G4: Non-Visiting, Rejected (s3 -> tn1, Database Systems)
INSERT Request_Group(student_id,course_id,status) VALUES(@s3,@c5,'Rejected'); SET @g4=SCOPE_IDENTITY();
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,learning_mode,learning_duration,learning_duration_unit,request_group_id,tutor_sequence,response_deadline)
VALUES(@s3,@tn1,@c5,'Rejected','18:00-19:00',@dt3,DATENAME(WEEKDAY,@dt3),'Normal','SpecificTime',4,'Weeks',@g4,1,DATEADD(DAY,-1,GETDATE()));
SET @r4=SCOPE_IDENTITY(); UPDATE Request_Group SET current_request_id=@r4 WHERE request_group_id=@g4;

-- G5: Expired (s1 -> tv2, Calculus)
INSERT Request_Group(student_id,course_id,status) VALUES(@s1,@c1,'Expired'); SET @g5=SCOPE_IDENTITY();
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,learning_mode,request_group_id,tutor_sequence,response_deadline)
VALUES(@s1,@tv2,@c1,'Expired','15:00-16:00',DATEADD(DAY,-5,@d0),DATENAME(WEEKDAY,DATEADD(DAY,-5,@d0)),'Normal','FullTime',@g5,1,DATEADD(DAY,-6,GETDATE()));
SET @r5=SCOPE_IDENTITY(); UPDATE Request_Group SET current_request_id=@r5 WHERE request_group_id=@g5;

-- Reschedule request of R1
INSERT Request(student_id,tutor_id,course_id,Status,Time,class_date,day,request_type,parent_request_id,learning_mode,original_class_date)
VALUES(@s1,@tv1,@c2,'Pending','17:00-18:00',DATEADD(DAY,9,@d0),DATENAME(WEEKDAY,DATEADD(DAY,9,@d0)),'Reschedule',@r1,'SpecificTime',@dt1);
SET @r6=SCOPE_IDENTITY();

INSERT Request_Slot(request_id,day,start_time,end_time) VALUES
(@r1,'Monday','16:00','17:00'),(@r1,'Wednesday','16:00','17:00'),
(@r2,'Tuesday','15:00','16:00'),(@r2,'Thursday','15:00','16:00'),
(@r3,'Monday','18:00','19:00'),(@r3,'Thursday','18:00','19:00');

/* ================= COURSE PLANS + SESSIONS ================= */
INSERT Request_Course_Plan(request_group_id,original_duration_weeks,original_classes_per_week,requested_duration_weeks,requested_classes_per_week,total_classes,plan_type,start_date,target_end_date,status,tutor_remarks,approved_date,approved_by_tutor_id,class_duration_minutes) VALUES
(@g1,4,2,4,2,8,'Normal',@dt1,DATEADD(WEEK,4,@dt1),'Active','Approved',GETDATE(),@tv1,60),
(@g2,4,2,2,4,8,'Accelerated',@dt2,DATEADD(WEEK,2,@dt2),'Pending',NULL,NULL,NULL,60),
(@g3,3,2,3,2,6,'Normal',@dt1,DATEADD(WEEK,3,@dt1),'Active','Approved',GETDATE(),@tn1,60);

DECLARE @p1 INT=(SELECT plan_id FROM Request_Course_Plan WHERE request_group_id=@g1);
DECLARE @p3 INT=(SELECT plan_id FROM Request_Course_Plan WHERE request_group_id=@g3);
INSERT Course_Plan_Session(plan_id,class_number,week_number,class_date,start_time,end_time,status) VALUES
(@p1,1,1,@dt1,'16:00','17:00','Scheduled'),
(@p1,2,1,DATEADD(DAY,2,@dt1),'16:00','17:00','Scheduled'),
(@p1,3,2,DATEADD(DAY,7,@dt1),'16:00','17:00','Scheduled'),
(@p1,4,2,DATEADD(DAY,9,@dt1),'16:00','17:00','Scheduled'),
(@p3,1,1,@dt1,'18:00','19:00','Scheduled'),
(@p3,2,1,DATEADD(DAY,3,@dt1),'18:00','19:00','Scheduled'),
(@p3,3,2,DATEADD(DAY,7,@dt1),'18:00','19:00','Scheduled');

/* ================= FEEDBACK ================= */
INSERT Feedback(student_id,tutor_id,course_id,rating,comment,feedback_by) VALUES
(@s1,@tv1,@c2,5,'Explains very clearly','Student'),
(@s2,@tv2,@c1,4,'Good teacher, a bit fast','Student'),
(@s3,@tn1,@c3,5,'Excellent online sessions','Student'),
(@s3,@tn1,@c3,4,'Student is attentive','Tutor'),
(@s1,@tv1,@c2,5,'Always on time','Tutor');

/* ================= FRIENDS ================= */
INSERT Student_Friend(student_id,friend_student_id,status,accepted_date) VALUES
(@s1,@s2,'Accepted',GETDATE()),
(@s3,@s1,'Pending',NULL),
(@s4,@s2,'Accepted',GETDATE()),
(@s4,@s3,'Rejected',NULL);

/* ================= STUDY GROUP ================= */
INSERT Study_Group(group_name,created_by_student_id,course_id,tutor_id,max_students,status)
VALUES('DSA Warriors',@s3,@c3,@tn1,10,'Active');
DECLARE @sg INT=SCOPE_IDENTITY();
INSERT Study_Group_Member(study_group_id,student_id,status) VALUES(@sg,@s3,'Active'),(@sg,@s1,'Active');
INSERT Study_Group_Invitation(study_group_id,invited_student_id,invited_by_student_id,status) VALUES
(@sg,@s2,@s3,'Pending'),(@sg,@s4,@s3,'Rejected');

/* ================= LT ROOMS (Non-Visiting) ================= */
INSERT LT_Room(room_name,capacity,status) VALUES('LT-1',3,'Active'),('LT-2',3,'Active'),('LT-3',3,'Inactive');
DECLARE @lt1 INT=(SELECT lt_room_id FROM LT_Room WHERE room_name='LT-1');
DECLARE @lt2 INT=(SELECT lt_room_id FROM LT_Room WHERE room_name='LT-2');
INSERT LT_Room_Schedule(lt_room_id,day,time,start_date,end_date,status) VALUES
(@lt1,'Monday','18:00-20:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@lt1,'Thursday','18:00-20:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@lt2,'Tuesday','17:00-19:00',@d0,DATEADD(MONTH,3,@d0),'Available'),
(@lt2,'Friday','16:00-19:00',@d0,DATEADD(MONTH,3,@d0),'Unavailable');
INSERT LT_Room_Booking(lt_room_id,tutor_id,course_id,study_group_id,day,start_time,end_time,class_date,status) VALUES
(@lt1,@tn1,@c3,@sg,DATENAME(WEEKDAY,@dt1),'18:00','19:00',@dt1,'Booked'),
(@lt1,@tn1,@c3,NULL,DATENAME(WEEKDAY,DATEADD(DAY,-7,@dt1)),'18:00','19:00',DATEADD(DAY,-7,@dt1),'Completed'),
(@lt2,@tn2,@c1,NULL,'Tuesday','17:00','18:00',DATEADD(DAY,5,@d0),'Cancelled');

/* ================= ACCOUNT RESTORE REQUEST ================= */
INSERT Account_Restore_Request(user_id,request_message,request_status)
SELECT user_id,'Please unblock my account, it was a mistake.','Pending' FROM Users WHERE email='blocked.student@demo.com';

COMMIT;
GO
