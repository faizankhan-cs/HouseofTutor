-- [FRIEND-B4] rollback
SET QUOTED_IDENTIFIER ON;
GO
DROP TABLE IF EXISTS Class_Cancellation_Request;
DROP TABLE IF EXISTS Course_Leave_Settlement;
GO
UPDATE Request_Course_Plan SET status = 'Rejected' WHERE status = 'Left';
ALTER TABLE Request_Course_Plan DROP CONSTRAINT IF EXISTS CK_Plan_Status;
ALTER TABLE Request_Course_Plan WITH CHECK ADD CONSTRAINT CK_Plan_Status
    CHECK (status IN ('Pending','Approved','Rejected','Active','Completed'));
GO
