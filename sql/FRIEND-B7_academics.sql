-- [FRIEND-B7] assessments and academic settings (safe to run twice)
SET QUOTED_IDENTIFIER ON;
GO
IF OBJECT_ID('Assessment') IS NULL
CREATE TABLE Assessment (
    assessment_id int IDENTITY PRIMARY KEY,
    tutor_id int NOT NULL,
    course_id int NOT NULL,
    study_group_id int NULL,
    assessment_type varchar(20) NOT NULL,
    title nvarchar(150) NOT NULL,
    description nvarchar(1000) NULL,
    instructions nvarchar(2000) NULL,
    total_marks decimal(7,2) NOT NULL CHECK (total_marks > 0),
    passing_marks decimal(7,2) NOT NULL,
    assessment_date date NOT NULL,
    submission_deadline datetime2(0) NULL,
    status varchar(10) NOT NULL CHECK (status IN ('Draft','Published','Closed')),
    retake_of_assessment_id int NULL,
    created_at datetime2(0) NOT NULL,
    updated_at datetime2(0) NULL,
    published_at datetime2(0) NULL,
    closed_at datetime2(0) NULL
);
GO
IF OBJECT_ID('Assessment_Topic') IS NULL
CREATE TABLE Assessment_Topic (
    assessment_id int NOT NULL REFERENCES Assessment(assessment_id) ON DELETE CASCADE,
    topic_id int NOT NULL,
    PRIMARY KEY (assessment_id, topic_id)
);
GO
IF OBJECT_ID('Assessment_Student') IS NULL
CREATE TABLE Assessment_Student (
    assessment_student_id int IDENTITY PRIMARY KEY,
    assessment_id int NOT NULL REFERENCES Assessment(assessment_id),
    student_id int NOT NULL,
    obtained_marks decimal(7,2) NULL,
    is_absent bit NOT NULL DEFAULT 0,
    feedback nvarchar(2000) NULL,
    submitted_at datetime2(0) NULL,
    is_late bit NOT NULL DEFAULT 0,
    resubmission_until datetime2(0) NULL,
    reviewed_at datetime2(0) NULL,
    marked_at datetime2(0) NULL,
    result_published_at datetime2(0) NULL,
    row_version rowversion,
    UNIQUE (assessment_id, student_id)
);
GO
IF OBJECT_ID('Assessment_Submission_File') IS NULL
CREATE TABLE Assessment_Submission_File (
    file_id int IDENTITY PRIMARY KEY,
    assessment_student_id int NOT NULL REFERENCES Assessment_Student(assessment_student_id),
    original_name nvarchar(255) NOT NULL,
    stored_name varchar(100) NOT NULL,
    content_type varchar(100) NOT NULL,
    size_bytes bigint NOT NULL,
    uploaded_at datetime2(0) NOT NULL,
    is_current bit NOT NULL
);
GO
IF OBJECT_ID('Assessment_Mark_Correction') IS NULL
CREATE TABLE Assessment_Mark_Correction (
    correction_id int IDENTITY PRIMARY KEY,
    assessment_student_id int NOT NULL REFERENCES Assessment_Student(assessment_student_id),
    old_marks decimal(7,2) NULL,
    old_is_absent bit NOT NULL,
    new_marks decimal(7,2) NULL,
    new_is_absent bit NOT NULL,
    reason nvarchar(500) NOT NULL,
    corrected_by_tutor_id int NOT NULL,
    corrected_at datetime2(0) NOT NULL
);
GO
IF OBJECT_ID('Academic_Setting') IS NULL
CREATE TABLE Academic_Setting (
    setting_id tinyint PRIMARY KEY,
    weak_threshold decimal(5,2) NOT NULL,
    strong_threshold decimal(5,2) NOT NULL,
    trend_margin decimal(5,2) NOT NULL,
    deadline_reminder_hours int NOT NULL,
    retake_policy varchar(10) NOT NULL,
    updated_by_user_id int NULL,
    updated_at datetime2(0) NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM Academic_Setting)
INSERT INTO Academic_Setting (setting_id, weak_threshold, strong_threshold, trend_margin, deadline_reminder_hours, retake_policy)
VALUES (1, 50, 75, 5, 24, 'Latest');
GO
