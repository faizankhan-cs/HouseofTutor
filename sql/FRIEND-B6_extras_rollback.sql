-- [FRIEND-B6] rollback
DROP TABLE IF EXISTS Makeup_Room;
DROP TABLE IF EXISTS Complaint_Status_History;
GO
UPDATE Complaint SET status = 'Open' WHERE status = 'InReview';
UPDATE Complaint SET status = 'Resolved' WHERE status = 'Rejected';
ALTER TABLE Complaint DROP CONSTRAINT IF EXISTS CK_Complaint_Status;
ALTER TABLE Complaint WITH CHECK ADD CONSTRAINT CK_Complaint_Status CHECK (status IN ('Open','Resolved'));
GO
