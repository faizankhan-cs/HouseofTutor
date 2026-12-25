-- [FRIEND-B4] leave course and class cancellation (safe to run twice)
SET QUOTED_IDENTIFIER ON;
SET XACT_ABORT ON;
GO
IF OBJECT_ID('Course_Leave_Settlement') IS NULL
CREATE TABLE Course_Leave_Settlement (
    settlement_id int IDENTITY PRIMARY KEY,
    request_group_id int NOT NULL,
    fee_id int NOT NULL,
    student_id int NOT NULL,
    tutor_id int NOT NULL,
    course_id int NOT NULL,
    initiated_by_user_id int NOT NULL,
    initiated_by_role varchar(10) NOT NULL,
    completed_class_count int NOT NULL,
    completed_hours decimal(10,2) NOT NULL,
    hourly_rate decimal(10,2) NOT NULL,
    payable_amount decimal(10,2) NOT NULL,
    created_date datetime NOT NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_CourseLeave_RequestGroup')
CREATE UNIQUE INDEX UX_CourseLeave_RequestGroup ON Course_Leave_Settlement(request_group_id);
GO
IF OBJECT_ID('Class_Cancellation_Request') IS NULL
CREATE TABLE Class_Cancellation_Request (
    cancellation_id int IDENTITY PRIMARY KEY,
    request_id int NOT NULL,
    initiated_by_role varchar(10) NOT NULL DEFAULT 'Student',
    reason nvarchar(1000) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'Pending',
    cancellation_fee decimal(10,2) NOT NULL DEFAULT 0,
    is_late bit NOT NULL DEFAULT 0,
    requested_at datetime2(0) NOT NULL,
    decided_at datetime2(0) NULL,
    tutor_response nvarchar(1000) NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'UX_Cancellation_OnePending')
CREATE UNIQUE INDEX UX_Cancellation_OnePending ON Class_Cancellation_Request(request_id) WHERE status = 'Pending';
GO
-- a course plan can now also be 'Left'
DECLARE @name sysname, @def nvarchar(max);
SELECT @name = name, @def = definition FROM sys.check_constraints
WHERE parent_object_id = OBJECT_ID('Request_Course_Plan') AND definition LIKE '%[[]status]%';
IF @def IS NULL OR @def NOT LIKE '%''Left''%'
BEGIN
    BEGIN TRAN;
    IF @name IS NOT NULL EXEC('ALTER TABLE Request_Course_Plan DROP CONSTRAINT ' + @name);
    ALTER TABLE Request_Course_Plan WITH CHECK ADD CONSTRAINT CK_Plan_Status
        CHECK (status IN ('Pending','Approved','Rejected','Active','Completed','Left'));
    COMMIT;
END
GO
