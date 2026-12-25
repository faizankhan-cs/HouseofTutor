ALTER TABLE Tutor DROP CONSTRAINT DF_Tutor_teach_outside_radius;
ALTER TABLE Tutor DROP COLUMN teach_outside_radius, maximum_extended_radius;
ALTER TABLE Request DROP COLUMN fee_multiplier;
