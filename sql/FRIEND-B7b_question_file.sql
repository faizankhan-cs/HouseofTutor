-- Optional question file of an assessment (additive, safe to run twice)
IF COL_LENGTH('dbo.Assessment', 'question_file_stored') IS NULL
    ALTER TABLE dbo.Assessment ADD question_file_stored NVARCHAR(100) NULL;
IF COL_LENGTH('dbo.Assessment', 'question_file_name') IS NULL
    ALTER TABLE dbo.Assessment ADD question_file_name NVARCHAR(200) NULL;
