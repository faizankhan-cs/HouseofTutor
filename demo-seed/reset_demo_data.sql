/* =====================================================================
   House of Tutor - RESET (wipes ALL rows from ALL app tables, then
   reseeds identity counters to 0). Data only - no schema changes.
   Only use on the local demo database.

   Run:  sqlcmd -S "FaizanThinkBook\SQLEXPRESS03" -d HouseofTutor -E -C -i reset_demo_data.sql
   ===================================================================== */
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRAN;

DELETE FROM Payment;
DELETE FROM Student_Course_Fee;
DELETE FROM Feedback;
DELETE FROM LT_Room_Booking;
DELETE FROM LT_Room_Schedule;
DELETE FROM LT_Room;
DELETE FROM Study_Group_Invitation;
DELETE FROM Study_Group_Member;
UPDATE Request SET study_group_id=NULL;
DELETE FROM Study_Group;
DELETE FROM Student_Friend;
DELETE FROM Course_Plan_Session;
DELETE FROM Request;
DELETE FROM Request_Course_Plan;
DELETE FROM Request_Group;
DELETE FROM Student_Course_Content;
DELETE FROM Student_Course;
DELETE FROM Student_Schedule;
DELETE FROM Tutor_Course_Programming_Language;
DELETE FROM Tutor_Course_Evidence;
DELETE FROM Tutor_Previous_Teacher;
DELETE FROM Tutor_Course_Rate;
DELETE FROM Tutor_Course;
DELETE FROM Schedule;
DELETE FROM Course_Code;
DELETE FROM Programming_Language;
DELETE FROM Course;
DELETE FROM Student;
DELETE FROM Tutor;
DELETE FROM Users;

COMMIT TRAN;

DBCC CHECKIDENT ('Users',RESEED,0)                 WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Tutor',RESEED,0)                 WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Student',RESEED,0)               WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Course',RESEED,0)                WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Request',RESEED,0)               WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Request_Group',RESEED,0)         WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Request_Course_Plan',RESEED,0)   WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Course_Plan_Session',RESEED,0)   WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Schedule',RESEED,0)              WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Student_Schedule',RESEED,0)      WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Student_Course_Fee',RESEED,0)    WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Payment',RESEED,0)               WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Feedback',RESEED,0)              WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Study_Group',RESEED,0)           WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Study_Group_Member',RESEED,0)    WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Study_Group_Invitation',RESEED,0) WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Student_Friend',RESEED,0)        WITH NO_INFOMSGS;
DBCC CHECKIDENT ('LT_Room',RESEED,0)               WITH NO_INFOMSGS;
DBCC CHECKIDENT ('LT_Room_Schedule',RESEED,0)      WITH NO_INFOMSGS;
DBCC CHECKIDENT ('LT_Room_Booking',RESEED,0)       WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Course_Code',RESEED,0)           WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Programming_Language',RESEED,0)  WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Student_Course_Content',RESEED,0) WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Tutor_Course_Rate',RESEED,0)     WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Tutor_Course_Evidence',RESEED,0) WITH NO_INFOMSGS;
DBCC CHECKIDENT ('Tutor_Previous_Teacher',RESEED,0) WITH NO_INFOMSGS;
PRINT 'All tables cleared.';
