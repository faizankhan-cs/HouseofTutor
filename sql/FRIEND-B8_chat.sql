-- [FRIEND-B8] chat messages (safe to run twice)
IF OBJECT_ID('Chat_Message') IS NULL
CREATE TABLE Chat_Message (
    message_id bigint IDENTITY PRIMARY KEY,
    student_id int NOT NULL,
    tutor_id int NOT NULL,
    sender_user_id int NOT NULL,
    receiver_user_id int NOT NULL,
    related_request_id int NULL,
    message_text nvarchar(2000) NOT NULL,
    sent_at datetime2(3) NOT NULL,
    is_read bit NOT NULL DEFAULT 0,
    read_at datetime2(3) NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Chat_Pair')
CREATE INDEX IX_Chat_Pair ON Chat_Message(student_id, tutor_id, sent_at);
GO
