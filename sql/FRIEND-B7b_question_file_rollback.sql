-- Removes the question file columns (run with the old backend)
IF COL_LENGTH('dbo.Assessment', 'question_file_stored') IS NOT NULL
    ALTER TABLE dbo.Assessment DROP COLUMN question_file_stored;
IF COL_LENGTH('dbo.Assessment', 'question_file_name') IS NOT NULL
    ALTER TABLE dbo.Assessment DROP COLUMN question_file_name;
