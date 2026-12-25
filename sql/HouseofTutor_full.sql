/*  HOUSE OF TUTOR - complete database script   (generated 2026-12-25, 57 tables)

    PART 1  Create database and all tables      (safe to run: skips what already exists, changes no data)
    PART 2  Relationships (foreign keys)
    PART 3  Indexes
    PART 4  Views / procedures / triggers
    PART 5  SELECT, INSERT, UPDATE, DELETE for every table   (inside comments - select the lines you want, then run)
    PART 6  Useful report queries                             (inside comments)
    PART 7  Maintenance: backup, restore, table info           (inside comments)

    Running the whole file (F5) only runs PARTS 1-4. It contains no data.
    Values such as 1 or N'text' in PART 5 are placeholders: change them before running.
*/
IF DB_ID(N'HouseofTutor') IS NULL CREATE DATABASE [HouseofTutor];
GO
USE [HouseofTutor];
GO
SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON;
GO

-- ==========================================================================
-- PART 1 - TABLES
-- ==========================================================================

IF OBJECT_ID(N'dbo.Academic_Setting', N'U') IS NULL
CREATE TABLE dbo.[Academic_Setting] (
    [setting_id] TINYINT NOT NULL,
    [weak_threshold] DECIMAL(5,2) NOT NULL,
    [strong_threshold] DECIMAL(5,2) NOT NULL,
    [trend_margin] DECIMAL(5,2) NOT NULL,
    [deadline_reminder_hours] INT NOT NULL,
    [retake_policy] VARCHAR(10) NOT NULL,
    [updated_by_user_id] INT NULL,
    [updated_at] DATETIME2(0) NULL,
    CONSTRAINT [PK__Academic__256E1E323A3FC16D] PRIMARY KEY CLUSTERED ([setting_id])
);
GO

IF OBJECT_ID(N'dbo.Account_Restore_Request', N'U') IS NULL
CREATE TABLE dbo.[Account_Restore_Request] (
    [restore_request_id] INT IDENTITY(1,1) NOT NULL,
    [user_id] INT NOT NULL,
    [request_message] NVARCHAR(1000) NULL,
    [request_status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    [requested_at] DATETIME2(0) NOT NULL,
    [reviewed_by_user_id] INT NULL,
    [reviewed_at] DATETIME2(0) NULL,
    [admin_remarks] NVARCHAR(1000) NULL,
    CONSTRAINT [PK__Account___889F92DBB4AB5CA8] PRIMARY KEY CLUSTERED ([restore_request_id])
);
GO

IF OBJECT_ID(N'dbo.Announcement', N'U') IS NULL
CREATE TABLE dbo.[Announcement] (
    [announcement_id] INT IDENTITY(1,1) NOT NULL,
    [title] VARCHAR(100) NOT NULL,
    [message] VARCHAR(1000) NOT NULL,
    [audience] VARCHAR(10) NOT NULL,
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Announce__C640A82D7A5F2941] PRIMARY KEY CLUSTERED ([announcement_id]),
    CHECK ([audience]='Parent' OR [audience]='Tutor' OR [audience]='Student' OR [audience]='All')
);
GO

