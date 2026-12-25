-- [MARYAM-M6] visiting tutors can opt in to teach beyond their radius at double fee (off by default)
IF COL_LENGTH('Tutor', 'teach_outside_radius') IS NULL
    ALTER TABLE Tutor ADD teach_outside_radius BIT NOT NULL CONSTRAINT DF_Tutor_teach_outside_radius DEFAULT 0,
                          maximum_extended_radius FLOAT NULL;
IF COL_LENGTH('Request', 'fee_multiplier') IS NULL
    ALTER TABLE Request ADD fee_multiplier DECIMAL(4,2) NULL;
