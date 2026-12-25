-- [FRIEND-B1] Favourite tutors. Safe to run more than once.
IF OBJECT_ID('dbo.Student_Favourite_Tutor') IS NULL
BEGIN
    CREATE TABLE dbo.Student_Favourite_Tutor
    (
        favourite_id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Student_Favourite_Tutor PRIMARY KEY,
        student_id   INT NOT NULL CONSTRAINT FK_Favourite_Student REFERENCES dbo.Student(student_id),
        tutor_id     INT NOT NULL CONSTRAINT FK_Favourite_Tutor REFERENCES dbo.Tutor(tutor_id),
        created_date DATETIME NOT NULL CONSTRAINT DF_Favourite_Created DEFAULT (GETDATE()),
        CONSTRAINT UQ_Favourite_Student_Tutor UNIQUE (student_id, tutor_id)
    );
END
