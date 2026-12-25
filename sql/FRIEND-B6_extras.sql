-- [FRIEND-B6] make-up room and complaint history (safe to run twice)
SET XACT_ABORT ON;
GO
IF OBJECT_ID('Makeup_Room') IS NULL
CREATE TABLE Makeup_Room (
    makeup_room_id int IDENTITY PRIMARY KEY,
    lt_room_id int NOT NULL,
    tutor_id int NOT NULL,
    course_id int NOT NULL,
    study_group_id int NULL,
    student_id int NULL,
    class_date date NOT NULL,
    start_time time NOT NULL,
    end_time time NOT NULL
);
GO
IF OBJECT_ID('Complaint_Status_History') IS NULL
CREATE TABLE Complaint_Status_History (
    history_id int IDENTITY PRIMARY KEY,
    complaint_id int NOT NULL,
    previous_status varchar(20) NULL,
    new_status varchar(20) NOT NULL,
    admin_response nvarchar(1000) NULL,
    changed_by_user_id int NOT NULL,
    created_at datetime NOT NULL
);
GO
DECLARE @name sysname, @def nvarchar(max);
SELECT @name = name, @def = definition FROM sys.check_constraints
WHERE parent_object_id = OBJECT_ID('Complaint') AND definition LIKE '%[[]status]%';
IF @def IS NULL OR @def NOT LIKE '%InReview%'
BEGIN
    BEGIN TRAN;
    IF @name IS NOT NULL EXEC('ALTER TABLE Complaint DROP CONSTRAINT ' + @name);
    ALTER TABLE Complaint WITH CHECK ADD CONSTRAINT CK_Complaint_Status
        CHECK (status IN ('Open','InReview','Resolved','Rejected'));
    COMMIT;
END
GO
