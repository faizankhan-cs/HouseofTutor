ALTER TABLE Complaint DROP CONSTRAINT FK_Complaint_Accused;
ALTER TABLE Complaint DROP COLUMN accused_user_id, related_request_id, reason, other_reason;
