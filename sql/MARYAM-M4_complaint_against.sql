-- [MARYAM-M4] a complaint can be against a specific tutor / student (old rows stay as they are)
IF COL_LENGTH('Complaint', 'accused_user_id') IS NULL
    ALTER TABLE Complaint ADD accused_user_id INT NULL CONSTRAINT FK_Complaint_Accused REFERENCES Users(user_id),
                                related_request_id INT NULL,
                                reason VARCHAR(60) NULL,
                                other_reason VARCHAR(200) NULL;
