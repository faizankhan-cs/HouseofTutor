ALTER TABLE dbo.Payment DROP COLUMN group_fee_id;
ALTER TABLE dbo.Request DROP COLUMN session_price, group_fee_id;
ALTER TABLE dbo.Study_Group_Attendance DROP COLUMN session_price, group_fee_id;
DROP TABLE dbo.Study_Group_Fee;