IF OBJECT_ID(N'dbo.Assessment', N'U') IS NULL
CREATE TABLE dbo.[Assessment] (
    [assessment_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [study_group_id] INT NULL,
    [assessment_type] VARCHAR(20) NOT NULL,
    [title] NVARCHAR(150) NOT NULL,
    [description] NVARCHAR(1000) NULL,
    [instructions] NVARCHAR(2000) NULL,
    [total_marks] DECIMAL(7,2) NOT NULL,
    [passing_marks] DECIMAL(7,2) NOT NULL,
    [assessment_date] DATE NOT NULL,
    [submission_deadline] DATETIME2(0) NULL,
    [status] VARCHAR(10) NOT NULL,
    [retake_of_assessment_id] INT NULL,
    [created_at] DATETIME2(0) NOT NULL,
    [updated_at] DATETIME2(0) NULL,
    [published_at] DATETIME2(0) NULL,
    [closed_at] DATETIME2(0) NULL,
    [question_file_stored] NVARCHAR(100) NULL,
    [question_file_name] NVARCHAR(200) NULL,
    CONSTRAINT [PK__Assessme__00B98C268F279E3F] PRIMARY KEY CLUSTERED ([assessment_id]),
    CHECK ([status]='Closed' OR [status]='Published' OR [status]='Draft'),
    CHECK ([total_marks]>(0))
);
GO

IF OBJECT_ID(N'dbo.Assessment_Mark_Correction', N'U') IS NULL
CREATE TABLE dbo.[Assessment_Mark_Correction] (
    [correction_id] INT IDENTITY(1,1) NOT NULL,
    [assessment_student_id] INT NOT NULL,
    [old_marks] DECIMAL(7,2) NULL,
    [old_is_absent] BIT NOT NULL,
    [new_marks] DECIMAL(7,2) NULL,
    [new_is_absent] BIT NOT NULL,
    [reason] NVARCHAR(500) NOT NULL,
    [corrected_by_tutor_id] INT NOT NULL,
    [corrected_at] DATETIME2(0) NOT NULL,
    CONSTRAINT [PK__Assessme__73D65F24FDF3C81C] PRIMARY KEY CLUSTERED ([correction_id])
);
GO

IF OBJECT_ID(N'dbo.Assessment_Student', N'U') IS NULL
CREATE TABLE dbo.[Assessment_Student] (
    [assessment_student_id] INT IDENTITY(1,1) NOT NULL,
    [assessment_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [obtained_marks] DECIMAL(7,2) NULL,
    [is_absent] BIT NOT NULL DEFAULT ((0)),
    [feedback] NVARCHAR(2000) NULL,
    [submitted_at] DATETIME2(0) NULL,
    [is_late] BIT NOT NULL DEFAULT ((0)),
    [resubmission_until] DATETIME2(0) NULL,
    [reviewed_at] DATETIME2(0) NULL,
    [marked_at] DATETIME2(0) NULL,
    [result_published_at] DATETIME2(0) NULL,
    [row_version] TIMESTAMP NOT NULL,
    CONSTRAINT [PK__Assessme__CD7844FA937F06D5] PRIMARY KEY CLUSTERED ([assessment_student_id]),
    CONSTRAINT [UQ__Assessme__B21ABC4EE3F5AC46] UNIQUE NONCLUSTERED ([assessment_id], [student_id])
);
GO

IF OBJECT_ID(N'dbo.Assessment_Submission_File', N'U') IS NULL
CREATE TABLE dbo.[Assessment_Submission_File] (
    [file_id] INT IDENTITY(1,1) NOT NULL,
    [assessment_student_id] INT NOT NULL,
    [original_name] NVARCHAR(255) NOT NULL,
    [stored_name] VARCHAR(100) NOT NULL,
    [content_type] VARCHAR(100) NOT NULL,
    [size_bytes] BIGINT NOT NULL,
    [uploaded_at] DATETIME2(0) NOT NULL,
    [is_current] BIT NOT NULL,
    CONSTRAINT [PK__Assessme__07D884C6582F3BB6] PRIMARY KEY CLUSTERED ([file_id])
);
GO

IF OBJECT_ID(N'dbo.Assessment_Topic', N'U') IS NULL
CREATE TABLE dbo.[Assessment_Topic] (
    [assessment_id] INT NOT NULL,
    [topic_id] INT NOT NULL,
    CONSTRAINT [PK__Assessme__8DE42618BA8DD90C] PRIMARY KEY CLUSTERED ([assessment_id], [topic_id])
);
GO

IF OBJECT_ID(N'dbo.Assignment', N'U') IS NULL
CREATE TABLE dbo.[Assignment] (
    [assignment_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [title] VARCHAR(100) NOT NULL,
    [instructions] VARCHAR(500) NULL,
    [due_date] DATE NOT NULL,
    [total] DECIMAL(6,2) NOT NULL,
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    [file_path] VARCHAR(100) NULL,
    [file_name] NVARCHAR(200) NULL,
    [submitted_date] DATETIME NULL,
    [obtained] DECIMAL(6,2) NULL,
    [remarks] VARCHAR(300) NULL,
    [checked_date] DATETIME NULL,
    [question_path] VARCHAR(100) NULL,
    [question_name] NVARCHAR(200) NULL,
    CONSTRAINT [PK__Assignme__DA8918147B27BF98] PRIMARY KEY CLUSTERED ([assignment_id]),
    CONSTRAINT [CK_Assignment_Marks] CHECK ([total]>(0) AND ([obtained] IS NULL OR [obtained]>=(0) AND [obtained]<=[total]))
);
GO

IF OBJECT_ID(N'dbo.Chat_Message', N'U') IS NULL
CREATE TABLE dbo.[Chat_Message] (
    [message_id] BIGINT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [sender_user_id] INT NOT NULL,
    [receiver_user_id] INT NOT NULL,
    [related_request_id] INT NULL,
    [message_text] NVARCHAR(2000) NOT NULL,
    [sent_at] DATETIME2(3) NOT NULL,
    [is_read] BIT NOT NULL DEFAULT ((0)),
    [read_at] DATETIME2(3) NULL,
    CONSTRAINT [PK__Chat_Mes__0BBF6EE605A0DE5F] PRIMARY KEY CLUSTERED ([message_id])
);
GO

IF OBJECT_ID(N'dbo.Class_Cancellation_Request', N'U') IS NULL
CREATE TABLE dbo.[Class_Cancellation_Request] (
    [cancellation_id] INT IDENTITY(1,1) NOT NULL,
    [request_id] INT NOT NULL,
    [initiated_by_role] VARCHAR(10) NOT NULL DEFAULT ('Student'),
    [reason] NVARCHAR(1000) NOT NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    [cancellation_fee] DECIMAL(10,2) NOT NULL DEFAULT ((0)),
    [is_late] BIT NOT NULL DEFAULT ((0)),
    [requested_at] DATETIME2(0) NOT NULL,
    [decided_at] DATETIME2(0) NULL,
    [tutor_response] NVARCHAR(1000) NULL,
    CONSTRAINT [PK__Class_Ca__4ED4366DE26B8770] PRIMARY KEY CLUSTERED ([cancellation_id])
);
GO

IF OBJECT_ID(N'dbo.Class_Reminder', N'U') IS NULL
CREATE TABLE dbo.[Class_Reminder] (
    [reminder_id] INT IDENTITY(1,1) NOT NULL,
    [request_id] INT NOT NULL,
    [recipient_role] VARCHAR(20) NOT NULL,
    [sent_count] INT NOT NULL CONSTRAINT [DF_Class_Reminder_Sent] DEFAULT ((0)),
    [last_sent_at] DATETIME NULL,
    [is_accepted] BIT NOT NULL CONSTRAINT [DF_Class_Reminder_Accepted] DEFAULT ((0)),
    [accepted_at] DATETIME NULL,
    [created_date] DATETIME NOT NULL CONSTRAINT [DF_Class_Reminder_Created] DEFAULT (getdate()),
    CONSTRAINT [PK_Class_Reminder] PRIMARY KEY CLUSTERED ([reminder_id]),
    CONSTRAINT [UQ_Class_Reminder] UNIQUE NONCLUSTERED ([request_id], [recipient_role])
);
GO

IF OBJECT_ID(N'dbo.Complaint', N'U') IS NULL
CREATE TABLE dbo.[Complaint] (
    [complaint_id] INT IDENTITY(1,1) NOT NULL,
    [user_id] INT NOT NULL,
    [subject] VARCHAR(100) NOT NULL,
    [message] VARCHAR(1000) NOT NULL,
    [status] VARCHAR(10) NOT NULL DEFAULT ('Open'),
    [reply] VARCHAR(1000) NULL,
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    [resolved_date] DATETIME NULL,
    [accused_user_id] INT NULL,
    [related_request_id] INT NULL,
    [reason] VARCHAR(60) NULL,
    [other_reason] VARCHAR(200) NULL,
    CONSTRAINT [PK__Complain__A771F61C5429EEC7] PRIMARY KEY CLUSTERED ([complaint_id]),
    CONSTRAINT [CK_Complaint_Status] CHECK ([status]='Rejected' OR [status]='Resolved' OR [status]='InReview' OR [status]='Open')
);
GO

IF OBJECT_ID(N'dbo.Complaint_Status_History', N'U') IS NULL
CREATE TABLE dbo.[Complaint_Status_History] (
    [history_id] INT IDENTITY(1,1) NOT NULL,
    [complaint_id] INT NOT NULL,
    [previous_status] VARCHAR(20) NULL,
    [new_status] VARCHAR(20) NOT NULL,
    [admin_response] NVARCHAR(1000) NULL,
    [changed_by_user_id] INT NOT NULL,
    [created_at] DATETIME NOT NULL,
    CONSTRAINT [PK__Complain__096AA2E9E30797DA] PRIMARY KEY CLUSTERED ([history_id])
);
GO

IF OBJECT_ID(N'dbo.Course', N'U') IS NULL
CREATE TABLE dbo.[Course] (
    [course_id] INT IDENTITY(1,1) NOT NULL,
    [course_title] VARCHAR(100) NOT NULL,
    [admin_set_min_hourly_rate] DECIMAL(10,2) NULL,
    [admin_set_max_hourly_rate] DECIMAL(10,2) NULL,
    [has_lab_component] BIT NOT NULL CONSTRAINT [DF_Course_HasLab] DEFAULT ((0)),
    [standard_duration_weeks] INT NOT NULL,
    [standard_classes_per_week] INT NOT NULL,
    [total_standard_classes] AS ([standard_duration_weeks]*[standard_classes_per_week]),
    [is_programming] BIT NOT NULL CONSTRAINT [DF_Course_IsProgramming] DEFAULT ((0)),
    [visiting_min_hourly_rate] DECIMAL(10,2) NULL,
    [visiting_max_hourly_rate] DECIMAL(10,2) NULL,
    [non_visiting_min_hourly_rate] DECIMAL(10,2) NULL,
    [non_visiting_max_hourly_rate] DECIMAL(10,2) NULL,
    CONSTRAINT [PK__Course__8F1EF7AEE3C6038D] PRIMARY KEY CLUSTERED ([course_id]),
    CONSTRAINT [CK_Course_ClassesPerWeek] CHECK ([standard_classes_per_week]>(0)),
    CONSTRAINT [CK_Course_Duration] CHECK ([standard_duration_weeks]>(0)),
    CONSTRAINT [CK_Course_HourlyRate] CHECK ([admin_set_min_hourly_rate] IS NULL OR [admin_set_max_hourly_rate] IS NULL OR [admin_set_min_hourly_rate]<=[admin_set_max_hourly_rate])
);
GO

IF OBJECT_ID(N'dbo.Course_Code', N'U') IS NULL
CREATE TABLE dbo.[Course_Code] (
    [course_code_id] INT IDENTITY(1,1) NOT NULL,
    [course_id] INT NOT NULL,
    [institute] VARCHAR(150) NOT NULL,
    [course_code] VARCHAR(50) NOT NULL,
    [program] VARCHAR(100) NULL,
    [description] VARCHAR(500) NULL,
    CONSTRAINT [PK__Course_C__ED853DACEC5E4E9C] PRIMARY KEY CLUSTERED ([course_code_id]),
    CONSTRAINT [UQ_Course_Code] UNIQUE NONCLUSTERED ([institute], [course_code], [program])
);
GO

IF OBJECT_ID(N'dbo.Course_Leave_Settlement', N'U') IS NULL
CREATE TABLE dbo.[Course_Leave_Settlement] (
    [settlement_id] INT IDENTITY(1,1) NOT NULL,
    [request_group_id] INT NOT NULL,
    [fee_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [initiated_by_user_id] INT NOT NULL,
    [initiated_by_role] VARCHAR(10) NOT NULL,
    [completed_class_count] INT NOT NULL,
    [completed_hours] DECIMAL(10,2) NOT NULL,
    [hourly_rate] DECIMAL(10,2) NOT NULL,
    [payable_amount] DECIMAL(10,2) NOT NULL,
    [created_date] DATETIME NOT NULL,
    CONSTRAINT [PK__Course_L__9BB6D708F490D0EB] PRIMARY KEY CLUSTERED ([settlement_id])
);
GO

IF OBJECT_ID(N'dbo.Course_Plan_Session', N'U') IS NULL
CREATE TABLE dbo.[Course_Plan_Session] (
    [session_id] INT IDENTITY(1,1) NOT NULL,
    [plan_id] INT NOT NULL,
    [class_number] INT NOT NULL,
    [week_number] INT NOT NULL,
    [class_date] DATE NOT NULL,
    [start_time] TIME(7) NOT NULL,
    [end_time] TIME(7) NOT NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Scheduled'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Course_P__69B13FDC9706D2F5] PRIMARY KEY CLUSTERED ([session_id]),
    CONSTRAINT [UQ__Course_P__35AC26BE30FD53EA] UNIQUE NONCLUSTERED ([plan_id], [class_number]),
    CHECK ([status]='Missed' OR [status]='Cancelled' OR [status]='Completed' OR [status]='Scheduled'),
    CHECK ([start_time]<[end_time])
);
GO

IF OBJECT_ID(N'dbo.Course_Topic', N'U') IS NULL
CREATE TABLE dbo.[Course_Topic] (
    [topic_id] INT IDENTITY(1,1) NOT NULL,
    [course_id] INT NOT NULL,
    [title] VARCHAR(150) NOT NULL,
    [sort_order] INT NOT NULL DEFAULT ((0)),
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    [is_active] BIT NOT NULL CONSTRAINT [DF_Course_Topic_active] DEFAULT ((1)),
    CONSTRAINT [PK__Course_T__D5DAA3E998C0AD46] PRIMARY KEY CLUSTERED ([topic_id]),
    CONSTRAINT [UQ_Course_Topic] UNIQUE NONCLUSTERED ([course_id], [title])
);
GO

IF OBJECT_ID(N'dbo.Feedback', N'U') IS NULL
CREATE TABLE dbo.[Feedback] (
    [feedback_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NULL,
    [tutor_id] INT NULL,
    [course_id] INT NULL,
    [rating] INT NULL,
    [comment] VARCHAR(255) NULL,
    [feedback_date] DATETIME NULL DEFAULT (getdate()),
    [feedback_by] NVARCHAR(20) NULL,
    CONSTRAINT [PK__Feedback__7A6B2B8C355779A2] PRIMARY KEY CLUSTERED ([feedback_id]),
    CHECK ([rating]>=(1) AND [rating]<=(5))
);
GO

IF OBJECT_ID(N'dbo.LT_Room', N'U') IS NULL
CREATE TABLE dbo.[LT_Room] (
    [lt_room_id] INT IDENTITY(1,1) NOT NULL,
    [room_name] VARCHAR(50) NOT NULL,
    [capacity] INT NOT NULL DEFAULT ((3)),
    [status] VARCHAR(20) NOT NULL DEFAULT ('Active'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__LT_Room__C7493DA10452E4CF] PRIMARY KEY CLUSTERED ([lt_room_id]),
    CONSTRAINT [UQ__LT_Room__1B7D99CD3F60C322] UNIQUE NONCLUSTERED ([room_name]),
    CHECK ([status]='Inactive' OR [status]='Active')
);
GO

IF OBJECT_ID(N'dbo.LT_Room_Booking', N'U') IS NULL
CREATE TABLE dbo.[LT_Room_Booking] (
    [lt_booking_id] INT IDENTITY(1,1) NOT NULL,
    [lt_room_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [study_group_id] INT NULL,
    [day] VARCHAR(20) NOT NULL,
    [start_time] TIME(7) NOT NULL,
    [end_time] TIME(7) NOT NULL,
    [class_date] DATE NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Booked'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__LT_Room___4ECCAA7F91B70A42] PRIMARY KEY CLUSTERED ([lt_booking_id]),
    CHECK ([status]='Completed' OR [status]='Cancelled' OR [status]='Booked'),
    CHECK ([start_time]<[end_time])
);
GO

IF OBJECT_ID(N'dbo.LT_Room_Schedule', N'U') IS NULL
CREATE TABLE dbo.[LT_Room_Schedule] (
    [lt_schedule_id] INT IDENTITY(1,1) NOT NULL,
    [lt_room_id] INT NOT NULL,
    [day] VARCHAR(20) NOT NULL,
    [time] VARCHAR(100) NOT NULL,
    [start_date] DATE NULL,
    [end_date] DATE NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Available'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__LT_Room___6866EEFA81CCCCDA] PRIMARY KEY CLUSTERED ([lt_schedule_id]),
    CHECK ([status]='Unavailable' OR [status]='Available')
);
GO

IF OBJECT_ID(N'dbo.Makeup_Room', N'U') IS NULL
CREATE TABLE dbo.[Makeup_Room] (
    [makeup_room_id] INT IDENTITY(1,1) NOT NULL,
    [lt_room_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [study_group_id] INT NULL,
    [student_id] INT NULL,
    [class_date] DATE NOT NULL,
    [start_time] TIME(7) NOT NULL,
    [end_time] TIME(7) NOT NULL,
    CONSTRAINT [PK__Makeup_R__3C9FC5D1990C2654] PRIMARY KEY CLUSTERED ([makeup_room_id])
);
GO

IF OBJECT_ID(N'dbo.Notification', N'U') IS NULL
CREATE TABLE dbo.[Notification] (
    [notification_id] BIGINT IDENTITY(1,1) NOT NULL,
    [user_id] INT NOT NULL,
    [notification_type] VARCHAR(40) NOT NULL,
    [title] NVARCHAR(160) NOT NULL,
    [message] NVARCHAR(1000) NOT NULL,
    [related_request_id] INT NULL,
    [is_read] BIT NOT NULL CONSTRAINT [DF_Notification_Read] DEFAULT ((0)),
    [created_at] DATETIME2(0) NOT NULL CONSTRAINT [DF_Notification_Created] DEFAULT (sysdatetime()),
    [read_at] DATETIME2(0) NULL,
    [dedupe_key] VARCHAR(200) NOT NULL,
    CONSTRAINT [PK_Notification] PRIMARY KEY CLUSTERED ([notification_id]),
    CONSTRAINT [UQ_Notification_Dedupe] UNIQUE NONCLUSTERED ([user_id], [dedupe_key])
);
GO

IF OBJECT_ID(N'dbo.Payment', N'U') IS NULL
CREATE TABLE dbo.[Payment] (
    [payment_id] INT IDENTITY(1,1) NOT NULL,
    [fee_id] INT NULL,
    [amount] DECIMAL(10,2) NULL,
    [payment_type] VARCHAR(20) NULL,
    [payment_date] DATETIME NULL DEFAULT (getdate()),
    [parent_status] VARCHAR(20) NULL,
    [tutor_status] VARCHAR(20) NULL,
    [remarks] VARCHAR(200) NULL,
    [payment_status] VARCHAR(20) NOT NULL CONSTRAINT [DF_Payment_Status] DEFAULT ('Pending'),
    [submitted_by_user_id] INT NULL,
    [transaction_reference] VARCHAR(100) NULL,
    [payment_proof_path] VARCHAR(300) NULL,
    [rejection_reason] NVARCHAR(500) NULL,
    [reviewed_at] DATETIME NULL,
    [reviewed_by_tutor_id] INT NULL,
    [account_id] INT NULL,
    [paid_to_bank_name] VARCHAR(100) NULL,
    [paid_to_account_holder] VARCHAR(150) NULL,
    [paid_to_account_number] VARCHAR(50) NULL,
    [group_fee_id] INT NULL,
    CONSTRAINT [PK__Payment__ED1FC9EA11DE9CBA] PRIMARY KEY CLUSTERED ([payment_id])
);
GO

IF OBJECT_ID(N'dbo.Payment_Admin_Audit', N'U') IS NULL
CREATE TABLE dbo.[Payment_Admin_Audit] (
    [audit_id] INT IDENTITY(1,1) NOT NULL,
    [payment_id] INT NOT NULL,
    [admin_user_id] INT NOT NULL,
    [action] VARCHAR(30) NOT NULL,
    [previous_status] VARCHAR(20) NOT NULL,
    [new_status] VARCHAR(20) NOT NULL,
    [confirmation_reference] NVARCHAR(100) NOT NULL,
    [note] NVARCHAR(500) NULL,
    [created_at] DATETIME2(0) NOT NULL,
    CONSTRAINT [PK_Payment_Admin_Audit] PRIMARY KEY CLUSTERED ([audit_id])
);
GO

IF OBJECT_ID(N'dbo.Programming_Language', N'U') IS NULL
CREATE TABLE dbo.[Programming_Language] (
    [language_id] INT IDENTITY(1,1) NOT NULL,
    [language_name] VARCHAR(100) NOT NULL,
    [status] BIT NOT NULL DEFAULT ((1)),
    CONSTRAINT [PK__Programm__804CF6B3A9F7F40A] PRIMARY KEY CLUSTERED ([language_id]),
    CONSTRAINT [UQ__Programm__9CE8238386DBA089] UNIQUE NONCLUSTERED ([language_name])
);
GO

IF OBJECT_ID(N'dbo.Request', N'U') IS NULL
CREATE TABLE dbo.[Request] (
    [request_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NULL,
    [tutor_id] INT NULL,
    [course_id] INT NULL,
    [request_date] DATETIME NULL DEFAULT (getdate()),
    [Status] VARCHAR(50) NULL,
    [Time] VARCHAR(100) NULL,
    [class_date] DATE NULL,
    [day] VARCHAR(20) NULL,
    [request_type] VARCHAR(50) NULL,
    [parent_request_id] INT NULL,
    [learning_mode] VARCHAR(20) NULL,
    [learning_duration] INT NULL,
    [learning_duration_unit] VARCHAR(20) NULL,
    [request_group_id] INT NULL,
    [tutor_sequence] INT NULL,
    [response_deadline] DATETIME NULL,
    [study_group_id] INT NULL,
    [original_class_date] DATE NULL,
    [topic_covered] VARCHAR(300) NULL,
    [is_present] BIT NULL,
    [leave_status] VARCHAR(10) NULL,
    [leave_reason] VARCHAR(200) NULL,
    [attendance_status] VARCHAR(10) NULL,
    [fee_multiplier] DECIMAL(4,2) NULL,
    [attendance_remarks] NVARCHAR(300) NULL,
    [verification_status] VARCHAR(10) NULL,
    [rejection_reason] NVARCHAR(500) NULL,
    [verified_date] DATETIME NULL,
    [session_price] DECIMAL(10,2) NULL,
    [group_fee_id] INT NULL,
    CONSTRAINT [PK__Request__18D3B90F3C19DCC5] PRIMARY KEY CLUSTERED ([request_id]),
    CONSTRAINT [CK_Request_attendance_status] CHECK ([attendance_status]='Excused' OR [attendance_status]='Late')
);
GO

IF OBJECT_ID(N'dbo.Request_Course_Plan', N'U') IS NULL
CREATE TABLE dbo.[Request_Course_Plan] (
    [plan_id] INT IDENTITY(1,1) NOT NULL,
    [request_group_id] INT NOT NULL,
    [original_duration_weeks] INT NOT NULL,
    [original_classes_per_week] INT NOT NULL,
    [requested_duration_weeks] INT NOT NULL,
    [requested_classes_per_week] INT NOT NULL,
    [total_classes] INT NOT NULL,
    [plan_type] VARCHAR(20) NOT NULL,
    [start_date] DATE NULL,
    [target_end_date] DATE NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    [tutor_remarks] VARCHAR(500) NULL,
    [approved_date] DATETIME NULL,
    [approved_by_tutor_id] INT NULL,
    [class_duration_minutes] INT NULL,
    CONSTRAINT [PK__Request___BE9F8F1DA8586507] PRIMARY KEY CLUSTERED ([plan_id]),
    CONSTRAINT [UQ__Request___30D47C286A03D49B] UNIQUE NONCLUSTERED ([request_group_id]),
    CHECK ([original_duration_weeks]>(0)),
    CHECK ([original_classes_per_week]>(0)),
    CHECK ([plan_type]='Accelerated' OR [plan_type]='Normal'),
    CHECK ([requested_duration_weeks]>(0)),
    CHECK ([requested_classes_per_week]>(0)),
    CHECK ([total_classes]>(0)),
    CONSTRAINT [CK_Plan_Status] CHECK ([status]='Left' OR [status]='Completed' OR [status]='Active' OR [status]='Rejected' OR [status]='Approved' OR [status]='Pending')
);
GO

IF OBJECT_ID(N'dbo.Request_Group', N'U') IS NULL
CREATE TABLE dbo.[Request_Group] (
    [request_group_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [created_date] DATETIME NULL DEFAULT (getdate()),
    [status] VARCHAR(30) NOT NULL,
    [current_request_id] INT NULL,
    CONSTRAINT [PK__Request___30D47C295C389AAB] PRIMARY KEY CLUSTERED ([request_group_id])
);
GO

IF OBJECT_ID(N'dbo.Request_Group_Slot', N'U') IS NULL
CREATE TABLE dbo.[Request_Group_Slot] (
    [slot_id] INT IDENTITY(1,1) NOT NULL,
    [request_group_id] INT NOT NULL,
    [day] VARCHAR(20) NOT NULL,
    [start_time] TIME(7) NOT NULL,
    [end_time] TIME(7) NOT NULL,
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Request___971A01BB35DF4376] PRIMARY KEY CLUSTERED ([slot_id]),
    CONSTRAINT [UQ__Request___36751001B89A490C] UNIQUE NONCLUSTERED ([request_group_id], [day], [start_time]),
    CHECK ([start_time]<[end_time])
);
GO

IF OBJECT_ID(N'dbo.Request_Slot', N'U') IS NULL
CREATE TABLE dbo.[Request_Slot] (
    [request_slot_id] INT IDENTITY(1,1) NOT NULL,
    [request_id] INT NOT NULL,
    [day] VARCHAR(20) NOT NULL,
    [start_time] TIME(7) NOT NULL,
    [end_time] TIME(7) NOT NULL,
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Request___5979A28706B5AB07] PRIMARY KEY CLUSTERED ([request_slot_id]),
    CHECK ([start_time]<[end_time])
);
GO

IF OBJECT_ID(N'dbo.Schedule', N'U') IS NULL
CREATE TABLE dbo.[Schedule] (
    [schedule_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NULL,
    [day] VARCHAR(20) NULL,
    [time] VARCHAR(100) NULL,
    [start_date] DATE NULL,
    [end_date] DATE NULL,
    [Type] VARCHAR(50) NULL,
    CONSTRAINT [PK__Schedule__C46A8A6FA4718FF5] PRIMARY KEY CLUSTERED ([schedule_id])
);
GO

IF OBJECT_ID(N'dbo.Student', N'U') IS NULL
CREATE TABLE dbo.[Student] (
    [student_id] INT IDENTITY(1,1) NOT NULL,
    [user_id] INT NULL,
    [status] VARCHAR(20) NULL,
    [location] VARCHAR(MAX) NULL,
    [Latitude] FLOAT NULL,
    [Longitude] FLOAT NULL,
    [Father_Cnic] VARCHAR(20) NULL,
    [fee_responsibility] VARCHAR(20) NULL,
    CONSTRAINT [PK__Student__2A33069AACB058E6] PRIMARY KEY CLUSTERED ([student_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Course', N'U') IS NULL
CREATE TABLE dbo.[Student_Course] (
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [grade] VARCHAR(10) NULL,
    [preferred_language_id] INT NULL,
    [selected_plan_type] VARCHAR(20) NULL,
    [selected_duration_weeks] INT NULL,
    [selected_classes_per_week] INT NULL,
    [selected_total_classes] INT NULL,
    CONSTRAINT [PK__Student___D2C2E9E08B7F103F] PRIMARY KEY CLUSTERED ([student_id], [course_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Course_Content', N'U') IS NULL
CREATE TABLE dbo.[Student_Course_Content] (
    [content_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [title] VARCHAR(150) NOT NULL,
    [file_name] VARCHAR(255) NULL,
    [file_path] VARCHAR(500) NULL,
    [description] VARCHAR(500) NULL,
    [uploaded_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Student___655FE510EBEFEF67] PRIMARY KEY CLUSTERED ([content_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Course_Fee', N'U') IS NULL
CREATE TABLE dbo.[Student_Course_Fee] (
    [fee_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [total_fee] DECIMAL(10,2) NOT NULL,
    [created_date] DATETIME NULL DEFAULT (getdate()),
    [fee_responsibility] VARCHAR(20) NOT NULL DEFAULT ('Parent'),
    CONSTRAINT [PK__Student___A19C8AFBD3E4F585] PRIMARY KEY CLUSTERED ([fee_id]),
    CONSTRAINT [UQ__Student___80B1FDBCD460E986] UNIQUE NONCLUSTERED ([student_id], [tutor_id], [course_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Favourite_Tutor', N'U') IS NULL
CREATE TABLE dbo.[Student_Favourite_Tutor] (
    [favourite_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [created_date] DATETIME NOT NULL CONSTRAINT [DF_Favourite_Created] DEFAULT (getdate()),
    CONSTRAINT [PK_Student_Favourite_Tutor] PRIMARY KEY CLUSTERED ([favourite_id]),
    CONSTRAINT [UQ_Favourite_Student_Tutor] UNIQUE NONCLUSTERED ([student_id], [tutor_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Friend', N'U') IS NULL
CREATE TABLE dbo.[Student_Friend] (
    [friendship_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [friend_student_id] INT NOT NULL,
    [status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    [requested_date] DATETIME NULL DEFAULT (getdate()),
    [accepted_date] DATETIME NULL,
    CONSTRAINT [PK__Student___BC802BCF86EBAE05] PRIMARY KEY CLUSTERED ([friendship_id]),
    CHECK ([status]='Blocked' OR [status]='Rejected' OR [status]='Accepted' OR [status]='Pending'),
    CHECK ([student_id]<>[friend_student_id])
);
GO

IF OBJECT_ID(N'dbo.Student_Schedule', N'U') IS NULL
CREATE TABLE dbo.[Student_Schedule] (
    [schedule_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NULL,
    [day] VARCHAR(20) NULL,
    [time] VARCHAR(100) NULL,
    [start_date] DATE NULL,
    [end_date] DATE NULL,
    [Type] VARCHAR(50) NULL,
    CONSTRAINT [PK__Student___C46A8A6F366FCAAB] PRIMARY KEY CLUSTERED ([schedule_id])
);
GO

IF OBJECT_ID(N'dbo.Study_Group', N'U') IS NULL
CREATE TABLE dbo.[Study_Group] (
    [study_group_id] INT IDENTITY(1,1) NOT NULL,
    [group_name] VARCHAR(100) NOT NULL,
    [created_by_student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [tutor_id] INT NULL,
    [max_students] INT NOT NULL DEFAULT ((10)),
    [status] VARCHAR(20) NOT NULL DEFAULT ('Open'),
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Study_Gr__2471BA043DDA1DC7] PRIMARY KEY CLUSTERED ([study_group_id]),
    CHECK ([max_students]<=(10)),
    CHECK ([status]='Cancelled' OR [status]='Completed' OR [status]='Active' OR [status]='Full' OR [status]='Open')
);
GO

IF OBJECT_ID(N'dbo.Study_Group_Attendance', N'U') IS NULL
CREATE TABLE dbo.[Study_Group_Attendance] (
    [attendance_id] INT IDENTITY(1,1) NOT NULL,
    [study_group_id] INT NOT NULL,
    [class_date] DATE NOT NULL,
    [class_time] VARCHAR(30) NOT NULL,
    [topic] VARCHAR(300) NOT NULL,
    [student_id] INT NOT NULL,
    [is_present] BIT NOT NULL,
    [marked_date] DATETIME NOT NULL DEFAULT (getdate()),
    [attendance_status] VARCHAR(10) NULL,
    [attendance_remarks] NVARCHAR(300) NULL,
    [verification_status] VARCHAR(10) NULL,
    [rejection_reason] NVARCHAR(500) NULL,
    [verified_date] DATETIME NULL,
    [session_price] DECIMAL(10,2) NULL,
    [group_fee_id] INT NULL,
    CONSTRAINT [PK__Study_Gr__20D6A968622B977C] PRIMARY KEY CLUSTERED ([attendance_id]),
    CONSTRAINT [UQ_Study_Group_Attendance] UNIQUE NONCLUSTERED ([study_group_id], [class_date], [class_time], [student_id]),
    CONSTRAINT [CK_Study_Group_Attendance_status] CHECK ([attendance_status]='Excused' OR [attendance_status]='Late')
);
GO

IF OBJECT_ID(N'dbo.Study_Group_Fee', N'U') IS NULL
CREATE TABLE dbo.[Study_Group_Fee] (
    [group_fee_id] INT IDENTITY(1,1) NOT NULL,
    [study_group_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [amount] DECIMAL(10,2) NOT NULL,
    [sessions] INT NOT NULL,
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Study_Gr__969F9C093F026EB4] PRIMARY KEY CLUSTERED ([group_fee_id])
);
GO

IF OBJECT_ID(N'dbo.Study_Group_Invitation', N'U') IS NULL
CREATE TABLE dbo.[Study_Group_Invitation] (
    [invitation_id] INT IDENTITY(1,1) NOT NULL,
    [study_group_id] INT NOT NULL,
    [invited_student_id] INT NOT NULL,
    [invited_by_student_id] INT NOT NULL,
    [invitation_date] DATETIME NULL DEFAULT (getdate()),
    [status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    CONSTRAINT [PK__Study_Gr__94B74D7C9D00604A] PRIMARY KEY CLUSTERED ([invitation_id]),
    CHECK ([status]='Rejected' OR [status]='Accepted' OR [status]='Pending')
);
GO

IF OBJECT_ID(N'dbo.Study_Group_Member', N'U') IS NULL
CREATE TABLE dbo.[Study_Group_Member] (
    [group_member_id] INT IDENTITY(1,1) NOT NULL,
    [study_group_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [joined_date] DATETIME NULL DEFAULT (getdate()),
    [status] VARCHAR(20) NOT NULL DEFAULT ('Active'),
    CONSTRAINT [PK__Study_Gr__F3C66B8C90A7C627] PRIMARY KEY CLUSTERED ([group_member_id]),
    CONSTRAINT [UQ__Study_Gr__96D28A6C415FA583] UNIQUE NONCLUSTERED ([study_group_id], [student_id]),
    CHECK ([status]='Removed' OR [status]='Left' OR [status]='Active')
);
GO

IF OBJECT_ID(N'dbo.Test_Mark', N'U') IS NULL
CREATE TABLE dbo.[Test_Mark] (
    [test_mark_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [title] VARCHAR(100) NOT NULL,
    [topic] VARCHAR(150) NULL,
    [obtained] DECIMAL(6,2) NOT NULL,
    [total] DECIMAL(6,2) NOT NULL,
    [test_date] DATE NOT NULL,
    [created_date] DATETIME NOT NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Test_Mar__700741E6F94511EB] PRIMARY KEY CLUSTERED ([test_mark_id]),
    CONSTRAINT [CK_Test_Mark_Range] CHECK ([total]>(0) AND [obtained]>=(0) AND [obtained]<=[total])
);
GO

IF OBJECT_ID(N'dbo.Tutor', N'U') IS NULL
CREATE TABLE dbo.[Tutor] (
    [tutor_id] INT IDENTITY(1,1) NOT NULL,
    [user_id] INT NULL,
    [qualification] VARCHAR(100) NULL,
    [experience] INT NULL,
    [location] VARCHAR(MAX) NULL,
    [radius] INT NULL,
    [status] VARCHAR(20) NULL,
    [Latitude] FLOAT NULL,
    [Longitude] FLOAT NULL,
    [teaching_mode] VARCHAR(20) NULL,
    [teach_outside_radius] BIT NOT NULL CONSTRAINT [DF_Tutor_teach_outside_radius] DEFAULT ((0)),
    [maximum_extended_radius] FLOAT NULL,
    CONSTRAINT [PK__Tutor__50DE5D011EF21C7A] PRIMARY KEY CLUSTERED ([tutor_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Course', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Course] (
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [grade] VARCHAR(10) NULL,
    [is_completed] BIT NOT NULL DEFAULT ((0)),
    [completed_date] DATETIME NULL,
    [institute] VARCHAR(150) NULL,
    [lab_completed] BIT NULL,
    [grade_verification_status] VARCHAR(20) NOT NULL CONSTRAINT [DF_TutorCourse_Verification] DEFAULT ('Pending'),
    [verified_by] INT NULL,
    [verified_date] DATETIME NULL,
    [verification_remarks] VARCHAR(500) NULL,
    CONSTRAINT [PK__Tutor_Co__A82FB27BD5FF7421] PRIMARY KEY CLUSTERED ([tutor_id], [course_id]),
    CHECK ([grade_verification_status]='Rejected' OR [grade_verification_status]='Verified' OR [grade_verification_status]='Pending')
);
GO

IF OBJECT_ID(N'dbo.Tutor_Course_Evidence', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Course_Evidence] (
    [evidence_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [evidence_type] VARCHAR(30) NOT NULL,
    [file_name] VARCHAR(255) NOT NULL,
    [file_path] VARCHAR(500) NOT NULL,
    [uploaded_date] DATETIME NULL DEFAULT (getdate()),
    [verification_status] VARCHAR(20) NOT NULL DEFAULT ('Pending'),
    [verified_by] INT NULL,
    [verified_date] DATETIME NULL,
    [remarks] VARCHAR(500) NULL,
    CONSTRAINT [PK__Tutor_Co__C59A788E218346FD] PRIMARY KEY CLUSTERED ([evidence_id]),
    CHECK ([evidence_type]='Other' OR [evidence_type]='Certificate' OR [evidence_type]='Transcript'),
    CHECK ([verification_status]='Rejected' OR [verification_status]='Verified' OR [verification_status]='Pending')
);
GO

IF OBJECT_ID(N'dbo.Tutor_Course_Programming_Language', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Course_Programming_Language] (
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [language_id] INT NOT NULL,
    CONSTRAINT [PK__Tutor_Co__1AAFFE8DA7E9A53C] PRIMARY KEY CLUSTERED ([tutor_id], [course_id], [language_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Course_Rate', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Course_Rate] (
    [rate_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [hourly_rate] DECIMAL(10,2) NOT NULL,
    [admin_set_min_hourly_rate] DECIMAL(10,2) NULL,
    [admin_set_max_hourly_rate] DECIMAL(10,2) NULL,
    CONSTRAINT [PK__Tutor_Co__75920B426EEF0EDF] PRIMARY KEY CLUSTERED ([rate_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Payment_Account', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Payment_Account] (
    [account_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [bank_name] VARCHAR(100) NOT NULL,
    [account_holder_name] VARCHAR(150) NOT NULL,
    [account_number] VARCHAR(50) NOT NULL,
    [account_type] VARCHAR(20) NOT NULL CONSTRAINT [DF_Payment_Account_Type] DEFAULT ('Bank'),
    [is_active] BIT NOT NULL CONSTRAINT [DF_Payment_Account_Active] DEFAULT ((1)),
    [created_at] DATETIME NOT NULL CONSTRAINT [DF_Payment_Account_Created] DEFAULT (getdate()),
    [updated_at] DATETIME NULL,
    CONSTRAINT [PK_Tutor_Payment_Account] PRIMARY KEY CLUSTERED ([account_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Previous_Teacher', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Previous_Teacher] (
    [previous_teacher_id] INT IDENTITY(1,1) NOT NULL,
    [tutor_id] INT NOT NULL,
    [teacher_name] VARCHAR(150) NOT NULL,
    [institute] VARCHAR(150) NOT NULL,
    [course_id] INT NULL,
    [study_year] INT NULL,
    [description] VARCHAR(500) NULL,
    [created_date] DATETIME NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Tutor_Pr__E6BA1949FDE9F9C9] PRIMARY KEY CLUSTERED ([previous_teacher_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Replacement_Request', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Replacement_Request] (
    [replacement_id] INT IDENTITY(1,1) NOT NULL,
    [student_id] INT NOT NULL,
    [course_id] INT NOT NULL,
    [request_group_id] INT NOT NULL,
    [current_tutor_id] INT NOT NULL,
    [preferred_tutor_id] INT NULL,
    [assigned_tutor_id] INT NULL,
    [reason] VARCHAR(60) NOT NULL,
    [description] VARCHAR(1000) NULL,
    [status] VARCHAR(30) NOT NULL,
    [admin_remarks] VARCHAR(500) NULL,
    [tutor_reject_reason] VARCHAR(500) NULL,
    [completed_classes] INT NULL,
    [transferred_classes] INT NULL,
    [settled_fee] DECIMAL(10,2) NULL,
    [previous_rate] DECIMAL(10,2) NULL,
    [new_rate] DECIMAL(10,2) NULL,
    [request_date] DATETIME NOT NULL DEFAULT (getdate()),
    [transfer_date] DATETIME NULL,
    CONSTRAINT [PK__Tutor_Re__7F5A6921A13FBC01] PRIMARY KEY CLUSTERED ([replacement_id])
);
GO

IF OBJECT_ID(N'dbo.Tutor_Replacement_Transfer', N'U') IS NULL
CREATE TABLE dbo.[Tutor_Replacement_Transfer] (
    [transfer_id] INT IDENTITY(1,1) NOT NULL,
    [replacement_id] INT NOT NULL,
    [request_id] INT NOT NULL,
    [from_tutor_id] INT NOT NULL,
    [to_tutor_id] INT NOT NULL,
    [transferred_at] DATETIME NOT NULL DEFAULT (getdate()),
    CONSTRAINT [PK__Tutor_Re__78E6FD33CA5FC37B] PRIMARY KEY CLUSTERED ([transfer_id])
);
GO

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
CREATE TABLE dbo.[Users] (
    [user_id] INT IDENTITY(1,1) NOT NULL,
    [full_name] VARCHAR(100) NULL,
    [email] VARCHAR(100) NULL,
    [phone] VARCHAR(20) NULL,
    [cnic] VARCHAR(20) NULL,
    [password] VARCHAR(100) NULL,
    [role] VARCHAR(20) NULL,
    CONSTRAINT [PK__Users__B9BE370F5283359A] PRIMARY KEY CLUSTERED ([user_id]),
    CONSTRAINT [UQ__Users__AB6E616408821596] UNIQUE NONCLUSTERED ([email]),
    CHECK ([role]='Parent' OR [role]='Admin' OR [role]='Tutor' OR [role]='Student')
);
GO

-- ==========================================================================
-- PART 2 - FOREIGN KEYS
-- ==========================================================================
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Account_Restore_Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'user_id')
ALTER TABLE dbo.[Account_Restore_Request] ADD FOREIGN KEY ([user_id]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assessment_Topic') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'assessment_id')
ALTER TABLE dbo.[Assessment_Topic] ADD FOREIGN KEY ([assessment_id]) REFERENCES dbo.[Assessment] ([assessment_id]) ON DELETE CASCADE;
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assessment_Student') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'assessment_id')
ALTER TABLE dbo.[Assessment_Student] ADD FOREIGN KEY ([assessment_id]) REFERENCES dbo.[Assessment] ([assessment_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assessment_Submission_File') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'assessment_student_id')
ALTER TABLE dbo.[Assessment_Submission_File] ADD FOREIGN KEY ([assessment_student_id]) REFERENCES dbo.[Assessment_Student] ([assessment_student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assessment_Mark_Correction') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'assessment_student_id')
ALTER TABLE dbo.[Assessment_Mark_Correction] ADD FOREIGN KEY ([assessment_student_id]) REFERENCES dbo.[Assessment_Student] ([assessment_student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assignment') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Assignment] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assignment') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Assignment] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Assignment') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Assignment] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Complaint') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'user_id')
ALTER TABLE dbo.[Complaint] ADD FOREIGN KEY ([user_id]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Course_Code') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Course_Code] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Course_Plan_Session') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'plan_id')
ALTER TABLE dbo.[Course_Plan_Session] ADD FOREIGN KEY ([plan_id]) REFERENCES dbo.[Request_Course_Plan] ([plan_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Course_Topic') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Course_Topic] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Feedback') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Feedback] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Feedback') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Feedback] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Feedback') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Feedback] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.LT_Room_Booking') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[LT_Room_Booking] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.LT_Room_Booking') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'lt_room_id')
ALTER TABLE dbo.[LT_Room_Booking] ADD FOREIGN KEY ([lt_room_id]) REFERENCES dbo.[LT_Room] ([lt_room_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.LT_Room_Booking') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[LT_Room_Booking] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.LT_Room_Booking') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[LT_Room_Booking] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.LT_Room_Schedule') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'lt_room_id')
ALTER TABLE dbo.[LT_Room_Schedule] ADD FOREIGN KEY ([lt_room_id]) REFERENCES dbo.[LT_Room] ([lt_room_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Payment') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'fee_id')
ALTER TABLE dbo.[Payment] ADD FOREIGN KEY ([fee_id]) REFERENCES dbo.[Student_Course_Fee] ([fee_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Request] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'request_group_id')
ALTER TABLE dbo.[Request] ADD FOREIGN KEY ([request_group_id]) REFERENCES dbo.[Request_Group] ([request_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Request] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[Request] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Request] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Course_Plan') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'approved_by_tutor_id')
ALTER TABLE dbo.[Request_Course_Plan] ADD FOREIGN KEY ([approved_by_tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Course_Plan') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'request_group_id')
ALTER TABLE dbo.[Request_Course_Plan] ADD FOREIGN KEY ([request_group_id]) REFERENCES dbo.[Request_Group] ([request_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Group') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Request_Group] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Group_Slot') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'request_group_id')
ALTER TABLE dbo.[Request_Group_Slot] ADD FOREIGN KEY ([request_group_id]) REFERENCES dbo.[Request_Group] ([request_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Group') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Request_Group] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Request_Slot') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'request_id')
ALTER TABLE dbo.[Request_Slot] ADD FOREIGN KEY ([request_id]) REFERENCES dbo.[Request] ([request_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Schedule') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Schedule] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'user_id')
ALTER TABLE dbo.[Student] ADD FOREIGN KEY ([user_id]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Student_Course_Fee] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course_Content') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Student_Course_Content] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Student_Course] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'preferred_language_id')
ALTER TABLE dbo.[Student_Course] ADD FOREIGN KEY ([preferred_language_id]) REFERENCES dbo.[Programming_Language] ([language_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Student_Course_Fee] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course_Content') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Student_Course_Content] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Student_Course] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Course_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Student_Course_Fee] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Friend') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'friend_student_id')
ALTER TABLE dbo.[Student_Friend] ADD FOREIGN KEY ([friend_student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Friend') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Student_Friend] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Student_Schedule') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Student_Schedule] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Study_Group] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'created_by_student_id')
ALTER TABLE dbo.[Study_Group] ADD FOREIGN KEY ([created_by_student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Invitation') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'invited_student_id')
ALTER TABLE dbo.[Study_Group_Invitation] ADD FOREIGN KEY ([invited_student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Invitation') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'invited_by_student_id')
ALTER TABLE dbo.[Study_Group_Invitation] ADD FOREIGN KEY ([invited_by_student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Member') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Study_Group_Member] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Attendance') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Study_Group_Attendance] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Study_Group_Fee] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Member') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[Study_Group_Member] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Invitation') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[Study_Group_Invitation] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Attendance') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[Study_Group_Attendance] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'study_group_id')
ALTER TABLE dbo.[Study_Group_Fee] ADD FOREIGN KEY ([study_group_id]) REFERENCES dbo.[Study_Group] ([study_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Study_Group] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Study_Group_Fee') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Study_Group_Fee] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Test_Mark') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Test_Mark] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Test_Mark') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Test_Mark] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Test_Mark') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Test_Mark] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'user_id')
ALTER TABLE dbo.[Tutor] ADD FOREIGN KEY ([user_id]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Tutor_Course] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Rate') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Tutor_Course_Rate] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Programming_Language') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'language_id')
ALTER TABLE dbo.[Tutor_Course_Programming_Language] ADD FOREIGN KEY ([language_id]) REFERENCES dbo.[Programming_Language] ([language_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Tutor_Course] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Rate') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Tutor_Course_Rate] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Evidence') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'verified_by')
ALTER TABLE dbo.[Tutor_Course_Evidence] ADD FOREIGN KEY ([verified_by]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'verified_by')
ALTER TABLE dbo.[Tutor_Course] ADD FOREIGN KEY ([verified_by]) REFERENCES dbo.[Users] ([user_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Evidence') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Tutor_Course_Evidence] ADD FOREIGN KEY ([tutor_id], [course_id]) REFERENCES dbo.[Tutor_Course] ([tutor_id], [course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Course_Programming_Language') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Tutor_Course_Programming_Language] ADD FOREIGN KEY ([tutor_id], [course_id]) REFERENCES dbo.[Tutor_Course] ([tutor_id], [course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Previous_Teacher') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'course_id')
ALTER TABLE dbo.[Tutor_Previous_Teacher] ADD FOREIGN KEY ([course_id]) REFERENCES dbo.[Course] ([course_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Previous_Teacher') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'tutor_id')
ALTER TABLE dbo.[Tutor_Previous_Teacher] ADD FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Replacement_Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'current_tutor_id')
ALTER TABLE dbo.[Tutor_Replacement_Request] ADD FOREIGN KEY ([current_tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Replacement_Transfer') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'replacement_id')
ALTER TABLE dbo.[Tutor_Replacement_Transfer] ADD FOREIGN KEY ([replacement_id]) REFERENCES dbo.[Tutor_Replacement_Request] ([replacement_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys k JOIN sys.foreign_key_columns c ON c.constraint_object_id=k.object_id WHERE k.parent_object_id=OBJECT_ID(N'dbo.Tutor_Replacement_Request') AND COL_NAME(c.parent_object_id,c.parent_column_id)=N'student_id')
ALTER TABLE dbo.[Tutor_Replacement_Request] ADD FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF OBJECT_ID(N'dbo.FK_Class_Reminder_Request', N'F') IS NULL
ALTER TABLE dbo.[Class_Reminder] ADD CONSTRAINT [FK_Class_Reminder_Request] FOREIGN KEY ([request_id]) REFERENCES dbo.[Request] ([request_id]) ON DELETE CASCADE;
GO
IF OBJECT_ID(N'dbo.FK_Complaint_Accused', N'F') IS NULL
ALTER TABLE dbo.[Complaint] ADD CONSTRAINT [FK_Complaint_Accused] FOREIGN KEY ([accused_user_id]) REFERENCES dbo.[Users] ([user_id]);
GO
IF OBJECT_ID(N'dbo.FK_Favourite_Student', N'F') IS NULL
ALTER TABLE dbo.[Student_Favourite_Tutor] ADD CONSTRAINT [FK_Favourite_Student] FOREIGN KEY ([student_id]) REFERENCES dbo.[Student] ([student_id]);
GO
IF OBJECT_ID(N'dbo.FK_Favourite_Tutor', N'F') IS NULL
ALTER TABLE dbo.[Student_Favourite_Tutor] ADD CONSTRAINT [FK_Favourite_Tutor] FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]);
GO
IF OBJECT_ID(N'dbo.FK_Notification_User', N'F') IS NULL
ALTER TABLE dbo.[Notification] ADD CONSTRAINT [FK_Notification_User] FOREIGN KEY ([user_id]) REFERENCES dbo.[Users] ([user_id]) ON DELETE CASCADE;
GO
IF OBJECT_ID(N'dbo.FK_Payment_Account_Tutor', N'F') IS NULL
ALTER TABLE dbo.[Tutor_Payment_Account] ADD CONSTRAINT [FK_Payment_Account_Tutor] FOREIGN KEY ([tutor_id]) REFERENCES dbo.[Tutor] ([tutor_id]) ON DELETE CASCADE;
GO

-- ==========================================================================
-- PART 3 - INDEXES
-- ==========================================================================
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'UX_RestoreRequest_OnePendingPerUser' AND object_id=OBJECT_ID(N'dbo.Account_Restore_Request'))
CREATE UNIQUE NONCLUSTERED INDEX [UX_RestoreRequest_OnePendingPerUser] ON dbo.[Account_Restore_Request] ([user_id]) WHERE ([request_status]='Pending');
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_Chat_Pair' AND object_id=OBJECT_ID(N'dbo.Chat_Message'))
CREATE NONCLUSTERED INDEX [IX_Chat_Pair] ON dbo.[Chat_Message] ([student_id], [tutor_id], [sent_at]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'UX_Cancellation_OnePending' AND object_id=OBJECT_ID(N'dbo.Class_Cancellation_Request'))
CREATE UNIQUE NONCLUSTERED INDEX [UX_Cancellation_OnePending] ON dbo.[Class_Cancellation_Request] ([request_id]) WHERE ([status]='Pending');
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_CourseCode_Code' AND object_id=OBJECT_ID(N'dbo.Course_Code'))
CREATE NONCLUSTERED INDEX [IX_CourseCode_Code] ON dbo.[Course_Code] ([course_code]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'UX_CourseLeave_RequestGroup' AND object_id=OBJECT_ID(N'dbo.Course_Leave_Settlement'))
CREATE UNIQUE NONCLUSTERED INDEX [UX_CourseLeave_RequestGroup] ON dbo.[Course_Leave_Settlement] ([request_group_id]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_TutorCourse_Verification' AND object_id=OBJECT_ID(N'dbo.Tutor_Course'))
CREATE NONCLUSTERED INDEX [IX_TutorCourse_Verification] ON dbo.[Tutor_Course] ([grade_verification_status]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_CourseEvidence_Status' AND object_id=OBJECT_ID(N'dbo.Tutor_Course_Evidence'))
CREATE NONCLUSTERED INDEX [IX_CourseEvidence_Status] ON dbo.[Tutor_Course_Evidence] ([verification_status]);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_PreviousTeacher_Name' AND object_id=OBJECT_ID(N'dbo.Tutor_Previous_Teacher'))
CREATE NONCLUSTERED INDEX [IX_PreviousTeacher_Name] ON dbo.[Tutor_Previous_Teacher] ([teacher_name]);
GO

-- ==========================================================================
-- PART 4 - VIEWS / PROCEDURES / TRIGGERS
-- ==========================================================================
-- This database has none.

-- ==========================================================================
-- PART 5 - CRUD QUERIES FOR EVERY TABLE
-- ==========================================================================

/* ---------- Academic_Setting ----------
SELECT * FROM dbo.[Academic_Setting];
SELECT * FROM dbo.[Academic_Setting] WHERE [setting_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Academic_Setting];
INSERT INTO dbo.[Academic_Setting] ([setting_id], [weak_threshold], [strong_threshold], [trend_margin], [deadline_reminder_hours], [retake_policy], [updated_by_user_id], [updated_at])
VALUES (1, 1, 1, 1, 1, N'text', 1, GETDATE());
UPDATE dbo.[Academic_Setting]
SET [weak_threshold] = 1,
    [strong_threshold] = 1,
    [trend_margin] = 1,
    [deadline_reminder_hours] = 1,
    [retake_policy] = N'text',
    [updated_by_user_id] = 1,
    [updated_at] = GETDATE()
WHERE [setting_id] = 1;
DELETE FROM dbo.[Academic_Setting] WHERE [setting_id] = 1;
*/

/* ---------- Account_Restore_Request ----------
SELECT * FROM dbo.[Account_Restore_Request];
SELECT * FROM dbo.[Account_Restore_Request] WHERE [restore_request_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Account_Restore_Request];
INSERT INTO dbo.[Account_Restore_Request] ([user_id], [request_message], [request_status], [requested_at], [reviewed_by_user_id], [reviewed_at], [admin_remarks])
VALUES (1, N'text', N'text', GETDATE(), 1, GETDATE(), N'text');
UPDATE dbo.[Account_Restore_Request]
SET [user_id] = 1,
    [request_message] = N'text',
    [request_status] = N'text',
    [requested_at] = GETDATE(),
    [reviewed_by_user_id] = 1,
    [reviewed_at] = GETDATE(),
    [admin_remarks] = N'text'
WHERE [restore_request_id] = 1;
DELETE FROM dbo.[Account_Restore_Request] WHERE [restore_request_id] = 1;
*/

/* ---------- Announcement ----------
SELECT * FROM dbo.[Announcement];
SELECT * FROM dbo.[Announcement] WHERE [announcement_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Announcement];
INSERT INTO dbo.[Announcement] ([title], [message], [audience], [created_date])
VALUES (N'text', N'text', N'Parent', GETDATE());
UPDATE dbo.[Announcement]
SET [title] = N'text',
    [message] = N'text',
    [audience] = N'Parent',
    [created_date] = GETDATE()
WHERE [announcement_id] = 1;
DELETE FROM dbo.[Announcement] WHERE [announcement_id] = 1;
*/

/* ---------- Assessment ----------
SELECT * FROM dbo.[Assessment];
SELECT * FROM dbo.[Assessment] WHERE [assessment_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assessment];
INSERT INTO dbo.[Assessment] ([tutor_id], [course_id], [study_group_id], [assessment_type], [title], [description], [instructions], [total_marks], [passing_marks], [assessment_date], [submission_deadline], [status], [retake_of_assessment_id], [created_at], [updated_at], [published_at], [closed_at], [question_file_stored], [question_file_name])
VALUES (1, 1, 1, N'text', N'text', N'text', N'text', 1, 1, '2026-01-01', GETDATE(), N'Closed', 1, GETDATE(), GETDATE(), GETDATE(), GETDATE(), N'text', N'text');
UPDATE dbo.[Assessment]
SET [tutor_id] = 1,
    [course_id] = 1,
    [study_group_id] = 1,
    [assessment_type] = N'text',
    [title] = N'text',
    [description] = N'text',
    [instructions] = N'text',
    [total_marks] = 1,
    [passing_marks] = 1,
    [assessment_date] = '2026-01-01',
    [submission_deadline] = GETDATE(),
    [status] = N'Closed',
    [retake_of_assessment_id] = 1,
    [created_at] = GETDATE(),
    [updated_at] = GETDATE(),
    [published_at] = GETDATE(),
    [closed_at] = GETDATE(),
    [question_file_stored] = N'text',
    [question_file_name] = N'text'
WHERE [assessment_id] = 1;
-- before deleting: rows in Assessment_Topic, Assessment_Student may point to this row
DELETE FROM dbo.[Assessment] WHERE [assessment_id] = 1;
*/

/* ---------- Assessment_Mark_Correction ----------
SELECT * FROM dbo.[Assessment_Mark_Correction];
SELECT * FROM dbo.[Assessment_Mark_Correction] WHERE [correction_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assessment_Mark_Correction];
INSERT INTO dbo.[Assessment_Mark_Correction] ([assessment_student_id], [old_marks], [old_is_absent], [new_marks], [new_is_absent], [reason], [corrected_by_tutor_id], [corrected_at])
VALUES (1, 1, 1, 1, 1, N'text', 1, GETDATE());
UPDATE dbo.[Assessment_Mark_Correction]
SET [assessment_student_id] = 1,
    [old_marks] = 1,
    [old_is_absent] = 1,
    [new_marks] = 1,
    [new_is_absent] = 1,
    [reason] = N'text',
    [corrected_by_tutor_id] = 1,
    [corrected_at] = GETDATE()
WHERE [correction_id] = 1;
DELETE FROM dbo.[Assessment_Mark_Correction] WHERE [correction_id] = 1;
*/

/* ---------- Assessment_Student ----------
SELECT * FROM dbo.[Assessment_Student];
SELECT * FROM dbo.[Assessment_Student] WHERE [assessment_student_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assessment_Student];
INSERT INTO dbo.[Assessment_Student] ([assessment_id], [student_id], [obtained_marks], [is_absent], [feedback], [submitted_at], [is_late], [resubmission_until], [reviewed_at], [marked_at], [result_published_at])
VALUES (1, 1, 1, 1, N'text', GETDATE(), 1, GETDATE(), GETDATE(), GETDATE(), GETDATE());
UPDATE dbo.[Assessment_Student]
SET [assessment_id] = 1,
    [student_id] = 1,
    [obtained_marks] = 1,
    [is_absent] = 1,
    [feedback] = N'text',
    [submitted_at] = GETDATE(),
    [is_late] = 1,
    [resubmission_until] = GETDATE(),
    [reviewed_at] = GETDATE(),
    [marked_at] = GETDATE(),
    [result_published_at] = GETDATE()
WHERE [assessment_student_id] = 1;
-- before deleting: rows in Assessment_Submission_File, Assessment_Mark_Correction may point to this row
DELETE FROM dbo.[Assessment_Student] WHERE [assessment_student_id] = 1;
*/

/* ---------- Assessment_Submission_File ----------
SELECT * FROM dbo.[Assessment_Submission_File];
SELECT * FROM dbo.[Assessment_Submission_File] WHERE [file_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assessment_Submission_File];
INSERT INTO dbo.[Assessment_Submission_File] ([assessment_student_id], [original_name], [stored_name], [content_type], [size_bytes], [uploaded_at], [is_current])
VALUES (1, N'text', N'text', N'text', 1, GETDATE(), 1);
UPDATE dbo.[Assessment_Submission_File]
SET [assessment_student_id] = 1,
    [original_name] = N'text',
    [stored_name] = N'text',
    [content_type] = N'text',
    [size_bytes] = 1,
    [uploaded_at] = GETDATE(),
    [is_current] = 1
WHERE [file_id] = 1;
DELETE FROM dbo.[Assessment_Submission_File] WHERE [file_id] = 1;
*/

/* ---------- Assessment_Topic ----------
SELECT * FROM dbo.[Assessment_Topic];
SELECT * FROM dbo.[Assessment_Topic] WHERE [assessment_id] = 1 AND [topic_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assessment_Topic];
INSERT INTO dbo.[Assessment_Topic] ([assessment_id], [topic_id])
VALUES (1, 1);
DELETE FROM dbo.[Assessment_Topic] WHERE [assessment_id] = 1 AND [topic_id] = 1;
*/

/* ---------- Assignment ----------
SELECT * FROM dbo.[Assignment];
SELECT * FROM dbo.[Assignment] WHERE [assignment_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Assignment];
INSERT INTO dbo.[Assignment] ([tutor_id], [student_id], [course_id], [title], [instructions], [due_date], [total], [created_date], [file_path], [file_name], [submitted_date], [obtained], [remarks], [checked_date], [question_path], [question_name])
VALUES (1, 1, 1, N'text', N'text', '2026-01-01', 1, GETDATE(), N'text', N'text', GETDATE(), 1, N'text', GETDATE(), N'text', N'text');
UPDATE dbo.[Assignment]
SET [tutor_id] = 1,
    [student_id] = 1,
    [course_id] = 1,
    [title] = N'text',
    [instructions] = N'text',
    [due_date] = '2026-01-01',
    [total] = 1,
    [created_date] = GETDATE(),
    [file_path] = N'text',
    [file_name] = N'text',
    [submitted_date] = GETDATE(),
    [obtained] = 1,
    [remarks] = N'text',
    [checked_date] = GETDATE(),
    [question_path] = N'text',
    [question_name] = N'text'
WHERE [assignment_id] = 1;
DELETE FROM dbo.[Assignment] WHERE [assignment_id] = 1;
*/

/* ---------- Chat_Message ----------
SELECT * FROM dbo.[Chat_Message];
SELECT * FROM dbo.[Chat_Message] WHERE [message_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Chat_Message];
INSERT INTO dbo.[Chat_Message] ([student_id], [tutor_id], [sender_user_id], [receiver_user_id], [related_request_id], [message_text], [sent_at], [is_read], [read_at])
VALUES (1, 1, 1, 1, 1, N'text', GETDATE(), 1, GETDATE());
UPDATE dbo.[Chat_Message]
SET [student_id] = 1,
    [tutor_id] = 1,
    [sender_user_id] = 1,
    [receiver_user_id] = 1,
    [related_request_id] = 1,
    [message_text] = N'text',
    [sent_at] = GETDATE(),
    [is_read] = 1,
    [read_at] = GETDATE()
WHERE [message_id] = 1;
DELETE FROM dbo.[Chat_Message] WHERE [message_id] = 1;
*/

/* ---------- Class_Cancellation_Request ----------
SELECT * FROM dbo.[Class_Cancellation_Request];
SELECT * FROM dbo.[Class_Cancellation_Request] WHERE [cancellation_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Class_Cancellation_Request];
INSERT INTO dbo.[Class_Cancellation_Request] ([request_id], [initiated_by_role], [reason], [status], [cancellation_fee], [is_late], [requested_at], [decided_at], [tutor_response])
VALUES (1, N'text', N'text', N'text', 1, 1, GETDATE(), GETDATE(), N'text');
UPDATE dbo.[Class_Cancellation_Request]
SET [request_id] = 1,
    [initiated_by_role] = N'text',
    [reason] = N'text',
    [status] = N'text',
    [cancellation_fee] = 1,
    [is_late] = 1,
    [requested_at] = GETDATE(),
    [decided_at] = GETDATE(),
    [tutor_response] = N'text'
WHERE [cancellation_id] = 1;
DELETE FROM dbo.[Class_Cancellation_Request] WHERE [cancellation_id] = 1;
*/

/* ---------- Class_Reminder ----------
SELECT * FROM dbo.[Class_Reminder];
SELECT * FROM dbo.[Class_Reminder] WHERE [reminder_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Class_Reminder];
INSERT INTO dbo.[Class_Reminder] ([request_id], [recipient_role], [sent_count], [last_sent_at], [is_accepted], [accepted_at], [created_date])
VALUES (1, N'text', 1, GETDATE(), 1, GETDATE(), GETDATE());
UPDATE dbo.[Class_Reminder]
SET [request_id] = 1,
    [recipient_role] = N'text',
    [sent_count] = 1,
    [last_sent_at] = GETDATE(),
    [is_accepted] = 1,
    [accepted_at] = GETDATE(),
    [created_date] = GETDATE()
WHERE [reminder_id] = 1;
DELETE FROM dbo.[Class_Reminder] WHERE [reminder_id] = 1;
*/

/* ---------- Complaint ----------
SELECT * FROM dbo.[Complaint];
SELECT * FROM dbo.[Complaint] WHERE [complaint_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Complaint];
INSERT INTO dbo.[Complaint] ([user_id], [subject], [message], [status], [reply], [created_date], [resolved_date], [accused_user_id], [related_request_id], [reason], [other_reason])
VALUES (1, N'text', N'text', N'Rejected', N'text', GETDATE(), GETDATE(), 1, 1, N'text', N'text');
UPDATE dbo.[Complaint]
SET [user_id] = 1,
    [subject] = N'text',
    [message] = N'text',
    [status] = N'Rejected',
    [reply] = N'text',
    [created_date] = GETDATE(),
    [resolved_date] = GETDATE(),
    [accused_user_id] = 1,
    [related_request_id] = 1,
    [reason] = N'text',
    [other_reason] = N'text'
WHERE [complaint_id] = 1;
DELETE FROM dbo.[Complaint] WHERE [complaint_id] = 1;
*/

/* ---------- Complaint_Status_History ----------
SELECT * FROM dbo.[Complaint_Status_History];
SELECT * FROM dbo.[Complaint_Status_History] WHERE [history_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Complaint_Status_History];
INSERT INTO dbo.[Complaint_Status_History] ([complaint_id], [previous_status], [new_status], [admin_response], [changed_by_user_id], [created_at])
VALUES (1, N'text', N'text', N'text', 1, GETDATE());
UPDATE dbo.[Complaint_Status_History]
SET [complaint_id] = 1,
    [previous_status] = N'text',
    [new_status] = N'text',
    [admin_response] = N'text',
    [changed_by_user_id] = 1,
    [created_at] = GETDATE()
WHERE [history_id] = 1;
DELETE FROM dbo.[Complaint_Status_History] WHERE [history_id] = 1;
*/

/* ---------- Course ----------
SELECT * FROM dbo.[Course];
SELECT * FROM dbo.[Course] WHERE [course_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Course];
INSERT INTO dbo.[Course] ([course_title], [admin_set_min_hourly_rate], [admin_set_max_hourly_rate], [has_lab_component], [standard_duration_weeks], [standard_classes_per_week], [is_programming], [visiting_min_hourly_rate], [visiting_max_hourly_rate], [non_visiting_min_hourly_rate], [non_visiting_max_hourly_rate])
VALUES (N'text', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1);
UPDATE dbo.[Course]
SET [course_title] = N'text',
    [admin_set_min_hourly_rate] = 1,
    [admin_set_max_hourly_rate] = 1,
    [has_lab_component] = 1,
    [standard_duration_weeks] = 1,
    [standard_classes_per_week] = 1,
    [is_programming] = 1,
    [visiting_min_hourly_rate] = 1,
    [visiting_max_hourly_rate] = 1,
    [non_visiting_min_hourly_rate] = 1,
    [non_visiting_max_hourly_rate] = 1
WHERE [course_id] = 1;
-- before deleting: rows in Assignment, Course_Code, Course_Topic, Feedback, LT_Room_Booking, Request, Request_Group, Student_Course_Fee, Student_Course_Content, Student_Course, Study_Group, Test_Mark, Tutor_Course, Tutor_Course_Rate, Tutor_Previous_Teacher may point to this row
DELETE FROM dbo.[Course] WHERE [course_id] = 1;
*/

/* ---------- Course_Code ----------
SELECT * FROM dbo.[Course_Code];
SELECT * FROM dbo.[Course_Code] WHERE [course_code_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Course_Code];
INSERT INTO dbo.[Course_Code] ([course_id], [institute], [course_code], [program], [description])
VALUES (1, N'text', N'text', N'text', N'text');
UPDATE dbo.[Course_Code]
SET [course_id] = 1,
    [institute] = N'text',
    [course_code] = N'text',
    [program] = N'text',
    [description] = N'text'
WHERE [course_code_id] = 1;
DELETE FROM dbo.[Course_Code] WHERE [course_code_id] = 1;
*/

/* ---------- Course_Leave_Settlement ----------
SELECT * FROM dbo.[Course_Leave_Settlement];
SELECT * FROM dbo.[Course_Leave_Settlement] WHERE [settlement_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Course_Leave_Settlement];
INSERT INTO dbo.[Course_Leave_Settlement] ([request_group_id], [fee_id], [student_id], [tutor_id], [course_id], [initiated_by_user_id], [initiated_by_role], [completed_class_count], [completed_hours], [hourly_rate], [payable_amount], [created_date])
VALUES (1, 1, 1, 1, 1, 1, N'text', 1, 1, 1, 1, GETDATE());
UPDATE dbo.[Course_Leave_Settlement]
SET [request_group_id] = 1,
    [fee_id] = 1,
    [student_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [initiated_by_user_id] = 1,
    [initiated_by_role] = N'text',
    [completed_class_count] = 1,
    [completed_hours] = 1,
    [hourly_rate] = 1,
    [payable_amount] = 1,
    [created_date] = GETDATE()
WHERE [settlement_id] = 1;
DELETE FROM dbo.[Course_Leave_Settlement] WHERE [settlement_id] = 1;
*/

/* ---------- Course_Plan_Session ----------
SELECT * FROM dbo.[Course_Plan_Session];
SELECT * FROM dbo.[Course_Plan_Session] WHERE [session_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Course_Plan_Session];
INSERT INTO dbo.[Course_Plan_Session] ([plan_id], [class_number], [week_number], [class_date], [start_time], [end_time], [status], [created_date])
VALUES (1, 1, 1, '2026-01-01', '10:00', '10:00', N'Missed', GETDATE());
UPDATE dbo.[Course_Plan_Session]
SET [plan_id] = 1,
    [class_number] = 1,
    [week_number] = 1,
    [class_date] = '2026-01-01',
    [start_time] = '10:00',
    [end_time] = '10:00',
    [status] = N'Missed',
    [created_date] = GETDATE()
WHERE [session_id] = 1;
DELETE FROM dbo.[Course_Plan_Session] WHERE [session_id] = 1;
*/

/* ---------- Course_Topic ----------
SELECT * FROM dbo.[Course_Topic];
SELECT * FROM dbo.[Course_Topic] WHERE [topic_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Course_Topic];
INSERT INTO dbo.[Course_Topic] ([course_id], [title], [sort_order], [created_date], [is_active])
VALUES (1, N'text', 1, GETDATE(), 1);
UPDATE dbo.[Course_Topic]
SET [course_id] = 1,
    [title] = N'text',
    [sort_order] = 1,
    [created_date] = GETDATE(),
    [is_active] = 1
WHERE [topic_id] = 1;
DELETE FROM dbo.[Course_Topic] WHERE [topic_id] = 1;
*/

/* ---------- Feedback ----------
SELECT * FROM dbo.[Feedback];
SELECT * FROM dbo.[Feedback] WHERE [feedback_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Feedback];
INSERT INTO dbo.[Feedback] ([student_id], [tutor_id], [course_id], [rating], [comment], [feedback_date], [feedback_by])
VALUES (1, 1, 1, 1, N'text', GETDATE(), N'text');
UPDATE dbo.[Feedback]
SET [student_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [rating] = 1,
    [comment] = N'text',
    [feedback_date] = GETDATE(),
    [feedback_by] = N'text'
WHERE [feedback_id] = 1;
DELETE FROM dbo.[Feedback] WHERE [feedback_id] = 1;
*/

/* ---------- LT_Room ----------
SELECT * FROM dbo.[LT_Room];
SELECT * FROM dbo.[LT_Room] WHERE [lt_room_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[LT_Room];
INSERT INTO dbo.[LT_Room] ([room_name], [capacity], [status], [created_date])
VALUES (N'text', 1, N'Inactive', GETDATE());
UPDATE dbo.[LT_Room]
SET [room_name] = N'text',
    [capacity] = 1,
    [status] = N'Inactive',
    [created_date] = GETDATE()
WHERE [lt_room_id] = 1;
-- before deleting: rows in LT_Room_Booking, LT_Room_Schedule may point to this row
DELETE FROM dbo.[LT_Room] WHERE [lt_room_id] = 1;
*/

/* ---------- LT_Room_Booking ----------
SELECT * FROM dbo.[LT_Room_Booking];
SELECT * FROM dbo.[LT_Room_Booking] WHERE [lt_booking_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[LT_Room_Booking];
INSERT INTO dbo.[LT_Room_Booking] ([lt_room_id], [tutor_id], [course_id], [study_group_id], [day], [start_time], [end_time], [class_date], [status], [created_date])
VALUES (1, 1, 1, 1, N'text', '10:00', '10:00', '2026-01-01', N'Completed', GETDATE());
UPDATE dbo.[LT_Room_Booking]
SET [lt_room_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [study_group_id] = 1,
    [day] = N'text',
    [start_time] = '10:00',
    [end_time] = '10:00',
    [class_date] = '2026-01-01',
    [status] = N'Completed',
    [created_date] = GETDATE()
WHERE [lt_booking_id] = 1;
DELETE FROM dbo.[LT_Room_Booking] WHERE [lt_booking_id] = 1;
*/

/* ---------- LT_Room_Schedule ----------
SELECT * FROM dbo.[LT_Room_Schedule];
SELECT * FROM dbo.[LT_Room_Schedule] WHERE [lt_schedule_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[LT_Room_Schedule];
INSERT INTO dbo.[LT_Room_Schedule] ([lt_room_id], [day], [time], [start_date], [end_date], [status], [created_date])
VALUES (1, N'text', N'text', '2026-01-01', '2026-01-01', N'Unavailable', GETDATE());
UPDATE dbo.[LT_Room_Schedule]
SET [lt_room_id] = 1,
    [day] = N'text',
    [time] = N'text',
    [start_date] = '2026-01-01',
    [end_date] = '2026-01-01',
    [status] = N'Unavailable',
    [created_date] = GETDATE()
WHERE [lt_schedule_id] = 1;
DELETE FROM dbo.[LT_Room_Schedule] WHERE [lt_schedule_id] = 1;
*/

/* ---------- Makeup_Room ----------
SELECT * FROM dbo.[Makeup_Room];
SELECT * FROM dbo.[Makeup_Room] WHERE [makeup_room_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Makeup_Room];
INSERT INTO dbo.[Makeup_Room] ([lt_room_id], [tutor_id], [course_id], [study_group_id], [student_id], [class_date], [start_time], [end_time])
VALUES (1, 1, 1, 1, 1, '2026-01-01', '10:00', '10:00');
UPDATE dbo.[Makeup_Room]
SET [lt_room_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [study_group_id] = 1,
    [student_id] = 1,
    [class_date] = '2026-01-01',
    [start_time] = '10:00',
    [end_time] = '10:00'
WHERE [makeup_room_id] = 1;
DELETE FROM dbo.[Makeup_Room] WHERE [makeup_room_id] = 1;
*/

/* ---------- Notification ----------
SELECT * FROM dbo.[Notification];
SELECT * FROM dbo.[Notification] WHERE [notification_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Notification];
INSERT INTO dbo.[Notification] ([user_id], [notification_type], [title], [message], [related_request_id], [is_read], [created_at], [read_at], [dedupe_key])
VALUES (1, N'text', N'text', N'text', 1, 1, GETDATE(), GETDATE(), N'text');
UPDATE dbo.[Notification]
SET [user_id] = 1,
    [notification_type] = N'text',
    [title] = N'text',
    [message] = N'text',
    [related_request_id] = 1,
    [is_read] = 1,
    [created_at] = GETDATE(),
    [read_at] = GETDATE(),
    [dedupe_key] = N'text'
WHERE [notification_id] = 1;
DELETE FROM dbo.[Notification] WHERE [notification_id] = 1;
*/

/* ---------- Payment ----------
SELECT * FROM dbo.[Payment];
SELECT * FROM dbo.[Payment] WHERE [payment_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Payment];
INSERT INTO dbo.[Payment] ([fee_id], [amount], [payment_type], [payment_date], [parent_status], [tutor_status], [remarks], [payment_status], [submitted_by_user_id], [transaction_reference], [payment_proof_path], [rejection_reason], [reviewed_at], [reviewed_by_tutor_id], [account_id], [paid_to_bank_name], [paid_to_account_holder], [paid_to_account_number], [group_fee_id])
VALUES (1, 1, N'text', GETDATE(), N'text', N'text', N'text', N'text', 1, N'text', N'text', N'text', GETDATE(), 1, 1, N'text', N'text', N'text', 1);
UPDATE dbo.[Payment]
SET [fee_id] = 1,
    [amount] = 1,
    [payment_type] = N'text',
    [payment_date] = GETDATE(),
    [parent_status] = N'text',
    [tutor_status] = N'text',
    [remarks] = N'text',
    [payment_status] = N'text',
    [submitted_by_user_id] = 1,
    [transaction_reference] = N'text',
    [payment_proof_path] = N'text',
    [rejection_reason] = N'text',
    [reviewed_at] = GETDATE(),
    [reviewed_by_tutor_id] = 1,
    [account_id] = 1,
    [paid_to_bank_name] = N'text',
    [paid_to_account_holder] = N'text',
    [paid_to_account_number] = N'text',
    [group_fee_id] = 1
WHERE [payment_id] = 1;
DELETE FROM dbo.[Payment] WHERE [payment_id] = 1;
*/

/* ---------- Payment_Admin_Audit ----------
SELECT * FROM dbo.[Payment_Admin_Audit];
SELECT * FROM dbo.[Payment_Admin_Audit] WHERE [audit_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Payment_Admin_Audit];
INSERT INTO dbo.[Payment_Admin_Audit] ([payment_id], [admin_user_id], [action], [previous_status], [new_status], [confirmation_reference], [note], [created_at])
VALUES (1, 1, N'text', N'text', N'text', N'text', N'text', GETDATE());
UPDATE dbo.[Payment_Admin_Audit]
SET [payment_id] = 1,
    [admin_user_id] = 1,
    [action] = N'text',
    [previous_status] = N'text',
    [new_status] = N'text',
    [confirmation_reference] = N'text',
    [note] = N'text',
    [created_at] = GETDATE()
WHERE [audit_id] = 1;
DELETE FROM dbo.[Payment_Admin_Audit] WHERE [audit_id] = 1;
*/

/* ---------- Programming_Language ----------
SELECT * FROM dbo.[Programming_Language];
SELECT * FROM dbo.[Programming_Language] WHERE [language_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Programming_Language];
INSERT INTO dbo.[Programming_Language] ([language_name], [status])
VALUES (N'text', 1);
UPDATE dbo.[Programming_Language]
SET [language_name] = N'text',
    [status] = 1
WHERE [language_id] = 1;
-- before deleting: rows in Student_Course, Tutor_Course_Programming_Language may point to this row
DELETE FROM dbo.[Programming_Language] WHERE [language_id] = 1;
*/

/* ---------- Request ----------
SELECT * FROM dbo.[Request];
SELECT * FROM dbo.[Request] WHERE [request_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Request];
INSERT INTO dbo.[Request] ([student_id], [tutor_id], [course_id], [request_date], [Status], [Time], [class_date], [day], [request_type], [parent_request_id], [learning_mode], [learning_duration], [learning_duration_unit], [request_group_id], [tutor_sequence], [response_deadline], [study_group_id], [original_class_date], [topic_covered], [is_present], [leave_status], [leave_reason], [attendance_status], [fee_multiplier], [attendance_remarks], [verification_status], [rejection_reason], [verified_date], [session_price], [group_fee_id])
VALUES (1, 1, 1, GETDATE(), N'text', N'text', '2026-01-01', N'text', N'text', 1, N'text', 1, N'text', 1, 1, GETDATE(), 1, '2026-01-01', N'text', 1, N'text', N'text', N'Excused', 1, N'text', N'text', N'text', GETDATE(), 1, 1);
UPDATE dbo.[Request]
SET [student_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [request_date] = GETDATE(),
    [Status] = N'text',
    [Time] = N'text',
    [class_date] = '2026-01-01',
    [day] = N'text',
    [request_type] = N'text',
    [parent_request_id] = 1,
    [learning_mode] = N'text',
    [learning_duration] = 1,
    [learning_duration_unit] = N'text',
    [request_group_id] = 1,
    [tutor_sequence] = 1,
    [response_deadline] = GETDATE(),
    [study_group_id] = 1,
    [original_class_date] = '2026-01-01',
    [topic_covered] = N'text',
    [is_present] = 1,
    [leave_status] = N'text',
    [leave_reason] = N'text',
    [attendance_status] = N'Excused',
    [fee_multiplier] = 1,
    [attendance_remarks] = N'text',
    [verification_status] = N'text',
    [rejection_reason] = N'text',
    [verified_date] = GETDATE(),
    [session_price] = 1,
    [group_fee_id] = 1
WHERE [request_id] = 1;
-- before deleting: rows in Request_Slot, Class_Reminder may point to this row
DELETE FROM dbo.[Request] WHERE [request_id] = 1;
*/

/* ---------- Request_Course_Plan ----------
SELECT * FROM dbo.[Request_Course_Plan];
SELECT * FROM dbo.[Request_Course_Plan] WHERE [plan_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Request_Course_Plan];
INSERT INTO dbo.[Request_Course_Plan] ([request_group_id], [original_duration_weeks], [original_classes_per_week], [requested_duration_weeks], [requested_classes_per_week], [total_classes], [plan_type], [start_date], [target_end_date], [status], [created_date], [tutor_remarks], [approved_date], [approved_by_tutor_id], [class_duration_minutes])
VALUES (1, 1, 1, 1, 1, 1, N'Accelerated', '2026-01-01', '2026-01-01', N'Left', GETDATE(), N'text', GETDATE(), 1, 1);
UPDATE dbo.[Request_Course_Plan]
SET [request_group_id] = 1,
    [original_duration_weeks] = 1,
    [original_classes_per_week] = 1,
    [requested_duration_weeks] = 1,
    [requested_classes_per_week] = 1,
    [total_classes] = 1,
    [plan_type] = N'Accelerated',
    [start_date] = '2026-01-01',
    [target_end_date] = '2026-01-01',
    [status] = N'Left',
    [created_date] = GETDATE(),
    [tutor_remarks] = N'text',
    [approved_date] = GETDATE(),
    [approved_by_tutor_id] = 1,
    [class_duration_minutes] = 1
WHERE [plan_id] = 1;
-- before deleting: rows in Course_Plan_Session may point to this row
DELETE FROM dbo.[Request_Course_Plan] WHERE [plan_id] = 1;
*/

/* ---------- Request_Group ----------
SELECT * FROM dbo.[Request_Group];
SELECT * FROM dbo.[Request_Group] WHERE [request_group_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Request_Group];
INSERT INTO dbo.[Request_Group] ([student_id], [course_id], [created_date], [status], [current_request_id])
VALUES (1, 1, GETDATE(), N'text', 1);
UPDATE dbo.[Request_Group]
SET [student_id] = 1,
    [course_id] = 1,
    [created_date] = GETDATE(),
    [status] = N'text',
    [current_request_id] = 1
WHERE [request_group_id] = 1;
-- before deleting: rows in Request, Request_Course_Plan, Request_Group_Slot may point to this row
DELETE FROM dbo.[Request_Group] WHERE [request_group_id] = 1;
*/

/* ---------- Request_Group_Slot ----------
SELECT * FROM dbo.[Request_Group_Slot];
SELECT * FROM dbo.[Request_Group_Slot] WHERE [slot_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Request_Group_Slot];
INSERT INTO dbo.[Request_Group_Slot] ([request_group_id], [day], [start_time], [end_time], [created_date])
VALUES (1, N'text', '10:00', '10:00', GETDATE());
UPDATE dbo.[Request_Group_Slot]
SET [request_group_id] = 1,
    [day] = N'text',
    [start_time] = '10:00',
    [end_time] = '10:00',
    [created_date] = GETDATE()
WHERE [slot_id] = 1;
DELETE FROM dbo.[Request_Group_Slot] WHERE [slot_id] = 1;
*/

/* ---------- Request_Slot ----------
SELECT * FROM dbo.[Request_Slot];
SELECT * FROM dbo.[Request_Slot] WHERE [request_slot_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Request_Slot];
INSERT INTO dbo.[Request_Slot] ([request_id], [day], [start_time], [end_time], [created_date])
VALUES (1, N'text', '10:00', '10:00', GETDATE());
UPDATE dbo.[Request_Slot]
SET [request_id] = 1,
    [day] = N'text',
    [start_time] = '10:00',
    [end_time] = '10:00',
    [created_date] = GETDATE()
WHERE [request_slot_id] = 1;
DELETE FROM dbo.[Request_Slot] WHERE [request_slot_id] = 1;
*/

/* ---------- Schedule ----------
SELECT * FROM dbo.[Schedule];
SELECT * FROM dbo.[Schedule] WHERE [schedule_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Schedule];
INSERT INTO dbo.[Schedule] ([tutor_id], [day], [time], [start_date], [end_date], [Type])
VALUES (1, N'text', N'text', '2026-01-01', '2026-01-01', N'text');
UPDATE dbo.[Schedule]
SET [tutor_id] = 1,
    [day] = N'text',
    [time] = N'text',
    [start_date] = '2026-01-01',
    [end_date] = '2026-01-01',
    [Type] = N'text'
WHERE [schedule_id] = 1;
DELETE FROM dbo.[Schedule] WHERE [schedule_id] = 1;
*/

/* ---------- Student ----------
SELECT * FROM dbo.[Student];
SELECT * FROM dbo.[Student] WHERE [student_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student];
INSERT INTO dbo.[Student] ([user_id], [status], [location], [Latitude], [Longitude], [Father_Cnic], [fee_responsibility])
VALUES (1, N'text', N'text', 1, 1, N'text', N'text');
UPDATE dbo.[Student]
SET [user_id] = 1,
    [status] = N'text',
    [location] = N'text',
    [Latitude] = 1,
    [Longitude] = 1,
    [Father_Cnic] = N'text',
    [fee_responsibility] = N'text'
WHERE [student_id] = 1;
-- before deleting: rows in Assignment, Feedback, Request, Request_Group, Student_Course_Fee, Student_Course_Content, Student_Course, Student_Friend, Student_Schedule, Study_Group, Study_Group_Invitation, Study_Group_Member, Study_Group_Attendance, Study_Group_Fee, Test_Mark, Tutor_Replacement_Request, Student_Favourite_Tutor may point to this row
DELETE FROM dbo.[Student] WHERE [student_id] = 1;
*/

/* ---------- Student_Course ----------
SELECT * FROM dbo.[Student_Course];
SELECT * FROM dbo.[Student_Course] WHERE [student_id] = 1 AND [course_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Course];
INSERT INTO dbo.[Student_Course] ([student_id], [course_id], [grade], [preferred_language_id], [selected_plan_type], [selected_duration_weeks], [selected_classes_per_week], [selected_total_classes])
VALUES (1, 1, N'text', 1, N'text', 1, 1, 1);
UPDATE dbo.[Student_Course]
SET [grade] = N'text',
    [preferred_language_id] = 1,
    [selected_plan_type] = N'text',
    [selected_duration_weeks] = 1,
    [selected_classes_per_week] = 1,
    [selected_total_classes] = 1
WHERE [student_id] = 1 AND [course_id] = 1;
DELETE FROM dbo.[Student_Course] WHERE [student_id] = 1 AND [course_id] = 1;
*/

/* ---------- Student_Course_Content ----------
SELECT * FROM dbo.[Student_Course_Content];
SELECT * FROM dbo.[Student_Course_Content] WHERE [content_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Course_Content];
INSERT INTO dbo.[Student_Course_Content] ([student_id], [course_id], [title], [file_name], [file_path], [description], [uploaded_date])
VALUES (1, 1, N'text', N'text', N'text', N'text', GETDATE());
UPDATE dbo.[Student_Course_Content]
SET [student_id] = 1,
    [course_id] = 1,
    [title] = N'text',
    [file_name] = N'text',
    [file_path] = N'text',
    [description] = N'text',
    [uploaded_date] = GETDATE()
WHERE [content_id] = 1;
DELETE FROM dbo.[Student_Course_Content] WHERE [content_id] = 1;
*/

/* ---------- Student_Course_Fee ----------
SELECT * FROM dbo.[Student_Course_Fee];
SELECT * FROM dbo.[Student_Course_Fee] WHERE [fee_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Course_Fee];
INSERT INTO dbo.[Student_Course_Fee] ([student_id], [tutor_id], [course_id], [total_fee], [created_date], [fee_responsibility])
VALUES (1, 1, 1, 1, GETDATE(), N'text');
UPDATE dbo.[Student_Course_Fee]
SET [student_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [total_fee] = 1,
    [created_date] = GETDATE(),
    [fee_responsibility] = N'text'
WHERE [fee_id] = 1;
-- before deleting: rows in Payment may point to this row
DELETE FROM dbo.[Student_Course_Fee] WHERE [fee_id] = 1;
*/

/* ---------- Student_Favourite_Tutor ----------
SELECT * FROM dbo.[Student_Favourite_Tutor];
SELECT * FROM dbo.[Student_Favourite_Tutor] WHERE [favourite_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Favourite_Tutor];
INSERT INTO dbo.[Student_Favourite_Tutor] ([student_id], [tutor_id], [created_date])
VALUES (1, 1, GETDATE());
UPDATE dbo.[Student_Favourite_Tutor]
SET [student_id] = 1,
    [tutor_id] = 1,
    [created_date] = GETDATE()
WHERE [favourite_id] = 1;
DELETE FROM dbo.[Student_Favourite_Tutor] WHERE [favourite_id] = 1;
*/

/* ---------- Student_Friend ----------
SELECT * FROM dbo.[Student_Friend];
SELECT * FROM dbo.[Student_Friend] WHERE [friendship_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Friend];
INSERT INTO dbo.[Student_Friend] ([student_id], [friend_student_id], [status], [requested_date], [accepted_date])
VALUES (1, 1, N'Blocked', GETDATE(), GETDATE());
UPDATE dbo.[Student_Friend]
SET [student_id] = 1,
    [friend_student_id] = 1,
    [status] = N'Blocked',
    [requested_date] = GETDATE(),
    [accepted_date] = GETDATE()
WHERE [friendship_id] = 1;
DELETE FROM dbo.[Student_Friend] WHERE [friendship_id] = 1;
*/

/* ---------- Student_Schedule ----------
SELECT * FROM dbo.[Student_Schedule];
SELECT * FROM dbo.[Student_Schedule] WHERE [schedule_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Student_Schedule];
INSERT INTO dbo.[Student_Schedule] ([student_id], [day], [time], [start_date], [end_date], [Type])
VALUES (1, N'text', N'text', '2026-01-01', '2026-01-01', N'text');
UPDATE dbo.[Student_Schedule]
SET [student_id] = 1,
    [day] = N'text',
    [time] = N'text',
    [start_date] = '2026-01-01',
    [end_date] = '2026-01-01',
    [Type] = N'text'
WHERE [schedule_id] = 1;
DELETE FROM dbo.[Student_Schedule] WHERE [schedule_id] = 1;
*/

/* ---------- Study_Group ----------
SELECT * FROM dbo.[Study_Group];
SELECT * FROM dbo.[Study_Group] WHERE [study_group_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Study_Group];
INSERT INTO dbo.[Study_Group] ([group_name], [created_by_student_id], [course_id], [tutor_id], [max_students], [status], [created_date])
VALUES (N'text', 1, 1, 1, 1, N'Cancelled', GETDATE());
UPDATE dbo.[Study_Group]
SET [group_name] = N'text',
    [created_by_student_id] = 1,
    [course_id] = 1,
    [tutor_id] = 1,
    [max_students] = 1,
    [status] = N'Cancelled',
    [created_date] = GETDATE()
WHERE [study_group_id] = 1;
-- before deleting: rows in LT_Room_Booking, Request, Study_Group_Member, Study_Group_Invitation, Study_Group_Attendance, Study_Group_Fee may point to this row
DELETE FROM dbo.[Study_Group] WHERE [study_group_id] = 1;
*/

/* ---------- Study_Group_Attendance ----------
SELECT * FROM dbo.[Study_Group_Attendance];
SELECT * FROM dbo.[Study_Group_Attendance] WHERE [attendance_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Study_Group_Attendance];
INSERT INTO dbo.[Study_Group_Attendance] ([study_group_id], [class_date], [class_time], [topic], [student_id], [is_present], [marked_date], [attendance_status], [attendance_remarks], [verification_status], [rejection_reason], [verified_date], [session_price], [group_fee_id])
VALUES (1, '2026-01-01', N'text', N'text', 1, 1, GETDATE(), N'Excused', N'text', N'text', N'text', GETDATE(), 1, 1);
UPDATE dbo.[Study_Group_Attendance]
SET [study_group_id] = 1,
    [class_date] = '2026-01-01',
    [class_time] = N'text',
    [topic] = N'text',
    [student_id] = 1,
    [is_present] = 1,
    [marked_date] = GETDATE(),
    [attendance_status] = N'Excused',
    [attendance_remarks] = N'text',
    [verification_status] = N'text',
    [rejection_reason] = N'text',
    [verified_date] = GETDATE(),
    [session_price] = 1,
    [group_fee_id] = 1
WHERE [attendance_id] = 1;
DELETE FROM dbo.[Study_Group_Attendance] WHERE [attendance_id] = 1;
*/

/* ---------- Study_Group_Fee ----------
SELECT * FROM dbo.[Study_Group_Fee];
SELECT * FROM dbo.[Study_Group_Fee] WHERE [group_fee_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Study_Group_Fee];
INSERT INTO dbo.[Study_Group_Fee] ([study_group_id], [student_id], [tutor_id], [course_id], [amount], [sessions], [created_date])
VALUES (1, 1, 1, 1, 1, 1, GETDATE());
UPDATE dbo.[Study_Group_Fee]
SET [study_group_id] = 1,
    [student_id] = 1,
    [tutor_id] = 1,
    [course_id] = 1,
    [amount] = 1,
    [sessions] = 1,
    [created_date] = GETDATE()
WHERE [group_fee_id] = 1;
DELETE FROM dbo.[Study_Group_Fee] WHERE [group_fee_id] = 1;
*/

/* ---------- Study_Group_Invitation ----------
SELECT * FROM dbo.[Study_Group_Invitation];
SELECT * FROM dbo.[Study_Group_Invitation] WHERE [invitation_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Study_Group_Invitation];
INSERT INTO dbo.[Study_Group_Invitation] ([study_group_id], [invited_student_id], [invited_by_student_id], [invitation_date], [status])
VALUES (1, 1, 1, GETDATE(), N'Rejected');
UPDATE dbo.[Study_Group_Invitation]
SET [study_group_id] = 1,
    [invited_student_id] = 1,
    [invited_by_student_id] = 1,
    [invitation_date] = GETDATE(),
    [status] = N'Rejected'
WHERE [invitation_id] = 1;
DELETE FROM dbo.[Study_Group_Invitation] WHERE [invitation_id] = 1;
*/

/* ---------- Study_Group_Member ----------
SELECT * FROM dbo.[Study_Group_Member];
SELECT * FROM dbo.[Study_Group_Member] WHERE [group_member_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Study_Group_Member];
INSERT INTO dbo.[Study_Group_Member] ([study_group_id], [student_id], [joined_date], [status])
VALUES (1, 1, GETDATE(), N'Removed');
UPDATE dbo.[Study_Group_Member]
SET [study_group_id] = 1,
    [student_id] = 1,
    [joined_date] = GETDATE(),
    [status] = N'Removed'
WHERE [group_member_id] = 1;
DELETE FROM dbo.[Study_Group_Member] WHERE [group_member_id] = 1;
*/

/* ---------- Test_Mark ----------
SELECT * FROM dbo.[Test_Mark];
SELECT * FROM dbo.[Test_Mark] WHERE [test_mark_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Test_Mark];
INSERT INTO dbo.[Test_Mark] ([tutor_id], [student_id], [course_id], [title], [topic], [obtained], [total], [test_date], [created_date])
VALUES (1, 1, 1, N'text', N'text', 1, 1, '2026-01-01', GETDATE());
UPDATE dbo.[Test_Mark]
SET [tutor_id] = 1,
    [student_id] = 1,
    [course_id] = 1,
    [title] = N'text',
    [topic] = N'text',
    [obtained] = 1,
    [total] = 1,
    [test_date] = '2026-01-01',
    [created_date] = GETDATE()
WHERE [test_mark_id] = 1;
DELETE FROM dbo.[Test_Mark] WHERE [test_mark_id] = 1;
*/

/* ---------- Tutor ----------
SELECT * FROM dbo.[Tutor];
SELECT * FROM dbo.[Tutor] WHERE [tutor_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor];
INSERT INTO dbo.[Tutor] ([user_id], [qualification], [experience], [location], [radius], [status], [Latitude], [Longitude], [teaching_mode], [teach_outside_radius], [maximum_extended_radius])
VALUES (1, N'text', 1, N'text', 1, N'text', 1, 1, N'text', 1, 1);
UPDATE dbo.[Tutor]
SET [user_id] = 1,
    [qualification] = N'text',
    [experience] = 1,
    [location] = N'text',
    [radius] = 1,
    [status] = N'text',
    [Latitude] = 1,
    [Longitude] = 1,
    [teaching_mode] = N'text',
    [teach_outside_radius] = 1,
    [maximum_extended_radius] = 1
WHERE [tutor_id] = 1;
-- before deleting: rows in Assignment, Feedback, LT_Room_Booking, Request, Request_Course_Plan, Schedule, Student_Course_Fee, Study_Group, Study_Group_Fee, Test_Mark, Tutor_Course, Tutor_Course_Rate, Tutor_Previous_Teacher, Tutor_Replacement_Request, Student_Favourite_Tutor, Tutor_Payment_Account may point to this row
DELETE FROM dbo.[Tutor] WHERE [tutor_id] = 1;
*/

/* ---------- Tutor_Course ----------
SELECT * FROM dbo.[Tutor_Course];
SELECT * FROM dbo.[Tutor_Course] WHERE [tutor_id] = 1 AND [course_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Course];
INSERT INTO dbo.[Tutor_Course] ([tutor_id], [course_id], [grade], [is_completed], [completed_date], [institute], [lab_completed], [grade_verification_status], [verified_by], [verified_date], [verification_remarks])
VALUES (1, 1, N'text', 1, GETDATE(), N'text', 1, N'Rejected', 1, GETDATE(), N'text');
UPDATE dbo.[Tutor_Course]
SET [grade] = N'text',
    [is_completed] = 1,
    [completed_date] = GETDATE(),
    [institute] = N'text',
    [lab_completed] = 1,
    [grade_verification_status] = N'Rejected',
    [verified_by] = 1,
    [verified_date] = GETDATE(),
    [verification_remarks] = N'text'
WHERE [tutor_id] = 1 AND [course_id] = 1;
-- before deleting: rows in Tutor_Course_Evidence, Tutor_Course_Programming_Language may point to this row
DELETE FROM dbo.[Tutor_Course] WHERE [tutor_id] = 1 AND [course_id] = 1;
*/

/* ---------- Tutor_Course_Evidence ----------
SELECT * FROM dbo.[Tutor_Course_Evidence];
SELECT * FROM dbo.[Tutor_Course_Evidence] WHERE [evidence_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Course_Evidence];
INSERT INTO dbo.[Tutor_Course_Evidence] ([tutor_id], [course_id], [evidence_type], [file_name], [file_path], [uploaded_date], [verification_status], [verified_by], [verified_date], [remarks])
VALUES (1, 1, N'Other', N'text', N'text', GETDATE(), N'Rejected', 1, GETDATE(), N'text');
UPDATE dbo.[Tutor_Course_Evidence]
SET [tutor_id] = 1,
    [course_id] = 1,
    [evidence_type] = N'Other',
    [file_name] = N'text',
    [file_path] = N'text',
    [uploaded_date] = GETDATE(),
    [verification_status] = N'Rejected',
    [verified_by] = 1,
    [verified_date] = GETDATE(),
    [remarks] = N'text'
WHERE [evidence_id] = 1;
DELETE FROM dbo.[Tutor_Course_Evidence] WHERE [evidence_id] = 1;
*/

/* ---------- Tutor_Course_Programming_Language ----------
SELECT * FROM dbo.[Tutor_Course_Programming_Language];
SELECT * FROM dbo.[Tutor_Course_Programming_Language] WHERE [tutor_id] = 1 AND [course_id] = 1 AND [language_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Course_Programming_Language];
INSERT INTO dbo.[Tutor_Course_Programming_Language] ([tutor_id], [course_id], [language_id])
VALUES (1, 1, 1);
DELETE FROM dbo.[Tutor_Course_Programming_Language] WHERE [tutor_id] = 1 AND [course_id] = 1 AND [language_id] = 1;
*/

/* ---------- Tutor_Course_Rate ----------
SELECT * FROM dbo.[Tutor_Course_Rate];
SELECT * FROM dbo.[Tutor_Course_Rate] WHERE [rate_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Course_Rate];
INSERT INTO dbo.[Tutor_Course_Rate] ([tutor_id], [course_id], [hourly_rate], [admin_set_min_hourly_rate], [admin_set_max_hourly_rate])
VALUES (1, 1, 1, 1, 1);
UPDATE dbo.[Tutor_Course_Rate]
SET [tutor_id] = 1,
    [course_id] = 1,
    [hourly_rate] = 1,
    [admin_set_min_hourly_rate] = 1,
    [admin_set_max_hourly_rate] = 1
WHERE [rate_id] = 1;
DELETE FROM dbo.[Tutor_Course_Rate] WHERE [rate_id] = 1;
*/

/* ---------- Tutor_Payment_Account ----------
SELECT * FROM dbo.[Tutor_Payment_Account];
SELECT * FROM dbo.[Tutor_Payment_Account] WHERE [account_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Payment_Account];
INSERT INTO dbo.[Tutor_Payment_Account] ([tutor_id], [bank_name], [account_holder_name], [account_number], [account_type], [is_active], [created_at], [updated_at])
VALUES (1, N'text', N'text', N'text', N'text', 1, GETDATE(), GETDATE());
UPDATE dbo.[Tutor_Payment_Account]
SET [tutor_id] = 1,
    [bank_name] = N'text',
    [account_holder_name] = N'text',
    [account_number] = N'text',
    [account_type] = N'text',
    [is_active] = 1,
    [created_at] = GETDATE(),
    [updated_at] = GETDATE()
WHERE [account_id] = 1;
DELETE FROM dbo.[Tutor_Payment_Account] WHERE [account_id] = 1;
*/

/* ---------- Tutor_Previous_Teacher ----------
SELECT * FROM dbo.[Tutor_Previous_Teacher];
SELECT * FROM dbo.[Tutor_Previous_Teacher] WHERE [previous_teacher_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Previous_Teacher];
INSERT INTO dbo.[Tutor_Previous_Teacher] ([tutor_id], [teacher_name], [institute], [course_id], [study_year], [description], [created_date])
VALUES (1, N'text', N'text', 1, 1, N'text', GETDATE());
UPDATE dbo.[Tutor_Previous_Teacher]
SET [tutor_id] = 1,
    [teacher_name] = N'text',
    [institute] = N'text',
    [course_id] = 1,
    [study_year] = 1,
    [description] = N'text',
    [created_date] = GETDATE()
WHERE [previous_teacher_id] = 1;
DELETE FROM dbo.[Tutor_Previous_Teacher] WHERE [previous_teacher_id] = 1;
*/

/* ---------- Tutor_Replacement_Request ----------
SELECT * FROM dbo.[Tutor_Replacement_Request];
SELECT * FROM dbo.[Tutor_Replacement_Request] WHERE [replacement_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Replacement_Request];
INSERT INTO dbo.[Tutor_Replacement_Request] ([student_id], [course_id], [request_group_id], [current_tutor_id], [preferred_tutor_id], [assigned_tutor_id], [reason], [description], [status], [admin_remarks], [tutor_reject_reason], [completed_classes], [transferred_classes], [settled_fee], [previous_rate], [new_rate], [request_date], [transfer_date])
VALUES (1, 1, 1, 1, 1, 1, N'text', N'text', N'text', N'text', N'text', 1, 1, 1, 1, 1, GETDATE(), GETDATE());
UPDATE dbo.[Tutor_Replacement_Request]
SET [student_id] = 1,
    [course_id] = 1,
    [request_group_id] = 1,
    [current_tutor_id] = 1,
    [preferred_tutor_id] = 1,
    [assigned_tutor_id] = 1,
    [reason] = N'text',
    [description] = N'text',
    [status] = N'text',
    [admin_remarks] = N'text',
    [tutor_reject_reason] = N'text',
    [completed_classes] = 1,
    [transferred_classes] = 1,
    [settled_fee] = 1,
    [previous_rate] = 1,
    [new_rate] = 1,
    [request_date] = GETDATE(),
    [transfer_date] = GETDATE()
WHERE [replacement_id] = 1;
-- before deleting: rows in Tutor_Replacement_Transfer may point to this row
DELETE FROM dbo.[Tutor_Replacement_Request] WHERE [replacement_id] = 1;
*/

/* ---------- Tutor_Replacement_Transfer ----------
SELECT * FROM dbo.[Tutor_Replacement_Transfer];
SELECT * FROM dbo.[Tutor_Replacement_Transfer] WHERE [transfer_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Tutor_Replacement_Transfer];
INSERT INTO dbo.[Tutor_Replacement_Transfer] ([replacement_id], [request_id], [from_tutor_id], [to_tutor_id], [transferred_at])
VALUES (1, 1, 1, 1, GETDATE());
UPDATE dbo.[Tutor_Replacement_Transfer]
SET [replacement_id] = 1,
    [request_id] = 1,
    [from_tutor_id] = 1,
    [to_tutor_id] = 1,
    [transferred_at] = GETDATE()
WHERE [transfer_id] = 1;
DELETE FROM dbo.[Tutor_Replacement_Transfer] WHERE [transfer_id] = 1;
*/

/* ---------- Users ----------
SELECT * FROM dbo.[Users];
SELECT * FROM dbo.[Users] WHERE [user_id] = 1;
SELECT COUNT(*) AS total FROM dbo.[Users];
INSERT INTO dbo.[Users] ([full_name], [email], [phone], [cnic], [password], [role])
VALUES (N'text', N'text', N'text', N'text', N'text', N'Parent');
UPDATE dbo.[Users]
SET [full_name] = N'text',
    [email] = N'text',
    [phone] = N'text',
    [cnic] = N'text',
    [password] = N'text',
    [role] = N'Parent'
WHERE [user_id] = 1;
-- before deleting: rows in Account_Restore_Request, Complaint, Student, Tutor, Tutor_Course_Evidence, Tutor_Course, Notification may point to this row
DELETE FROM dbo.[Users] WHERE [user_id] = 1;
*/

-- ==========================================================================
-- PART 6 - USEFUL REPORT QUERIES
-- ==========================================================================
/* 1. All users and how many per role */
/*
SELECT user_id, full_name, email, phone, role FROM dbo.Users ORDER BY role, full_name;
SELECT role, COUNT(*) AS total FROM dbo.Users GROUP BY role;
*/

/* 2. Students with their courses and grade */
/*
SELECT u.full_name AS student, c.course_title, sc.grade
FROM dbo.Student_Course sc
JOIN dbo.Student s ON s.student_id = sc.student_id
JOIN dbo.Users u   ON u.user_id = s.user_id
JOIN dbo.Course c  ON c.course_id = sc.course_id
ORDER BY u.full_name, c.course_title;
*/

/* 3. Tutors with their courses and hourly rate */
/*
SELECT u.full_name AS tutor, t.teaching_mode, t.status, c.course_title, r.hourly_rate
FROM dbo.Tutor t
JOIN dbo.Users u ON u.user_id = t.user_id
JOIN dbo.Tutor_Course tc ON tc.tutor_id = t.tutor_id
JOIN dbo.Course c ON c.course_id = tc.course_id
LEFT JOIN dbo.Tutor_Course_Rate r ON r.tutor_id = t.tutor_id AND r.course_id = tc.course_id
ORDER BY u.full_name, c.course_title;
*/

/* 4. Classes with student, tutor, attendance */
/*
SELECT r.request_id, su.full_name AS student, tu.full_name AS tutor, c.course_title,
       r.class_date, r.[Time], r.[Status], r.is_present, r.attendance_status, r.topic_covered
FROM dbo.Request r
JOIN dbo.Student s ON s.student_id = r.student_id
JOIN dbo.Users su  ON su.user_id = s.user_id
JOIN dbo.Tutor t   ON t.tutor_id = r.tutor_id
JOIN dbo.Users tu  ON tu.user_id = t.user_id
JOIN dbo.Course c  ON c.course_id = r.course_id
ORDER BY r.class_date DESC;
*/

/* 5. Attendance percentage of each student per course (Excused classes are left out) */
/*
SELECT u.full_name AS student, c.course_title,
       COUNT(*) AS classes,
       SUM(CASE WHEN r.is_present = 1 THEN 1 ELSE 0 END) AS present,
       CAST(100.0 * SUM(CASE WHEN r.is_present = 1 THEN 1 ELSE 0 END) / COUNT(*) AS DECIMAL(5,1)) AS percentage
FROM dbo.Request r
JOIN dbo.Student s ON s.student_id = r.student_id
JOIN dbo.Users u   ON u.user_id = s.user_id
JOIN dbo.Course c  ON c.course_id = r.course_id
WHERE r.is_present IS NOT NULL AND ISNULL(r.attendance_status, '') <> 'Excused'
GROUP BY u.full_name, c.course_title
ORDER BY percentage;
*/

/* 6. Course fees: total, paid, remaining */
/*
SELECT f.fee_id, u.full_name AS student, c.course_title, f.total_fee,
       ISNULL(SUM(p.amount), 0) AS paid, f.total_fee - ISNULL(SUM(p.amount), 0) AS remaining
FROM dbo.Student_Course_Fee f
JOIN dbo.Student s ON s.student_id = f.student_id
JOIN dbo.Users u   ON u.user_id = s.user_id
JOIN dbo.Course c  ON c.course_id = f.course_id
LEFT JOIN dbo.Payment p ON p.fee_id = f.fee_id AND (p.payment_status = 'Accepted' OR p.tutor_status = 'Received')
GROUP BY f.fee_id, u.full_name, c.course_title, f.total_fee
ORDER BY remaining DESC;
*/

/* 7. Payments waiting for the tutor */
/*
SELECT * FROM dbo.Payment WHERE payment_status = 'Pending' AND tutor_status = 'Pending' ORDER BY payment_date;
*/

/* 8. Study groups with members */
/*
SELECT g.study_group_id, g.group_name, g.status, c.course_title, u.full_name AS member, m.status AS member_status, m.joined_date
FROM dbo.Study_Group g
JOIN dbo.Course c ON c.course_id = g.course_id
JOIN dbo.Study_Group_Member m ON m.study_group_id = g.study_group_id
JOIN dbo.Student s ON s.student_id = m.student_id
JOIN dbo.Users u   ON u.user_id = s.user_id
ORDER BY g.group_name, u.full_name;
*/

/* 9. Study group fees and what has been paid */
/*
SELECT f.group_fee_id, g.group_name, u.full_name AS student, f.sessions, f.amount, ISNULL(SUM(p.amount), 0) AS paid
FROM dbo.Study_Group_Fee f
JOIN dbo.Study_Group g ON g.study_group_id = f.study_group_id
JOIN dbo.Student s ON s.student_id = f.student_id
JOIN dbo.Users u   ON u.user_id = s.user_id
LEFT JOIN dbo.Payment p ON p.group_fee_id = f.group_fee_id AND (p.payment_status = 'Accepted' OR p.tutor_status = 'Received')
GROUP BY f.group_fee_id, g.group_name, u.full_name, f.sessions, f.amount;
*/

/* 10. Average rating of tutors */
/*
SELECT u.full_name AS tutor, COUNT(*) AS reviews, CAST(AVG(1.0 * f.rating) AS DECIMAL(3,2)) AS rating
FROM dbo.Feedback f
JOIN dbo.Tutor t ON t.tutor_id = f.tutor_id
JOIN dbo.Users u ON u.user_id = t.user_id
WHERE f.feedback_by = 'Student'
GROUP BY u.full_name
ORDER BY rating DESC;
*/

/* 11. Open complaints */
/*
SELECT c.complaint_id, u.full_name, u.role, c.subject, c.message, c.status, c.created_date
FROM dbo.Complaint c JOIN dbo.Users u ON u.user_id = c.user_id
WHERE c.resolved_date IS NULL
ORDER BY c.created_date DESC;
*/

-- ==========================================================================
-- PART 7 - MAINTENANCE
-- ==========================================================================
/* Backup (keeps the DATA too) */
/*
BACKUP DATABASE [HouseofTutor] TO DISK = N'C:\Users\Public\HouseofTutor.bak' WITH INIT, COPY_ONLY;
*/
/* Restore (REPLACES the current database) */
/*
USE master;
ALTER DATABASE [HouseofTutor] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
RESTORE DATABASE [HouseofTutor] FROM DISK = N'C:\Users\Public\HouseofTutor.bak' WITH REPLACE;
ALTER DATABASE [HouseofTutor] SET MULTI_USER;
*/
/* Row count of every table */
/*
SELECT t.name AS table_name, SUM(p.rows) AS total_rows
FROM sys.tables t JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0, 1)
GROUP BY t.name ORDER BY t.name;
*/
/* Columns of every table */
/*
SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS ORDER BY TABLE_NAME, ORDINAL_POSITION;
*/
/* Which table points to which */
/*
SELECT OBJECT_NAME(parent_object_id) AS child_table, name AS foreign_key, OBJECT_NAME(referenced_object_id) AS parent_table
FROM sys.foreign_keys ORDER BY child_table;
*/
/* Add / change / remove a column or a table (examples) */
/*
ALTER TABLE dbo.Course ADD example_column NVARCHAR(100) NULL;
ALTER TABLE dbo.Course ALTER COLUMN example_column NVARCHAR(200) NULL;
ALTER TABLE dbo.Course DROP COLUMN example_column;
CREATE TABLE dbo.Example (id INT IDENTITY(1,1) PRIMARY KEY, name NVARCHAR(50) NOT NULL);
TRUNCATE TABLE dbo.Example;   -- removes all rows
DROP TABLE dbo.Example;       -- removes the table
*/
