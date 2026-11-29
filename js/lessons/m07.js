// Module 07 · Database Design & Normalization (detailed, MySQL 8)
export default {
'er-modeling': {
  min: 16,
  learn: ['Identify entities, attributes and relationships from requirements', 'Model one-to-one, one-to-many and many-to-many relationships', 'Resolve many-to-many with a junction table', 'Read cardinality and optionality in ER diagrams (crow’s foot)', 'Turn an ER model into MySQL tables with keys', 'Avoid common modelling mistakes'],
  met: ['Entities', 'Relationships', 'Junction tables', 'Ambiguities left'],
  nodes: {
    req: { k: 'doc', x: 130, y: 90, l: 'Requirements', i: 'doc', sub: 'school course platform', w: 210 },
    student: { k: 'db', x: 420, y: 90, l: 'students', i: 'user', sub: 'id, name, email', w: 180 },
    course: { k: 'db', x: 820, y: 90, l: 'courses', i: 'layers', sub: 'id, title, teacher_id', w: 200 },
    enroll: { k: 'db', x: 620, y: 260, l: 'enrollments', i: 'link', sub: 'student_id, course_id, grade', w: 230 },
    teacher: { k: 'db', x: 820, y: 400, l: 'teachers', i: 'user', sub: 'id, name', w: 170 },
    profile: { k: 'db', x: 420, y: 400, l: 'student_profiles', i: 'doc', sub: '1:1 with students', w: 210 },
    note: { k: 'text', x: 180, y: 300, w: 300, l: 'MODEL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Requirements', h: 'From a paragraph to a model',
      p: ['A school wants an online course platform: “Students enrol in many courses; each course has many students. Each course is taught by one teacher, and a teacher can teach several courses. We record a grade per student per course. Each student has one optional profile with a bio and photo.”', 'Before writing any CREATE TABLE, we turn this paragraph into an **entity-relationship (ER) model**: the things we store, their attributes, and how they relate, including how many of each side can participate.'],
      c: ['key', 'Design on paper first: entities, attributes, relationships, cardinalities. Tables follow.'],
      show: ['req', 'note'], o: { note: { t: 'Nouns → entities: student, course, teacher, grade?, profile. Verbs → relationships: enrols in, teaches.' } }, m: ['?', '?', '0', '!many'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Entities and attributes',
      p: ['An **entity** is a thing with its own identity that we store many of: Student, Course, Teacher. Each becomes a table with a primary key. **Attributes** describe it: a student’s name and email, a course’s title. Ask of each candidate attribute: does it describe this entity alone, or a relationship between entities?', '“Grade” is the key insight: it does not describe a student (a student has many grades) nor a course (a course has many grades). It describes the **pair** (student, course), so it belongs to the relationship.'],
      c: ['tip', 'If an attribute needs two entities to be meaningful, it belongs to the relationship between them.'],
      add: ['student', 'course', 'teacher'], o: { note: { t: 'students(id, name, email) · courses(id, title) · teachers(id, name) · grade → belongs to (student, course)' } }, m: ['+3', '?', '0', 'many'] },
    { tag: 'CONCEPT', n: 'One-to-many', h: 'One-to-many: the foreign key goes on the “many” side',
      p: ['“Each course is taught by one teacher; a teacher teaches many courses”: a **one-to-many** relationship. Implement it with a foreign key on the **many** side: `courses.teacher_id → teachers.id`. Each course row points at exactly one teacher; a teacher is referenced by any number of courses.', 'Putting it the other way (a `course_ids` list on teachers) would violate first normal form and make queries painful.'],
      c: ['key', 'One-to-many: FK column on the many side, referencing the one side’s PK.'],
      o: { course: { s: 'good', sub: 'teacher_id FK' }, teacher: { s: 'good' }, note: { t: 'teachers 1 ──< courses   (courses.teacher_id NOT NULL → teachers.id)' } }, f: [['course', 'teacher', 'good', 'teacher_id']], m: ['3', '+1', '0', 'many'] },
    { tag: 'SOLUTION', n: 'Many-to-many', h: 'Many-to-many needs a junction table',
      p: ['Students ↔ courses is **many-to-many**: neither side can hold a single foreign key. Create a **junction** (associative) table `enrollments(student_id, course_id, enrolled_at, grade)` with a composite primary key `(student_id, course_id)` and two foreign keys. Each row is one enrollment: one student in one course.', 'The junction table is where relationship attributes live: the grade, the enrollment date, the status. The composite PK also prevents enrolling the same student twice in one course.'],
      c: ['key', 'Many-to-many = two one-to-many relationships through a junction table.'],
      add: ['enroll'], o: { enroll: { s: 'good', sub: 'PK (student_id, course_id) + grade' }, note: { t: 'students 1 ──< enrollments >── 1 courses' } }, f: [['enroll', 'student', 'good', 'student_id'], ['enroll', 'course', 'good', 'course_id'], ['course', 'teacher', 'good', '']], d: ['+ Grades stored once per (student, course)', '+ Duplicate enrollment impossible'], m: ['4', '+3', '+1', 'few'] },
    { tag: 'CONCEPT', n: 'One-to-one', h: 'One-to-one and optional relationships',
      p: ['“Each student has at most one profile”: **one-to-one** (optional on the profile side). Implement with `student_profiles.student_id` as both PK and FK to students. Why a separate table rather than columns on students? Often because the data is large or rarely used (photos, long bios), has different access rules, or is optional for most rows.', 'If the attributes are always present and small, just put them on the main table: unnecessary one-to-one splits add joins for nothing.'],
      c: ['tip', 'Use 1:1 tables for optional, large or sensitive attribute groups, not by default.'],
      add: ['profile'], o: { profile: { s: 'good', sub: 'PK = FK student_id' }, note: { t: 'students 1 ── 0..1 student_profiles (student_id PK, FK)' } }, f: [['profile', 'student', 'good', '1:1']], m: ['5', '4', '1', 'few'] },
    { tag: 'THEORY', n: 'Cardinality & participation', h: 'Theory: cardinality, participation and weak entities',
      p: ['Each side of a relationship has two numbers. **Cardinality** (the maximum) says how many of the other entity one instance can relate to: one or many. **Participation** (the minimum) says whether it must relate to at least one: **total** (mandatory, minimum 1) or **partial** (optional, minimum 0). “Each course is taught by exactly one teacher” is min 1, max 1 on the course side; “a teacher can teach several courses, or none yet” is min 0, max many on the teacher side.',
        'These numbers translate directly into the schema. A mandatory one-to-many becomes a **NOT NULL** foreign key on the many side (`courses.teacher_id NOT NULL`); an optional one becomes a nullable foreign key. A mandatory “at least one” on the one side (“every order has at least one line”) cannot be expressed with a simple constraint in SQL; it is enforced in the transaction that creates the order.',
        'A **weak entity** cannot be identified on its own, only together with its owner: an order line is “line 2 of order 101”, so its key is (order_id, line_no) and it is deleted with its order (`ON DELETE CASCADE`). A **junction** table for a many-to-many relationship is similar: its key is the pair of foreign keys, and it may carry attributes of the relationship itself, such as the grade in enrollments(student_id, course_id, grade).'],
      c: ['key', 'Max side → where the FK goes (one vs many). Min side → NULL or NOT NULL on that FK.'],
      table: [['Rule in words', 'Schema'], ['each course has exactly one teacher', 'courses.teacher_id NOT NULL FK'], ['a student may have a profile', 'profiles.student_id UNIQUE FK'], ['line belongs to an order (weak)', 'PK (order_id, line_no), ON DELETE CASCADE'], ['students ↔ courses with grade', 'enrollments(student_id, course_id, grade)']],
      o: { note: { t: 'cardinality = max (1 or N) · participation = min (0 optional / 1 mandatory) → FK placement + NULL/NOT NULL' } } },
    { tag: 'CONCEPT', n: 'Crow’s foot', h: 'Reading an ER diagram (crow’s foot)',
      p: ['In crow’s foot notation each end of a line shows **cardinality** (one: a bar `|`, many: a fork `<`) and **optionality** (zero: a circle `o`, mandatory: a bar). `teachers ||──o< courses` reads: “each course has exactly one teacher; a teacher has zero or more courses”. `students ||──o| student_profiles`: a student has zero or one profile; a profile belongs to exactly one student.', 'Mandatory vs optional maps to NOT NULL vs NULL on the foreign key; tools such as MySQL Workbench, dbdiagram.io and DBeaver draw these diagrams from your schema.'],
      c: ['tip', 'Optional relationship → nullable FK (or no row in the child table). Mandatory → NOT NULL FK.'],
      o: { note: { t: 'teachers ||──o< courses · students ||──o< enrollments >o──|| courses · students ||──o| student_profiles' } } },
    { tag: 'CASE', n: 'Mistakes', h: 'Case: modelling mistakes to avoid',
      p: ['**Comma lists** in a column (`course_ids = "3,7,9"`): cannot be joined, indexed or constrained. **Repeating columns** (`phone1, phone2, phone3`): use a child table. **Entity-attribute-value** catch-alls (`attributes(entity, name, value)`) lose types and constraints. **Missing junction table**: storing `student_id` on courses (only one student per course!).', 'Also watch for **time**: a product’s price changes, so an order must store the price paid, not reference the current one. Some facts are history, not references.'],
      c: ['warn', 'Comma-separated ids in a column are a junction table that never got built.'],
      o: { note: { t: '✗ courses.student_ids = "3,7,9"  ✗ phone1..phone3  ✓ child tables + junction tables' } }, m: ['5', '4', '1', '+0'] },
    { tag: 'SOLUTION', n: 'To MySQL', h: 'From model to MySQL tables',
      p: ['Each entity → table with `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`. Each one-to-many → FK on the many side (indexed). Each many-to-many → junction table with a composite PK and two FKs (the composite PK index serves lookups by the first column; add an index on the second column for reverse lookups). Each 1:1 → PK that is also the FK.', 'The next lessons check the design rigorously with functional dependencies and normal forms, which catch subtler redundancy than the ER model shows.'],
      c: ['key', 'Junction tables need an extra index on the second key column for reverse lookups.'],
      o: { student: { s: 'good' }, course: { s: 'good' }, enroll: { s: 'good' }, teacher: { s: 'good' }, profile: { s: 'good' }, note: { t: 'enrollments: PRIMARY KEY (student_id, course_id) + INDEX (course_id)' } }, f: [['enroll', 'student', 'good', ''], ['enroll', 'course', 'good', ''], ['course', 'teacher', 'good', ''], ['profile', 'student', 'good', '']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ER modelling',
      table: [['Relationship', 'Implementation'], ['One-to-many', 'FK on the many side'], ['Many-to-many', 'Junction table, composite PK, 2 FKs'], ['One-to-one', 'Child PK = FK (or same table)'], ['Relationship attributes', 'On the junction table'], ['Optional', 'Nullable FK / no child row'], ['Avoid', 'Comma lists, repeating columns, EAV']],
      c: ['tip', 'Next: functional dependencies, the theory behind normal forms.'],
      o: { note: { t: 'Entities → tables, relationships → keys.' } }, m: ['5', '4', '1', '0'] },
  ],
  code: { title: 'SQL', src: `CREATE TABLE teachers (
  id   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE students (
  id    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE courses (                       -- one teacher, many courses
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  teacher_id  BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_courses_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id)
) ENGINE=InnoDB;

CREATE TABLE enrollments (                   -- many-to-many junction
  student_id   BIGINT UNSIGNED NOT NULL,
  course_id    BIGINT UNSIGNED NOT NULL,
  enrolled_at  DATE NOT NULL,
  grade        DECIMAL(4,1) NULL,            -- attribute of the relationship
  PRIMARY KEY (student_id, course_id),
  INDEX ix_enrollments_course (course_id),   -- reverse lookups: students of a course
  CONSTRAINT fk_enr_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_enr_course  FOREIGN KEY (course_id)  REFERENCES courses(id)
) ENGINE=InnoDB;

CREATE TABLE student_profiles (              -- optional one-to-one
  student_id BIGINT UNSIGNED PRIMARY KEY,
  bio        TEXT,
  photo_url  VARCHAR(500),
  CONSTRAINT fk_profile_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Students of course 7 with grades
SELECT s.name, e.grade
FROM enrollments e JOIN students s ON s.id = e.student_id
WHERE e.course_id = 7
ORDER BY e.grade DESC;` },
  quiz: [
    ['Where does the foreign key go in a one-to-many relationship?', ['On the one side', 'On the many side', 'In a junction table always'], 1, 'courses.teacher_id → teachers.id.'],
    ['Where should a student’s grade in a course be stored?', ['students table', 'courses table', 'The enrollments junction table'], 2, 'It describes the (student, course) pair.'],
    ['What is wrong with courses.student_ids = "3,7,9"?', ['Nothing', 'It cannot be joined, indexed or constrained; use a junction table', 'Too long'], 1, 'It violates 1NF and hides a many-to-many.'],
  ],
},

'functional-dependencies': {
  min: 16,
  learn: ['Define a functional dependency X → Y precisely', 'Find dependencies from business rules, not from sample data', 'Identify superkeys, candidate keys and prime attributes', 'Compute an attribute closure to test whether something is a key', 'Distinguish full, partial and transitive dependencies', 'Know why normal forms are defined in terms of dependencies'],
  met: ['Dependencies found', 'Candidate keys', 'Partial deps', 'Transitive deps'],
  nodes: {
    rel: { k: 'chips', x: 260, y: 90, w: 500, l: 'enrollment_sheet', c: ['student_id', 'student_name', 'course_id', 'course_title', 'teacher_id', 'teacher_name', 'grade'] },
    fd1: { x: 160, y: 260, l: 'student_id → student_name', i: 'route', sub: 'partial', w: 260 },
    fd2: { x: 460, y: 260, l: 'course_id → course_title, teacher_id', i: 'route', sub: 'partial', w: 320 },
    fd3: { x: 800, y: 260, l: 'teacher_id → teacher_name', i: 'route', sub: 'transitive', w: 260 },
    fd4: { x: 460, y: 380, l: '(student_id, course_id) → grade', i: 'key', sub: 'full', w: 300 },
    note: { k: 'text', x: 480, y: 470, w: 700, l: 'CLOSURE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'One wide table', h: 'A spreadsheet of enrollments',
      p: ['The school exported everything into one table: `enrollment_sheet(student_id, student_name, course_id, course_title, teacher_id, teacher_name, grade)`, one row per student per course. It “works”, but Ada’s name appears in every row of every course she takes, and each teacher’s name appears in every enrollment of every course they teach.', 'Normal forms give a precise test for this kind of redundancy. Their language is **functional dependencies**.'],
      c: ['key', 'Redundancy is a fact stored more than once. Functional dependencies tell you which facts determine which.'],
      show: ['rel', 'note'], o: { rel: { hl: [1, 5], bad: [] }, note: { t: 'Ada’s name repeated per course · Dr Lee’s name repeated per enrollment' } }, m: ['0', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'X → Y', h: 'What a functional dependency is',
      p: ['`X → Y` (“X functionally determines Y”) means: any two rows that agree on X must agree on Y. `student_id → student_name`: if two rows have the same student id, they must have the same student name, because a student has one name. `course_id → course_title, teacher_id`: a course has one title and one teacher.', 'Crucially, dependencies come from **business rules**, not from looking at data. If the sample happens to show one grade per course, that does not mean `course_id → grade`; the rule is that each student gets their own grade.'],
      c: ['warn', 'Derive dependencies from the meaning of the data, never from a sample that happens to fit.'],
      add: ['fd1', 'fd2', 'fd3', 'fd4'], o: { note: { t: 'Rules: a student has one name · a course has one title and one teacher · a teacher has one name · a grade is per (student, course)' } }, m: ['+4', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Keys', h: 'Superkeys, candidate keys and prime attributes',
      p: ['A **superkey** is a set of columns that determines all other columns (so no two rows can share it). A **candidate key** is a minimal superkey: remove any column and it stops being a key. Here `(student_id, course_id)` is a candidate key: knowing both gives the grade directly, and via the other dependencies every name and title. `(student_id, course_id, grade)` is a superkey but not minimal.', 'A table can have several candidate keys; one is chosen as the primary key. Columns that belong to **any** candidate key are **prime attributes** (`student_id`, `course_id`); the rest are non-prime.'],
      c: ['key', 'Candidate key = minimal set of columns that determines every other column.'],
      o: { rel: { hl: [0, 2] }, fd4: { s: 'good' }, note: { t: 'Candidate key: (student_id, course_id) · prime: student_id, course_id · non-prime: the other 5' } }, m: ['4', '+1', '?', '?'] },
    { tag: 'THEORY', n: 'Armstrong’s axioms', h: 'Theory: Armstrong’s axioms, deriving new dependencies',
      p: ['Given some functional dependencies, others follow logically. William Armstrong (1974) gave three rules that derive **every** dependency implied by a set, and nothing more. **Reflexivity**: if Y is a subset of X, then X → Y (trivially, (student_id, course_id) → student_id). **Augmentation**: if X → Y, then XZ → YZ (add the same attributes to both sides). **Transitivity**: if X → Y and Y → Z, then X → Z.',
        'Useful derived rules follow from those three. **Union**: X → Y and X → Z give X → YZ. **Decomposition**: X → YZ gives X → Y and X → Z. **Pseudo-transitivity**: X → Y and WY → Z give WX → Z. In the enrollment sheet, course_id → teacher_id and teacher_id → teacher_name give course_id → teacher_name by transitivity: exactly the transitive dependency 3NF will remove.',
        'In practice you rarely write proofs with the axioms. You use **attribute closure** (the previous step), which applies them mechanically: start with X, keep adding every attribute on the right side of a dependency whose left side is already inside, and stop when nothing changes. If the closure contains every attribute, X is a superkey. The axioms are why that procedure is correct.'],
      c: ['key', 'Reflexivity, augmentation, transitivity: every implied dependency can be derived from these three.'],
      table: [['Rule', 'If', 'Then'], ['Reflexivity', 'Y ⊆ X', 'X → Y'], ['Augmentation', 'X → Y', 'XZ → YZ'], ['Transitivity', 'X → Y, Y → Z', 'X → Z'], ['Union', 'X → Y, X → Z', 'X → YZ']],
      o: { note: { t: 'course_id → teacher_id, teacher_id → teacher_name ⟹ course_id → teacher_name (transitivity)' } } },
    { tag: 'SOLUTION', n: 'Closure', h: 'Testing a key with attribute closure',
      p: ['The **closure** X⁺ is every column you can derive from X by repeatedly applying dependencies. Start with {student_id, course_id}. Apply `student_id → student_name`: add student_name. Apply `course_id → course_title, teacher_id`: add both. Apply `teacher_id → teacher_name`: add it. Apply `(student_id, course_id) → grade`: add grade. The closure contains all 7 columns, so it is a superkey.', 'Try {course_id} alone: you get course_title, teacher_id, teacher_name, but never student_id or grade. Not a key. Closure is the mechanical tool behind every “is this a key?” question.'],
      c: ['tip', 'X is a superkey exactly when its closure contains every column.'],
      o: { rel: { hl: [0, 1, 2, 3, 4, 5, 6] }, note: { t: '{student_id, course_id}⁺ = student_id, course_id, student_name, course_title, teacher_id, teacher_name, grade ✓ all 7' } } },
    { tag: 'CONCEPT', n: 'Partial', h: 'Full vs partial dependencies',
      p: ['With a composite key (student_id, course_id), a dependency is **full** if it needs the whole key: `(student_id, course_id) → grade`. It is **partial** if part of the key is enough: `student_id → student_name` needs only student_id; `course_id → course_title` needs only course_id.', 'Partial dependencies are why Ada’s name repeats: it depends on student_id alone, but it is stored once per (student, course) row. Second normal form removes exactly these.'],
      c: ['key', 'Partial dependency: a non-key column determined by only part of a composite key.'],
      o: { fd1: { s: 'bad', sub: 'partial: needs only student_id' }, fd2: { s: 'bad', sub: 'partial: needs only course_id' }, fd4: { s: 'good', sub: 'full: needs both' }, note: { t: 'student_name, course_title, teacher_id depend on part of the key → stored redundantly' } }, m: ['4', '1', '+2', '?'] },
    { tag: 'CONCEPT', n: 'Transitive', h: 'Transitive dependencies',
      p: ['`(student_id, course_id) → course_id → teacher_id → teacher_name`. The teacher’s name depends on the key only **through** teacher_id, a non-key column. That is a **transitive dependency**: key → non-key A → non-key B. Even after fixing partial dependencies, a courses table holding teacher_name would repeat the name for every course the teacher teaches.', 'Third normal form removes transitive dependencies; BCNF generalises the rule to “every determinant must be a key”.'],
      c: ['key', 'Transitive dependency: key → A → B, where A is not a key. B is stored redundantly.'],
      o: { fd3: { s: 'bad', sub: 'transitive via teacher_id' }, note: { t: 'course → teacher_id → teacher_name: teacher_name repeated per course' } }, m: ['4', '1', '2', '+1'] },
    { tag: 'SOLUTION', n: 'Why it matters', h: 'Dependencies predict anomalies',
      p: ['Every non-key dependency stored inside a bigger table causes **anomalies**: **update** (renaming a teacher requires changing many rows, and missing one leaves inconsistent data), **insert** (you cannot record a new teacher until they teach a course with at least one enrolled student) and **delete** (removing the last enrollment of a course deletes the course title and teacher assignment).', 'Decomposing so that each dependency’s left side is a key of its own table removes these anomalies. The next four lessons do exactly that, step by step.'],
      c: ['key', 'Each determinant that is not a key = a redundant fact = update, insert and delete anomalies.'],
      o: { fd1: { s: 'hot' }, fd2: { s: 'hot' }, fd3: { s: 'hot' }, note: { t: 'Plan: students(student_id → name) · courses(course_id → title, teacher_id) · teachers(teacher_id → name) · enrollments(student_id, course_id → grade)' } } },
    { tag: 'CONCEPT', n: 'Where FDs come from', h: 'Dependencies come from the business, not the data',
      p: ['A functional dependency is a statement about **every possible** valid state of the table, not about the rows you happen to have. If today every student in the export has a different name, the data is consistent with name → student_id, but that dependency is false: two students may share a name tomorrow. You cannot discover dependencies reliably by looking at sample data; at most you can find counterexamples that prove a suspected dependency false.',
        'Dependencies come from the **rules of the domain**, so you find them by asking questions. “Can a course have two teachers?” (if no, course_id → teacher_id). “Can a student get two grades for the same course?” (if no, (student_id, course_id) → grade). “Can a postcode span two cities?” (in some countries yes, so postcode → city is false there). Write the answers down; they are the specification of your schema.',
        'Data does help to **check** assumptions. `SELECT course_id FROM enrollment_sheet GROUP BY course_id HAVING COUNT(DISTINCT teacher_id) > 1;` returning rows means course_id → teacher_id does not hold in the current data, so either the rule is wrong or the data is dirty. Either way, you learned something before designing tables around it.'],
      c: ['warn', 'Never infer a dependency from sample data alone; confirm it as a business rule, then test the data for violations.'],
      o: { note: { t: 'test X → Y in data: GROUP BY X HAVING COUNT(DISTINCT Y) > 1 → any row is a counterexample' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: functional dependencies',
      table: [['Term', 'Meaning'], ['X → Y', 'Rows equal on X are equal on Y'], ['Superkey', 'Determines all columns'], ['Candidate key', 'Minimal superkey'], ['Prime attribute', 'Part of some candidate key'], ['Closure X⁺', 'All columns derivable from X'], ['Partial dependency', 'Non-key depends on part of a composite key'], ['Transitive dependency', 'Key → non-key → non-key']],
      c: ['tip', 'Next: first normal form.'],
      o: { note: { t: 'Dependencies are the map; normal forms are the route.' } }, m: ['4', '1', '2', '1'] },
  ],
  code: { title: 'SQL', src: `-- The un-normalized export
CREATE TABLE enrollment_sheet (
  student_id    INT,
  student_name  VARCHAR(100),
  course_id     INT,
  course_title  VARCHAR(200),
  teacher_id    INT,
  teacher_name  VARCHAR(100),
  grade         DECIMAL(4,1),
  PRIMARY KEY (student_id, course_id)
);

-- Checking a suspected dependency against data (can only REFUTE it, never prove it):
-- does course_id → teacher_id hold? Any course with 2+ different teachers breaks it.
SELECT course_id, COUNT(DISTINCT teacher_id) AS teachers
FROM enrollment_sheet
GROUP BY course_id
HAVING COUNT(DISTINCT teacher_id) > 1;

-- does student_id → student_name hold? (spelling variants show up here)
SELECT student_id, GROUP_CONCAT(DISTINCT student_name) AS names
FROM enrollment_sheet
GROUP BY student_id
HAVING COUNT(DISTINCT student_name) > 1;

-- Is (student_id, course_id) unique? (candidate key check on current data)
SELECT student_id, course_id, COUNT(*) FROM enrollment_sheet
GROUP BY student_id, course_id HAVING COUNT(*) > 1;

-- Closure by hand:
-- {student_id, course_id}+ = {student_id, course_id}
--   + student_name            (student_id → student_name)
--   + course_title, teacher_id (course_id → course_title, teacher_id)
--   + teacher_name            (teacher_id → teacher_name)
--   + grade                   ((student_id, course_id) → grade)
--   = all 7 columns → superkey; neither part alone reaches grade → candidate key` },
  quiz: [
    ['Where should functional dependencies come from?', ['Sample data patterns', 'Business rules about what determines what', 'Column names'], 1, 'Data can only refute a dependency, not prove it.'],
    ['With key (student_id, course_id), student_id → student_name is…', ['A full dependency', 'A partial dependency', 'A transitive dependency'], 1, 'It needs only part of the key.'],
    ['course_id → teacher_id → teacher_name makes teacher_name…', ['Prime', 'Transitively dependent on course_id', 'A candidate key'], 1, 'It depends on the key through a non-key column.'],
  ],
},

'first-normal-form': {
  min: 14,
  learn: ['State what first normal form requires', 'Recognise multi-valued and repeating-group columns', 'Convert lists into child rows', 'Decide what “atomic” means in practice', 'Query the normalized structure, including re-aggregating lists', 'Know where JSON columns fit'],
  met: ['Lists in cells', 'Queries needing LIKE', 'Constraints possible', 'Normal form'],
  nodes: {
    bad: { k: 'chips', x: 240, y: 110, w: 420, l: 'students (before)', c: ['1 · Ada · phones: "0711, 0722"', '2 · Grace · phones: "0733"', '3 · Alan · phone1, phone2, phone3'] },
    query: { x: 700, y: 110, l: 'WHERE phones LIKE …', i: 'search', sub: 'full scan, false matches', w: 240 },
    good1: { k: 'chips', x: 240, y: 330, w: 240, l: 'students', c: ['1 Ada', '2 Grace', '3 Alan'] },
    good2: { k: 'chips', x: 640, y: 330, w: 360, l: 'student_phones (student_id, phone)', c: ['1 · 0711', '1 · 0722', '2 · 0733', '3 · 0744'] },
    note: { k: 'text', x: 470, y: 460, w: 700, l: '1NF', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Lists in cells', h: 'Phone numbers stuffed into one column',
      p: ['The students table stores phone numbers as `phones = "0711, 0722"`. Another version used `phone1, phone2, phone3` columns. Both look reasonable in a spreadsheet. Both break as soon as you query: “which student has phone 0722?” needs `WHERE phones LIKE ‘%0722%’`, which also matches “07220” and cannot use an index. The fourth phone number has nowhere to go.', 'First normal form is the most basic rule of relational design, and these are the two classic ways to break it.'],
      c: ['key', '1NF: every cell holds one value, and there are no repeating groups of columns.'],
      show: ['bad', 'note'], o: { bad: { bad: [0, 2] }, note: { t: 'phones = "0711, 0722" · phone1, phone2, phone3' } }, m: ['!2', '!yes', '!no', '!0NF'] },
    { tag: 'THEORY', n: 'Origins', h: 'Theory: Codd’s definition and what it protects',
      p: ['Codd defined the first normal form in 1970 as the requirement that every attribute be defined over a domain of **simple (atomic)** values, so that relations do not contain **repeating groups** or nested relations. A table is in 1NF when every row-column intersection holds exactly one value from the column’s domain, every row is unique (there is a key), and the order of rows and columns carries no meaning.',
        'Why does this matter? Relational operations (selection, projection, join) are defined on single values. `WHERE phone = ‘0722’` can be evaluated, indexed and enforced with UNIQUE only if phone holds one phone. A list in a cell is invisible to the database: it cannot index the members, cannot constrain them, cannot join on them, and every query needs string parsing that the optimizer cannot help with.',
        'Repeating groups take two forms in practice, and both violate the spirit of 1NF. A **multi-valued cell** (`phones = ‘0711, 0722’`) packs a list into one value. **Repeated columns** (`phone1, phone2, phone3`) spread the list across a fixed number of columns, which caps the list length, leaves most cells NULL, and makes “find phone 0722” a three-way OR. The fix for both is the same: one row per value in a child table.'],
      c: ['key', '1NF: one value per cell, a key per row, no repeating groups (neither lists in cells nor phone1/phone2/phone3).'],
      o: { note: { t: 'phones = ‘0711, 0722’ ✗ · phone1, phone2, phone3 ✗ · student_phones(student_id, phone) ✓' } } },
    { tag: 'CONCEPT', n: 'Definition', h: 'What 1NF requires',
      p: ['A table is in **first normal form** when: each column holds **atomic** values (one value per cell, not a list or set), there are **no repeating groups** (no `phone1, phone2, …`), each row is unique (there is a key), and the order of rows and columns carries no meaning.', 'The point is not purity: it is that the database can only index, constrain, join and compare **values**. A list hidden in a string is opaque to all of that.'],
      c: ['tip', 'If you ever need to split a column’s value to query it, the column is not atomic for your purposes.'],
      add: ['query'], o: { query: { s: 'bad' }, note: { t: 'WHERE phones LIKE ‘%0722%’  → full scan, matches 07220 too, no UNIQUE possible' } }, f: [['query', 'bad', 'bad', 'string search']] },
    { tag: 'SOLUTION', n: 'Child rows', h: 'Move the list into its own table',
      p: ['Create `student_phones(student_id, phone, PRIMARY KEY (student_id, phone))` with a foreign key to students. Ada gets two rows, Grace one, Alan however many he has. There is no limit, no empty `phone3` columns, and “who has 0722” becomes `WHERE phone = ‘0722’`, an exact, indexable lookup.', 'You can now add constraints: `UNIQUE (phone)` if a number may belong to only one student, a CHECK on the format, a `type` column (mobile/home).'],
      c: ['key', 'A list of values per row becomes a child table with one row per value.'],
      add: ['good1', 'good2'], o: { bad: { s: 'dim' }, query: { s: 'good', l: 'WHERE phone = ‘0722’', sub: 'index lookup' }, good2: { hl: [1] }, note: { t: 'students(id, name) · student_phones(student_id, phone) PK (student_id, phone)' } }, f: [['good2', 'good1', 'good', 'student_id FK']], d: ['+ Unlimited phones per student', '+ Indexable, constrainable values'], m: ['+0', '+no', '+yes', '+1NF'] },
    { tag: 'SOLUTION', n: 'Query it', h: 'Getting the list back when you need it',
      p: ['Displays often want the comma list back. Build it at query time: `SELECT s.name, GROUP_CONCAT(p.phone ORDER BY p.phone SEPARATOR ‘, ’) AS phones FROM students s LEFT JOIN student_phones p ON p.student_id = s.id GROUP BY s.id, s.name;`. Store atomically, present however you like.', '`GROUP_CONCAT` is MySQL-specific (`group_concat_max_len` defaults to 1024 bytes); PostgreSQL uses `string_agg`, SQL Server `STRING_AGG`. MySQL can also build JSON arrays with `JSON_ARRAYAGG(p.phone)`.'],
      c: ['tip', 'Normalize storage; denormalize presentation with GROUP_CONCAT or JSON_ARRAYAGG.'],
      o: { note: { t: 'Ada → "0711, 0722" (built by GROUP_CONCAT, not stored)' } } },
    { tag: 'SOLUTION', n: 'Migrating a list column', h: 'Migrating an existing comma-separated column',
      p: ['Fixing 1NF in a live database means splitting existing strings into rows. In MySQL 8 the cleanest tool is **JSON_TABLE**, which turns a JSON array into rows. Convert the comma list to a JSON array and expand it: `INSERT INTO student_phones (student_id, phone) SELECT s.id, TRIM(j.phone) FROM students s JOIN JSON_TABLE(CONCAT(‘["’, REPLACE(s.phones, ‘,’, ‘","’), ‘"]’), ‘$[*]’ COLUMNS (phone VARCHAR(20) PATH ‘$’)) AS j WHERE s.phones <> ‘’;`.',
        'Without JSON_TABLE (or for simple cases), a numbers table plus SUBSTRING_INDEX works: `SUBSTRING_INDEX(SUBSTRING_INDEX(phones, ‘,’, n), ‘,’, -1)` extracts the n-th element for n = 1, 2, 3 … up to the number of commas plus one. Either way, TRIM the values, de-duplicate, and validate them before adding the UNIQUE (student_id, phone) constraint.',
        'Do the migration in steps that the application can survive: create the child table, backfill it, change the application to write both, switch reads to the child table, and only then drop the old column. That “expand, migrate, contract” pattern keeps the system running throughout (module 13 shows it with Liquibase and Flyway).'],
      c: ['tip', 'Split list columns with JSON_TABLE (MySQL 8) or SUBSTRING_INDEX + a numbers table, then add constraints.'],
      o: { note: { t: 'JSON_TABLE(CONCAT(‘["’, REPLACE(phones, ‘,’, ‘","’), ‘"]’), ‘$[*]’ COLUMNS (phone … PATH ‘$’))' } } },
    { tag: 'CONCEPT', n: 'Atomic?', h: 'What counts as atomic?',
      p: ['Atomicity depends on how you use the value. A full address as one string is fine if you only ever print it; if you filter by postcode or city, those must be separate columns. A date is atomic even though it has year/month/day parts, because the database understands dates. A product description is atomic text even though it contains words.', 'The practical test: will you ever filter, join, constrain or aggregate by a **part** of this value? If yes, store the part separately.'],
      c: ['key', 'Atomic means “indivisible for the queries you run”, not “cannot contain spaces”.'],
      o: { note: { t: 'address → split if you filter by city/postcode · DATE → atomic · description → atomic' } } },
    { tag: 'TRADE-OFF', n: 'JSON', h: 'Trade-off: JSON columns and 1NF',
      p: ['MySQL’s `JSON` type stores structured documents and can index extracted values via generated columns, and `JSON_TABLE` turns arrays into rows at query time. It is appropriate for genuinely variable data you mostly read whole (product specs that differ by category, API payload snapshots).', 'It is a poor fit for data you join, constrain and update piecemeal: foreign keys cannot point into JSON, uniqueness across elements is hard, and partial updates are clumsy. If a JSON array holds ids of other rows, you have rebuilt the comma list with nicer syntax.'],
      c: ['warn', 'An array of foreign ids inside JSON is still a missing junction table.'],
      o: { note: { t: 'OK: specs JSON (varies per product) · Not OK: JSON array of course ids on students' } } },
    { tag: 'PROBLEM', n: 'Hidden repeating groups', h: 'Repeating groups in disguise',
      p: ['Some 1NF violations hide in column names. A sales table with `jan_sales, feb_sales, …, dec_sales` is a repeating group over months: adding a year means new columns, “total for Q2” means adding three specific columns, and “best month” needs a twelve-way GREATEST. The normalised form is one row per month: `monthly_sales(product_id, month, amount)`, and the wide layout becomes a **pivot** produced by a query (conditional aggregation, module 03) when a report needs it.',
        'Other disguises: `tags = ‘red;large;sale’` in a varchar, a `permissions` bitmask whose bits mean different rights, and “encoded” values such as `sku = ‘DSK-BLK-120’` where colour and size are parsed out of the code in queries. Each packs several facts into one value that the database cannot see.',
        'A good test is the questions you ask of the data. If a query needs LIKE ‘%x%’, string splitting, FIND_IN_SET or bit arithmetic to answer a business question, the column is probably holding several facts. Sometimes that is an accepted trade-off (a bitmask for a hot path, an encoded SKU from an external system), but it should be a decision, not an accident.'],
      c: ['warn', 'Columns named like a series (jan_…dec_, phone1…3) are a repeating group: store one row per element.'],
      o: { note: { t: 'jan_sales … dec_sales ✗ → monthly_sales(product_id, month, amount) ✓, pivot in the query' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: 1NF',
      table: [['Rule', 'Fix'], ['One value per cell', 'Lists → child table rows'], ['No repeating groups', 'phone1..3 → child table'], ['Rows unique', 'Primary key'], ['Present lists', 'GROUP_CONCAT / JSON_ARRAYAGG at query time'], ['Atomic', 'Indivisible for your queries'], ['JSON', 'Variable attributes, not relationships']],
      c: ['tip', 'Next: 2NF and partial dependencies.'],
      o: { note: { t: 'One cell, one value.' } }, m: ['0', 'no', 'yes', '1NF'] },
  ],
  code: { title: 'SQL', src: `-- ✗ Violates 1NF
CREATE TABLE students_bad (
  id INT PRIMARY KEY, name VARCHAR(100), phones VARCHAR(255)       -- "0711, 0722"
);

-- ✓ 1NF
CREATE TABLE students (
  id   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE student_phones (
  student_id BIGINT UNSIGNED NOT NULL,
  phone      VARCHAR(20) NOT NULL,
  type       ENUM('mobile','home','work') NOT NULL DEFAULT 'mobile',
  PRIMARY KEY (student_id, phone),
  UNIQUE KEY uq_phone (phone),
  CONSTRAINT fk_phone_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Migrating existing comma lists into rows (MySQL 8 JSON_TABLE trick)
INSERT INTO student_phones (student_id, phone)
SELECT b.id, TRIM(j.phone)
FROM students_bad b
JOIN JSON_TABLE(
  CONCAT('["', REPLACE(b.phones, ',', '","'), '"]'),
  '$[*]' COLUMNS (phone VARCHAR(20) PATH '$')
) AS j
WHERE b.phones IS NOT NULL AND b.phones <> '';

-- Exact, indexable lookup
SELECT s.name FROM students s JOIN student_phones p ON p.student_id = s.id WHERE p.phone = '0722';

-- Present as a list again
SELECT s.name, GROUP_CONCAT(p.phone ORDER BY p.phone SEPARATOR ', ') AS phones
FROM students s LEFT JOIN student_phones p ON p.student_id = s.id
GROUP BY s.id, s.name;` },
  quiz: [
    ['Which column violates 1NF?', ['email VARCHAR(254)', 'course_ids = "3,7,9"', 'birth_date DATE'], 1, 'A list in one cell is not atomic.'],
    ['How do you fix phone1, phone2, phone3 columns?', ['Add phone4', 'A child table with one row per phone', 'Store JSON'], 1, 'Repeating groups become rows.'],
    ['How do you show phones as a comma list in MySQL after normalizing?', ['Store it again', 'GROUP_CONCAT at query time', 'Impossible'], 1, 'Normalize storage, format at query time.'],
  ],
},

'second-normal-form': {
  min: 15,
  learn: ['State what second normal form requires', 'Spot partial dependencies on a composite key', 'Decompose a table into 2NF without losing information', 'See the anomalies that 2NF removes', 'Know when 2NF is automatic', 'Rebuild the original view with joins'],
  met: ['Copies of a course title', 'Rows to rename a course', 'Insert anomaly', 'Normal form'],
  nodes: {
    big: { k: 'chips', x: 260, y: 100, w: 500, l: 'enrollments_1nf  PK (student_id, course_id)', c: ['student_id', 'course_id', 'student_name', 'course_title', 'credits', 'grade'] },
    st: { k: 'db', x: 160, y: 320, l: 'students', i: 'user', sub: 'student_id → name', w: 200 },
    co: { k: 'db', x: 480, y: 320, l: 'courses', i: 'layers', sub: 'course_id → title, credits', w: 230 },
    en: { k: 'db', x: 820, y: 320, l: 'enrollments', i: 'link', sub: '(student_id, course_id) → grade', w: 270 },
    note: { k: 'text', x: 480, y: 450, w: 700, l: '2NF', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: '1NF table', h: 'A 1NF table that still repeats itself',
      p: ['`enrollments_1nf(student_id, course_id, student_name, course_title, credits, grade)` with primary key `(student_id, course_id)` is in 1NF: atomic values, a key. Yet “Databases 101” appears in all 240 rows of that course’s enrollments, along with its credit count, and Ada’s name appears in each of her 6 courses.', 'The cause is visible in the dependencies: `course_id → course_title, credits` and `student_id → student_name` depend on **part** of the key.'],
      c: ['key', '2NF targets tables with composite keys whose non-key columns depend on only part of the key.'],
      show: ['big', 'note'], o: { big: { bad: [2, 3, 4] }, note: { t: '“Databases 101”, 5 credits × 240 rows · “Ada Lovelace” × 6 rows' } }, m: ['!240', '!240', '!yes', '!1NF'] },
    { tag: 'THEORY', n: 'Formal definition', h: 'Theory: the formal definition of 2NF',
      p: ['A relation is in **second normal form** when it is in 1NF and **no non-prime attribute is partially dependent on any candidate key**. A non-prime attribute is one that is not part of any candidate key. A partial dependency is a dependency on a proper subset of a candidate key: here `course_id → course_title` where the key is (student_id, course_id).',
        'Two consequences follow from the definition. First, a table whose candidate keys all consist of a **single column** is automatically in 2NF, because a single column has no proper non-empty subset. 2NF problems exist only with composite keys. Second, the definition speaks of **every** candidate key, not just the one you chose as primary key; a partial dependency on an alternative key also violates 2NF.',
        'The definition is about non-prime attributes only. A dependency between parts of keys (a prime attribute determined by part of another key) does not violate 2NF or 3NF; it is the case BCNF catches later in this module. Keep the categories straight: 2NF removes partial dependencies of non-key facts, 3NF removes transitive dependencies of non-key facts, BCNF removes everything that is not determined by a superkey.'],
      c: ['key', '2NF: no non-key column depends on only part of a candidate key. Single-column keys are 2NF automatically.'],
      o: { note: { t: 'key (student_id, course_id) · course_id → course_title = partial dependency → violates 2NF' } } },
    { tag: 'CONCEPT', n: 'Definition', h: 'What 2NF requires',
      p: ['A table is in **second normal form** if it is in 1NF and **every non-prime attribute depends on the whole of every candidate key**: no partial dependencies. `grade` depends on (student_id, course_id) as a whole: fine. `course_title` and `credits` depend on course_id alone: partial. `student_name` depends on student_id alone: partial.', 'A table whose candidate keys are all single columns has no “part of a key”, so it is automatically in 2NF once it is in 1NF.'],
      c: ['tip', 'Single-column keys → 2NF is automatic. Composite keys → check every non-key column.'],
      o: { big: { hl: [5], bad: [2, 3, 4] }, note: { t: 'full: grade · partial: student_name (student_id), course_title + credits (course_id)' } } },
    { tag: 'PROBLEM', n: 'Anomalies', h: 'The anomalies partial dependencies cause',
      p: ['**Update anomaly**: renaming “Databases 101” to “Relational Databases” means updating 240 rows; if an update stops halfway, the course has two titles. **Insert anomaly**: a new course cannot be recorded until a student enrols, because course_id is part of the key and student_id cannot be NULL in a primary key. **Delete anomaly**: when the last student drops a course, its title and credits vanish from the database.', 'All three come from storing course facts at enrollment grain.'],
      c: ['warn', 'Partial dependencies cause update, insert and delete anomalies.'],
      o: { big: { bad: [3, 4] }, note: { t: 'rename course → 240 UPDATEs · new course with no students → cannot insert · last drop → course facts lost' } } },
    { tag: 'SOLUTION', n: 'Decompose', h: 'Decompose: one table per determinant',
      p: ['Move each partial dependency into a table keyed by its determinant: `students(student_id PK, student_name)`, `courses(course_id PK, course_title, credits)`, and keep `enrollments(student_id, course_id, grade)` with the composite key and foreign keys to both. Every non-key column now depends on the whole key of its own table.', 'The course title is stored **once**. Renaming it is one UPDATE. A course can exist with zero enrollments. Dropping the last enrollment does not touch the course.'],
      c: ['key', 'For each partial dependency X → Y: new table (X, Y) with key X; remove Y from the original.'],
      add: ['st', 'co', 'en'], o: { big: { s: 'dim' }, st: { s: 'good' }, co: { s: 'good' }, en: { s: 'good' }, note: { t: 'students(student_id, name) · courses(course_id, title, credits) · enrollments(student_id, course_id, grade)' } }, f: [['en', 'st', 'good', 'student_id FK'], ['en', 'co', 'good', 'course_id FK']], d: ['+ Each fact stored once', '+ No insert/delete anomalies for courses'], m: ['+1', '+1', '+no', '+2NF'] },
    { tag: 'THEORY', n: 'Decomposition theorem', h: 'Theory: Heath’s theorem, why the split loses nothing',
      p: ['How do we know that splitting `enrollments_1nf` into students, courses and enrollments loses no information? **Heath’s theorem** (1971): if a relation R(X, Y, Z) satisfies the functional dependency X → Y, then R equals the join of its projections R1(X, Y) and R2(X, Z). Splitting along a functional dependency is always **lossless**.',
        'Apply it to our table. course_id → course_title, credits holds, so projecting (course_id, course_title, credits) into courses and (student_id, course_id, student_name, grade) into the rest, then joining on course_id, reproduces exactly the original rows: no rows lost, no spurious rows created. Then split the rest again along student_id → student_name.',
        'The theorem also tells you what goes wrong when you split along something that is **not** a dependency. Splitting into (student_id, course_title) and (course_title, grade) and joining on course_title creates **spurious tuples**: every student of a course gets paired with every grade given in that course. The shared column of a lossless split must be a key of at least one of the two parts.'],
      c: ['key', 'Split along a functional dependency X → Y (X becomes a key of one part) and the join gives back exactly the original.'],
      o: { note: { t: 'X → Y ⟹ R(X,Y,Z) = R1(X,Y) ⋈ R2(X,Z) — the shared column X must be a key of one side' } } },
    { tag: 'CONCEPT', n: 'Lossless', h: 'Lossless decomposition',
      p: ['A decomposition is **lossless** when joining the pieces gives back exactly the original rows, no more and no fewer. Splitting on a dependency whose left side becomes a key (course_id in courses) guarantees this: each enrollment joins to exactly one course.', 'A lossy split (for example, splitting into (student_id, course_title) and (course_title, grade)) would create spurious rows when re-joined, because course_title is not a key of either piece. Always split along functional dependencies.'],
      c: ['tip', 'Split so that the shared column is a key in at least one piece: the join is then lossless.'],
      o: { note: { t: 'enrollments ⋈ students ⋈ courses = original rows (lossless) ✓' } }, f: [['en', 'st', 'good', ''], ['en', 'co', 'good', '']] },
    { tag: 'SOLUTION', n: 'Rebuild', h: 'Rebuilding the wide view',
      p: ['Reports that need the old shape use a join (or a view, module 10): `SELECT e.student_id, s.student_name, e.course_id, c.course_title, c.credits, e.grade FROM enrollments e JOIN students s ON s.student_id = e.student_id JOIN courses c ON c.course_id = e.course_id;`.', 'Joins on primary keys are what relational databases are built for; with indexes, this is fast even for millions of enrollments.'],
      c: ['tip', 'Normalize the storage, and use a view if consumers need the wide shape.'],
      o: { note: { t: 'CREATE VIEW enrollment_report AS SELECT … FROM enrollments JOIN students JOIN courses' } } },
    { tag: 'CASE', n: 'Order lines', h: 'Case: 2NF in an order-lines table',
      p: ['The most common 2NF violation in business systems sits in order lines. `order_lines(order_id, line_no, order_date, customer_id, sku, product_name, qty, paid_price)` with key (order_id, line_no). Here order_date and customer_id depend on order_id alone (partial: the order header is repeated on every line), and product_name depends on sku, which is not part of the key (a transitive dependency, fixed in 3NF).',
        'The 2NF fix moves the header into `orders(order_id, order_date, customer_id)` and keeps `order_lines(order_id, line_no, sku, qty, paid_price)`. Now an order’s date is stored once; it is impossible for line 1 and line 2 of order 101 to disagree about when the order was placed or who placed it.',
        'Notice what stays: `paid_price` depends on the whole key (the price charged on that line of that order), so it belongs on the line even though products also has a price. That is not redundancy, because the two prices mean different things (today’s list price vs the historical price paid). Try exactly this split in the Normalization Lab.'],
      c: ['tip', 'Order header facts (date, customer) on every line = partial dependency on order_id. Move them to orders.'],
      o: { note: { t: 'order_lines(order_id, line_no, order_date …) → orders(order_id, order_date, customer_id) + order_lines(…)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: 2NF',
      table: [['Concept', 'Meaning'], ['2NF', '1NF + no partial dependencies'], ['Applies to', 'Tables with composite candidate keys'], ['Symptom', 'Facts about part of the key repeat'], ['Anomalies', 'Update, insert, delete'], ['Fix', 'Table per determinant, FKs back'], ['Lossless', 'Shared column is a key in one piece']],
      c: ['tip', 'Next: 3NF and transitive dependencies.'],
      o: { note: { t: 'Facts about the course live in courses.' } }, m: ['1', '1', 'no', '2NF'] },
  ],
  code: { title: 'SQL', src: `-- 1NF but not 2NF
CREATE TABLE enrollments_1nf (
  student_id   INT,
  course_id    INT,
  student_name VARCHAR(100),      -- depends on student_id only  (partial)
  course_title VARCHAR(200),      -- depends on course_id only   (partial)
  credits      TINYINT,           -- depends on course_id only   (partial)
  grade        DECIMAL(4,1),      -- depends on both             (full)
  PRIMARY KEY (student_id, course_id)
);

-- 2NF decomposition
CREATE TABLE students (student_id INT PRIMARY KEY, student_name VARCHAR(100) NOT NULL);
CREATE TABLE courses  (course_id INT PRIMARY KEY, course_title VARCHAR(200) NOT NULL, credits TINYINT NOT NULL);
CREATE TABLE enrollments (
  student_id INT NOT NULL, course_id INT NOT NULL, grade DECIMAL(4,1),
  PRIMARY KEY (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  FOREIGN KEY (course_id)  REFERENCES courses(course_id)
);

-- Migrate data (DISTINCT collapses the repeated facts)
INSERT INTO students SELECT DISTINCT student_id, student_name FROM enrollments_1nf;
INSERT INTO courses  SELECT DISTINCT course_id, course_title, credits FROM enrollments_1nf;
INSERT INTO enrollments SELECT student_id, course_id, grade FROM enrollments_1nf;
-- If the DISTINCT inserts fail with duplicate keys, the old data was already inconsistent
-- (e.g. one course_id with two titles): exactly the update anomaly 2NF prevents.

-- Rename once
UPDATE courses SET course_title = 'Relational Databases' WHERE course_id = 101;

-- The old wide shape, on demand
CREATE VIEW enrollment_report AS
SELECT e.student_id, s.student_name, e.course_id, c.course_title, c.credits, e.grade
FROM enrollments e
JOIN students s ON s.student_id = e.student_id
JOIN courses  c ON c.course_id  = e.course_id;` },
  quiz: [
    ['When is a 1NF table automatically in 2NF?', ['Never', 'When all candidate keys are single columns', 'When it has no NULLs'], 1, 'No composite key, no “part of a key”.'],
    ['course_title in a table keyed by (student_id, course_id) is…', ['Fully dependent', 'Partially dependent on course_id', 'A key'], 1, 'Move it to courses.'],
    ['Which anomaly prevents recording a course with no students?', ['Update', 'Insert', 'Delete'], 1, 'The course cannot exist without a student in the key.'],
  ],
},

'third-normal-form': {
  min: 15,
  learn: ['State what third normal form requires', 'Find transitive dependencies through non-key columns', 'Decompose into 3NF tables', 'Distinguish derived data from transitive facts', 'Apply 3NF to a realistic orders schema', 'Remember the “key, the whole key, nothing but the key” rule'],
  met: ['Copies of teacher name', 'Rows to fix an email', 'Inconsistent rows possible', 'Normal form'],
  nodes: {
    courses: { k: 'chips', x: 270, y: 100, w: 520, l: 'courses (2NF)  PK course_id', c: ['course_id', 'title', 'teacher_id', 'teacher_name', 'teacher_email'] },
    c3: { k: 'db', x: 250, y: 320, l: 'courses', i: 'layers', sub: 'course_id → title, teacher_id', w: 260 },
    t3: { k: 'db', x: 700, y: 320, l: 'teachers', i: 'user', sub: 'teacher_id → name, email', w: 240 },
    chain: { x: 760, y: 100, l: 'course_id → teacher_id → teacher_name', i: 'route', sub: 'transitive', w: 320 },
    note: { k: 'text', x: 480, y: 450, w: 700, l: '3NF', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'After 2NF', h: 'A 2NF table that still repeats',
      p: ['After 2NF, `courses(course_id, title, teacher_id, teacher_name, teacher_email)` has a single-column key, so no partial dependencies. But Dr Lee teaches 8 courses, so her name and email appear in 8 rows. When she changes her email, someone updates 6 rows and forgets 2; students in two courses keep emailing the old address.', 'The repeated facts depend on `teacher_id`, which is not the key of this table.'],
      c: ['key', '3NF removes facts that depend on the key only indirectly, through another non-key column.'],
      show: ['courses', 'note'], o: { courses: { bad: [3, 4] }, note: { t: 'Dr Lee’s name + email × 8 courses · 2 rows left with the old email' } }, m: ['!8', '!8', '!yes', '!2NF'] },
    { tag: 'CONCEPT', n: 'Transitive', h: 'The transitive chain',
      p: ['`course_id → teacher_id` (a course has one teacher) and `teacher_id → teacher_name, teacher_email` (a teacher has one name and email). So `course_id → teacher_name` holds only **transitively**, through teacher_id. teacher_id is a non-key column of `courses`, so the teacher’s details are stored once per course rather than once per teacher.', 'The giveaway: a group of columns that all describe something other than the row’s own subject (here, the teacher rather than the course).'],
      c: ['tip', 'Columns that describe a different “thing” than the table’s subject usually signal a transitive dependency.'],
      add: ['chain'], o: { chain: { s: 'bad' }, courses: { hl: [2], bad: [3, 4] }, note: { t: 'course_id → teacher_id → teacher_name, teacher_email' } }, f: [['courses', 'chain', 'bad', '']] },
    { tag: 'THEORY', n: 'Formal definition', h: 'Theory: 3NF precisely (Zaniolo’s form)',
      p: ['Informally, 3NF says “every non-key attribute depends on the key, the whole key, and nothing but the key” (Bill Kent’s famous summary, “so help me Codd”). The precise definition, in Carlo Zaniolo’s form (1982): a relation is in 3NF if for every non-trivial functional dependency X → A, **either X is a superkey, or A is a prime attribute** (part of some candidate key).',
        'This formulation covers both 2NF and 3NF violations at once. A partial dependency (course_id → title, where course_id is only part of the key) has an X that is not a superkey and a non-prime A, so it violates 3NF. A transitive dependency (teacher_id → teacher_name in courses) likewise has a non-superkey X and a non-prime A. Any table in 3NF is therefore also in 2NF.',
        'The escape clause “or A is prime” is what separates 3NF from BCNF. It allows a dependency into a key attribute from something that is not a key. That clause exists for a reason: 3NF has the guarantee that every relation can be decomposed into 3NF **without losing dependencies**, while BCNF sometimes cannot be reached without giving up the ability to enforce one dependency with a key. That is why 3NF is the usual design target.'],
      c: ['key', '3NF: for every X → A, X is a superkey or A is part of a candidate key.'],
      o: { note: { t: 'courses: teacher_id → teacher_name · teacher_id not a superkey, teacher_name not prime → violates 3NF' } } },
    { tag: 'CONCEPT', n: 'Definition', h: 'What 3NF requires',
      p: ['A table is in **third normal form** if it is in 2NF and **no non-prime attribute is transitively dependent on a candidate key**. Formally: for every non-trivial dependency X → A, either X is a superkey, or A is a prime attribute.', 'The classic summary (Bill Kent): every non-key attribute must provide a fact about “**the key, the whole key, and nothing but the key**”. 1NF gives you a key, 2NF the whole key, 3NF nothing but the key.'],
      c: ['key', 'The key (1NF), the whole key (2NF), nothing but the key (3NF).'],
      o: { note: { t: 'For every X → A: X is a superkey, or A is part of a candidate key' } } },
    { tag: 'SOLUTION', n: 'Decompose', h: 'Split out the teacher',
      p: ['Create `teachers(teacher_id PK, name, email UNIQUE)` and keep `courses(course_id PK, title, teacher_id FK)`. The email is stored once; changing it is a single-row UPDATE, and no course can show a stale email. A teacher can exist before being assigned a course (no insert anomaly), and deleting a course does not delete the teacher.', 'Each table now describes exactly one thing, and each fact has exactly one home.'],
      c: ['key', 'For a transitive X → Y via non-key X: new table keyed by X holding Y; keep X as a foreign key.'],
      add: ['c3', 't3'], o: { courses: { s: 'dim' }, chain: { s: 'dim' }, c3: { s: 'good' }, t3: { s: 'good' }, note: { t: 'courses(course_id, title, teacher_id) · teachers(teacher_id, name, email)' } }, f: [['c3', 't3', 'good', 'teacher_id FK']], d: ['+ Teacher email stored once', '+ No stale copies possible'], m: ['+1', '+1', '+no', '+3NF'] },
    { tag: 'CASE', n: 'Orders', h: 'Case: 3NF in an orders schema',
      p: ['An `orders` table with `customer_id, customer_email, customer_city, city_country` has two transitive chains: `order → customer_id → email, city` and `customer → city → country`. 3NF moves customer facts to `customers` and, if countries per city matter, city facts to `cities`.', 'But not everything that looks like a copy is a transitive dependency. `order_items.unit_price` looks like `products.price`, yet it is the price **charged at the time of the order**, a fact about the order line that can differ from today’s price. Keeping it is correct; removing it would rewrite history.'],
      c: ['warn', 'Historical facts (price paid, address shipped to) belong to the transaction. They are not redundant copies.'],
      o: { note: { t: 'orders → customers → cities: split · order_items.unit_price (price paid then): keep' } } },
    { tag: 'THEORY', n: 'Synthesis', h: 'Theory: designing 3NF directly by synthesis',
      p: ['Instead of decomposing a big table step by step, you can **synthesise** a 3NF schema directly from the dependencies (Bernstein’s algorithm, 1976). Step 1: compute a **minimal cover**, a simplified equivalent set of dependencies with single attributes on the right and no redundant dependency or attribute. Step 2: create one table for each left-hand side X, containing X and everything it determines. Step 3: if no table contains a candidate key of the whole relation, add one table for a key. Step 4: drop tables contained in others.',
        'For the school: the cover is student_id → student_name; course_id → title, credits, teacher_id; teacher_id → teacher_name, teacher_email; (student_id, course_id) → grade. Synthesis gives students, courses, teachers and enrollments: exactly the schema the step-by-step approach reached, in one pass.',
        'The algorithm guarantees a schema that is in 3NF, lossless and **dependency preserving** (every dependency can be checked within a single table, mostly by its primary key). You do not need to run it formally on real projects, but it shows the deep idea: **one table per determinant**. When you list your domain’s rules as “X determines Y”, the tables almost write themselves.'],
      c: ['tip', 'One table per determinant: list “X determines …” rules and each X becomes a table with X as its key.'],
      o: { note: { t: 'student_id → … · course_id → … · teacher_id → … · (student_id, course_id) → grade ⟹ 4 tables' } } },
    { tag: 'CONCEPT', n: 'Derived data', h: 'Derived columns',
      p: ['A stored `total` on orders that equals `SUM(order_items.qty * unit_price)` is **derived** data: it is determined by other rows, so it can drift if one is updated without the other. Normalized design computes it at query time.', 'Sometimes you store it anyway for performance (denormalization, last lesson of this module), but then you must keep it consistent with a transaction, a trigger or a generated column, and you should know you have made that trade.'],
      c: ['tip', 'If a value can be computed from other data, storing it is a deliberate denormalization.'],
      o: { note: { t: 'orders.total = SUM(items) → derived: compute it, or maintain it deliberately' } } },
    { tag: 'CONCEPT', n: 'Lookup tables', h: 'Lookup tables, codes and when not to split',
      p: ['3NF thinking often produces small **lookup tables**: `cities(city, country)`, `statuses(code, label)`, `currencies(code, name, decimals)`. They store each fact once and let foreign keys enforce valid values. A status label changes in one row, and a new status is a row, not a schema change.',
        'Not every repeated value is a transitive dependency, though. A city name repeated across customers is not redundancy by itself: it is the value of the customer’s attribute. It becomes a 3NF issue only when **other facts depend on it** (city → country, city → timezone). If you store only the city name, there is nothing to split. Splitting anyway adds a join and buys nothing.',
        'For small fixed sets, an ENUM or a CHECK (status IN (…)) is an acceptable alternative to a lookup table; it is simpler but needs an ALTER TABLE to change, and cannot carry extra attributes such as a label in three languages or a sort order. Choose the lookup table when the set changes or carries data, the constraint when it is tiny and stable.'],
      c: ['key', 'A repeated value is only a 3NF problem if other facts depend on it. Split when the value determines something.'],
      o: { note: { t: 'customers.city alone → fine · city → country stored per customer → split into cities(city, country)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: 3NF',
      table: [['Normal form', 'Rule'], ['1NF', 'Atomic values, a key'], ['2NF', 'No partial dependencies (whole key)'], ['3NF', 'No transitive dependencies (nothing but the key)'], ['Fix', 'Table per determinant, FK back'], ['Not redundancy', 'Historical facts like price paid'], ['Derived data', 'Compute, or maintain deliberately']],
      c: ['tip', 'Use the Normalization Lab to take an order spreadsheet from 0NF to BCNF step by step.'],
      o: { note: { t: 'Every fact about the key, the whole key, nothing but the key.' } }, m: ['1', '1', 'no', '3NF'] },
  ],
  code: { title: 'SQL', src: `-- 2NF but not 3NF
CREATE TABLE courses_2nf (
  course_id     INT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  teacher_id    INT NOT NULL,
  teacher_name  VARCHAR(100) NOT NULL,      -- course → teacher → name   (transitive)
  teacher_email VARCHAR(254) NOT NULL       -- course → teacher → email  (transitive)
);

-- 3NF
CREATE TABLE teachers (
  teacher_id INT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(254) NOT NULL UNIQUE
);
CREATE TABLE courses (
  course_id  INT PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  teacher_id INT NOT NULL,
  FOREIGN KEY (teacher_id) REFERENCES teachers(teacher_id)
);

INSERT INTO teachers SELECT DISTINCT teacher_id, teacher_name, teacher_email FROM courses_2nf;
INSERT INTO courses  SELECT course_id, title, teacher_id FROM courses_2nf;

-- Detect the update anomaly in the old table: one teacher, several emails
SELECT teacher_id, GROUP_CONCAT(DISTINCT teacher_email) AS emails
FROM courses_2nf GROUP BY teacher_id HAVING COUNT(DISTINCT teacher_email) > 1;

-- One-row update now
UPDATE teachers SET email = 'lee@school.example' WHERE teacher_id = 7;

-- Historical fact, not redundancy: keep the price paid on the line
CREATE TABLE order_items (
  order_id   BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  qty        INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,         -- price charged at order time
  PRIMARY KEY (order_id, product_id)
);` },
  quiz: [
    ['course_id → teacher_id → teacher_email makes teacher_email…', ['Partially dependent', 'Transitively dependent', 'Prime'], 1, 'It depends on the key through a non-key column.'],
    ['Is order_items.unit_price redundant with products.price?', ['Yes, remove it', 'No, it records the price charged at that time', 'Only in 2NF'], 1, 'Historical facts belong to the transaction.'],
    ['Which phrase summarises 3NF?', ['Atomic values', 'The key, the whole key, and nothing but the key', 'No NULLs'], 1, '1NF/2NF/3NF in one sentence.'],
  ],
},

'bcnf-4nf-5nf': {
  min: 18,
  learn: ['State Boyce–Codd normal form and how it differs from 3NF', 'Recognise a table that is 3NF but not BCNF', 'Understand multi-valued dependencies and 4NF', 'Understand join dependencies and 5NF at a practical level', 'Know the trade-off: BCNF can lose dependency preservation', 'Decide how far to normalize in practice'],
  met: ['Normal form', 'Spurious combinations', 'Anomalies left', 'Tables'],
  nodes: {
    tut: { k: 'chips', x: 270, y: 90, w: 520, l: 'tutoring (student, subject, tutor)', c: ['Ada · Maths · Dr Lee', 'Ada · Physics · Dr Ng', 'Alan · Maths · Dr Ray', 'Grace · Maths · Dr Lee'] },
    fdA: { x: 160, y: 250, l: '(student, subject) → tutor', i: 'key', sub: 'key', w: 250 },
    fdB: { x: 480, y: 250, l: 'tutor → subject', i: 'route', sub: 'determinant not a key', w: 250 },
    mv: { k: 'chips', x: 820, y: 250, w: 280, l: 'course_offer (course, teacher, book)', c: ['DB · Lee · Codd', 'DB · Lee · Date', 'DB · Ray · Codd', 'DB · Ray · Date'] },
    t1: { k: 'db', x: 200, y: 410, l: 'tutor_subject', i: 'user', sub: 'tutor → subject', w: 210 },
    t2: { k: 'db', x: 520, y: 410, l: 'student_tutor', i: 'link', sub: '(student, tutor)', w: 210 },
    note: { k: 'text', x: 840, y: 430, w: 380, l: 'NF', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond 3NF', h: 'When 3NF is not quite enough',
      p: ['Most real schemas that reach 3NF are also in the stricter forms below. But there are specific patterns where anomalies survive 3NF, and they appear in interviews and in tricky domains (scheduling, assignments, catalogues). This lesson covers **BCNF** (Boyce–Codd), **4NF** (multi-valued dependencies) and **5NF** (join dependencies).', 'Rules for the example: each tutor teaches exactly one subject; for each subject, a student has exactly one tutor; a subject can have several tutors.'],
      c: ['key', 'BCNF, 4NF and 5NF catch the rarer redundancies that 3NF allows.'],
      show: ['tut', 'note'], o: { note: { t: 'tutor → subject · (student, subject) → tutor' } }, m: ['3NF', '?', '?', '1'] },
    { tag: 'CONCEPT', n: 'BCNF', h: 'BCNF: every determinant is a key',
      p: ['**Boyce–Codd normal form**: for every non-trivial dependency X → Y, **X must be a superkey**. 3NF allowed an exception when Y is a prime attribute; BCNF does not.', 'In `tutoring(student, subject, tutor)`: candidate keys are (student, subject) and (student, tutor). The dependency `tutor → subject` has a determinant (tutor) that is **not** a superkey, but subject is prime (part of a key), so the table is in 3NF yet **violates BCNF**. Symptom: “Dr Lee teaches Maths” is repeated for every student Dr Lee tutors.'],
      c: ['key', 'BCNF: the left side of every dependency must be a (super)key. No exceptions.'],
      add: ['fdA', 'fdB'], o: { fdA: { s: 'good' }, fdB: { s: 'bad' }, tut: { bad: [0, 3] }, note: { t: 'tutor → subject, but tutor is not a key → 3NF ✓ BCNF ✗' } }, f: [['tut', 'fdB', 'bad', '']], m: ['3NF', '?', '+1', '1'] },
    { tag: 'THEORY', n: 'Dependency preservation', h: 'Theory: the price of BCNF, lost dependencies',
      p: ['BCNF can always be reached losslessly, but sometimes only by giving up **dependency preservation**. In the tutoring example the dependencies are (student, subject) → tutor and tutor → subject. BCNF requires splitting on tutor → subject: `tutors(tutor, subject)` and `assignments(student, tutor)`. Both tables are in BCNF, and joining them rebuilds the original.',
        'But the rule (student, subject) → tutor (“a student has one tutor per subject”) now spans two tables: no single table contains student, subject and tutor together, so no primary or unique key can enforce it. A student could be assigned two tutors who both teach Maths, and neither table would object. Enforcing it now needs a trigger or application logic.',
        'This is the classic trade-off. The 3NF design keeps one table where (student, subject) is a key, so the rule is enforced, but the fact “tutor X teaches subject Y” is repeated (an update anomaly is possible). The BCNF design removes the redundancy but loses the cheap enforcement. Designers usually pick 3NF here, or BCNF plus a trigger, depending on which anomaly is more dangerous in the domain.'],
      c: ['warn', 'BCNF decomposition can split a rule across tables so no key can enforce it. 3NF always preserves dependencies.'],
      o: { note: { t: '(student, subject) → tutor + tutor → subject · BCNF split → rule needs a trigger · 3NF keeps it as a key' } } },
    { tag: 'SOLUTION', n: 'Decompose', h: 'BCNF decomposition',
      p: ['Split on the violating dependency: `tutor_subject(tutor PK, subject)` and `student_tutor(student, tutor, PK (student, tutor))`. “Dr Lee teaches Maths” is stored once. The decomposition is lossless because tutor is the key of tutor_subject.', 'The cost: the rule “a student has only one tutor per subject” (`(student, subject) → tutor`) can no longer be enforced by a key in a single table, since student and subject now live in different tables. BCNF decomposition is not always **dependency-preserving**; you may need a trigger or application check for that rule.'],
      c: ['warn', 'BCNF can split a dependency across tables, so some rules then need triggers or checks.'],
      add: ['t1', 't2'], o: { tut: { s: 'dim' }, t1: { s: 'good' }, t2: { s: 'good' }, note: { t: 'tutor_subject(tutor → subject) · student_tutor(student, tutor) — lossless, not dependency-preserving' } }, f: [['t2', 't1', 'good', 'tutor FK']], m: ['+BCNF', '?', '+0', '+2'] },
    { tag: 'CONCEPT', n: 'MVD', h: 'Multi-valued dependencies and 4NF',
      p: ['A course is taught by several teachers and uses several books, **independently**: any teacher may use any book. Storing `course_offer(course, teacher, book)` forces every combination: 2 teachers × 2 books = 4 rows for one course. Adding a third book requires adding a row for **each** teacher; forget one and the data claims that teacher does not use that book.', 'This is a **multi-valued dependency**: `course ↠ teacher` and `course ↠ book`, two independent lists for the same key. The table has no functional dependencies at all (it is BCNF), yet it is redundant.'],
      c: ['key', 'Two independent lists in one table force a Cartesian product of rows.'],
      add: ['mv'], o: { mv: { bad: [1, 3] }, note: { t: 'course ↠ teacher, course ↠ book (independent) → teachers × books rows' } }, m: ['BCNF', '!4 for 4 facts', '1', '2'] },
    { tag: 'SOLUTION', n: '4NF', h: '4NF: one independent fact per table',
      p: ['**Fourth normal form**: BCNF and no non-trivial multi-valued dependencies other than on a key. Fix: `course_teachers(course, teacher)` and `course_books(course, book)`. Two teachers and two books are now 2 + 2 = 4 rows instead of 4 combinations; with 5 teachers and 6 books, 11 rows instead of 30. Adding a book is one row.', 'If the combinations were **not** independent (Dr Lee uses only Codd), then (course, teacher, book) is a real three-way fact and must stay in one table.'],
      c: ['tip', 'Ask: are these lists independent of each other? If yes, separate tables.'],
      o: { mv: { c: ['course_teachers: DB·Lee, DB·Ray', 'course_books: DB·Codd, DB·Date'], bad: [], hl: [0, 1] }, note: { t: '5 teachers × 6 books: 30 rows → 11 rows' } }, m: ['+4NF', '+0', '0', '+4'] },
    { tag: 'CONCEPT', n: '5NF', h: '5NF: join dependencies (briefly)',
      p: ['**Fifth normal form** concerns facts that can be reconstructed from three or more smaller tables but not from any two. Classic example: suppliers supply parts, parts are used in projects, suppliers serve projects, plus a business rule “if a supplier supplies a part, the part is used in a project, and the supplier serves that project, then the supplier supplies that part to that project”. Under that rule, `(supplier, part, project)` can be split into three pairwise tables and rejoined losslessly.', 'Without such a rule, the three-way table is the correct design. 5NF violations are rare in practice; recognising that a three-way relationship might be derivable is the useful takeaway.'],
      c: ['tip', '5NF matters only when a business rule makes a multi-way fact derivable from its pairwise parts.'],
      o: { note: { t: '(supplier, part, project) = ⋈ of (supplier, part), (part, project), (supplier, project) only under a rule' } } },
    { tag: 'CONCEPT', n: 'Beyond 5NF', h: 'Beyond 5NF: 6NF and domain-key normal form',
      p: ['Two further forms exist, mostly in theory and in specialised systems. **Sixth normal form** (6NF), defined by Date, Darwen and Lorentzos for temporal data, decomposes a table until each one holds a key plus **at most one** other attribute: `customer_name(customer_id, valid_from, name)`, `customer_city(customer_id, valid_from, city)`. Each attribute can then change at its own time with its own history. Anchor modeling and some data-warehouse vault designs use this style.',
        '**Domain-key normal form** (DKNF, Fagin 1981) is the ideal: every constraint on the table is a logical consequence of its domain constraints (types) and key constraints. Such a table cannot have any modification anomaly at all. It is a useful target to think about (“can every rule be expressed as a type or a key?”), but there is no general algorithm to reach it.',
        'For everyday work the hierarchy that matters is: 1NF (atomic values) → 3NF (one fact, one place) → BCNF where it does not cost a rule → 4NF when independent multi-valued facts share a table. Higher forms are worth recognising in an interview and in temporal or warehouse designs.'],
      c: ['tip', 'Practical target: 3NF/BCNF, plus 4NF when two independent lists share a table. 6NF is for temporal designs.'],
      table: [['Form', 'Removes'], ['1NF', 'repeating groups, non-atomic values'], ['2NF', 'partial dependencies'], ['3NF', 'transitive dependencies'], ['BCNF', 'any non-superkey determinant'], ['4NF', 'independent multi-valued facts'], ['5NF', 'join dependencies'], ['6NF', 'more than one non-key attribute (temporal)']],
      o: { note: { t: '1NF → 2NF → 3NF → BCNF → 4NF → 5NF → (6NF, DKNF): each removes one more kind of redundancy' } } },
    { tag: 'TRADE-OFF', n: 'How far?', h: 'Trade-off: how far to normalize',
      p: ['For transactional (OLTP) schemas, aim for **3NF/BCNF** by default: it eliminates the anomalies that cause real bugs. Check for independent multi-valued facts (4NF) whenever a table has two “list” columns. 5NF rarely needs explicit attention.', 'Analytics (OLAP) schemas often deliberately denormalize into star schemas for read speed; that is the next lesson. Either way, normalize first so you know exactly what you are giving up when you denormalize.'],
      c: ['key', 'Normalize to BCNF by default, check 4NF for independent lists, denormalize only on purpose.'],
      o: { note: { t: 'OLTP: 3NF/BCNF (+4NF check) · OLAP: star schemas · always know the dependencies' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: BCNF, 4NF, 5NF',
      table: [['Form', 'Requirement', 'Typical violation'], ['3NF', 'X → A: X superkey or A prime', 'Transitive dependency'], ['BCNF', 'Every determinant is a superkey', 'tutor → subject with key (student, subject)'], ['4NF', 'No independent multi-valued facts', 'course × teachers × books'], ['5NF', 'No non-trivial join dependency', 'Supplier/part/project with a rule'], ['Cost', 'BCNF may not preserve dependencies', 'Needs triggers/checks']],
      c: ['tip', 'Next: denormalization on purpose.'],
      o: { note: { t: 'Every determinant a key; every list in its own table.' } }, m: ['4NF', '0', '0', '4'] },
  ],
  code: { title: 'SQL', src: `-- 3NF but not BCNF: tutor → subject, tutor is not a key
CREATE TABLE tutoring (
  student VARCHAR(50), subject VARCHAR(50), tutor VARCHAR(50),
  PRIMARY KEY (student, subject)
);

-- BCNF decomposition
CREATE TABLE tutor_subject (
  tutor   VARCHAR(50) PRIMARY KEY,
  subject VARCHAR(50) NOT NULL
);
CREATE TABLE student_tutor (
  student VARCHAR(50), tutor VARCHAR(50),
  PRIMARY KEY (student, tutor),
  FOREIGN KEY (tutor) REFERENCES tutor_subject(tutor)
);
-- Lost dependency (student, subject) → tutor must now be checked, e.g. with a trigger:
DELIMITER //
CREATE TRIGGER one_tutor_per_subject BEFORE INSERT ON student_tutor FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM student_tutor st JOIN tutor_subject a ON a.tutor = st.tutor
             JOIN tutor_subject b ON b.tutor = NEW.tutor
             WHERE st.student = NEW.student AND a.subject = b.subject) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Student already has a tutor for this subject';
  END IF;
END //
DELIMITER ;

-- 4NF: independent multi-valued facts in separate tables
CREATE TABLE course_teachers (course VARCHAR(50), teacher VARCHAR(50), PRIMARY KEY (course, teacher));
CREATE TABLE course_books    (course VARCHAR(50), book    VARCHAR(100), PRIMARY KEY (course, book));

-- All valid (teacher, book) combinations, when you need them
SELECT t.course, t.teacher, b.book
FROM course_teachers t JOIN course_books b ON b.course = t.course;` },
  quiz: [
    ['What does BCNF require beyond 3NF?', ['No NULLs', 'Every determinant must be a superkey, with no prime-attribute exception', 'Single-column keys'], 1, 'tutor → subject violates it.'],
    ['course ↠ teacher and course ↠ book are independent. The 4NF fix is…', ['One table (course, teacher, book)', 'Two tables: course_teachers and course_books', 'A JSON column'], 1, 'Separate independent lists.'],
    ['What can BCNF decomposition lose?', ['Data', 'Dependency preservation (some rules need triggers/checks)', 'Primary keys'], 1, 'It stays lossless but may split a dependency.'],
  ],
},

'denormalization': {
  min: 15,
  learn: ['Explain why and when to denormalize deliberately', 'Use cached aggregates, duplicated columns and summary tables', 'Keep denormalized data consistent with transactions, triggers or jobs', 'Know star schemas for analytics', 'Measure before denormalizing', 'Tell snapshots (correct) from caches (denormalized)'],
  met: ['Dashboard query time', 'Joins per request', 'Consistency risk', 'Write cost'],
  nodes: {
    norm: { k: 'db', x: 160, y: 120, l: 'Normalized OLTP', i: 'db', sub: '3NF / BCNF', w: 200 },
    dash: { x: 520, y: 120, l: 'Product page', i: 'eye', sub: '5 joins + COUNT reviews', w: 220 },
    cache: { k: 'db', x: 860, y: 120, l: 'products.review_count', i: 'layers', sub: 'cached aggregate', w: 230 },
    trig: { x: 860, y: 280, l: 'Keep in sync', i: 'gear', sub: 'transaction / trigger / job', w: 230 },
    star: { k: 'db', x: 520, y: 330, l: 'Star schema', i: 'chart', sub: 'fact_sales + dimensions', w: 220 },
    note: { k: 'text', x: 200, y: 400, w: 340, l: 'TRADE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Slow page', h: 'A normalized schema, a slow page',
      p: ['The product page shows the product, its category name, the average rating and the review count. With a normalized schema, each page view joins products, categories and reviews and aggregates thousands of review rows. At 2,000 page views per second, the database spends most of its time recomputing the same counts.', 'Normalization optimises for correct writes. Some read paths need a different trade-off.'],
      c: ['key', 'Denormalization = storing redundant or derived data on purpose, to make specific reads cheaper.'],
      show: ['norm', 'dash', 'note'], o: { dash: { s: 'bad', sub: 'AVG + COUNT over 12,000 reviews' }, note: { t: 'p95 page query 180 ms × 2,000/s' } }, f: [['norm', 'dash', 'bad', '5 joins + aggregates']], m: ['!180 ms', '!5', '0', 'low'] },
    { tag: 'THEORY', n: 'Read vs write', h: 'Theory: normalization optimises writes, denormalization reads',
      p: ['A normalized schema stores each fact once, so every **write** touches one place and cannot create contradictions. The cost moves to **reads**: answering a question may require joining several tables and aggregating many rows. Denormalization deliberately stores some facts more than once (copied columns, precomputed totals, pre-joined tables) so that frequent reads become cheaper, and accepts that writes must now keep the copies in sync.',
        'So the decision is a **workload** question. Systems where writes dominate and correctness is paramount (payments, inventory, bookings: OLTP) benefit most from normalization. Systems where large reads dominate and data arrives in controlled batches (reporting, analytics: OLAP) benefit from denormalized shapes such as star schemas and wide tables, because the copies are rebuilt by the loading process rather than kept in sync by every transaction.',
        'Denormalization is also different from **never normalising**. You start from a correct normalized model, then introduce specific, documented redundancy for a measured read problem, with a stated mechanism that keeps it consistent. A schema that was never normalized has redundancy nobody chose and nothing maintains.'],
      c: ['key', 'Normalize for correct writes; denormalize specific reads after measuring, with a plan to keep copies in sync.'],
      table: [['', 'Normalized', 'Denormalized'], ['Writes', 'one place, safe', 'several places, must sync'], ['Reads', 'joins + aggregation', 'fewer joins, precomputed'], ['Typical', 'OLTP (orders, payments)', 'OLAP, hot read paths']],
      o: { note: { t: 'OLTP: many small writes → normalize · OLAP / hot reads: big repeated reads → targeted denormalization' } } },
    { tag: 'CONCEPT', n: 'Measure first', h: 'Measure before you denormalize',
      p: ['First try the cheap fixes: the right composite index (`reviews(product_id, rating)` lets MySQL compute COUNT and AVG from the index alone), caching rendered pages or query results in Redis, a read replica. Often these remove the problem without adding redundancy.', 'Denormalize when a measured hot path remains slow and the redundant data has a clear owner and update rule.'],
      c: ['tip', 'Indexes and caches first; denormalize when measurements say it is still needed.'],
      o: { dash: { sub: 'covering index tried: 40 ms' }, note: { t: 'INDEX (product_id, rating) → 40 ms, still heavy at peak' } }, m: ['40 ms', '5', '0', 'low'] },
    { tag: 'SOLUTION', n: 'Cached aggregate', h: 'Cached aggregates on the parent row',
      p: ['Add `review_count INT NOT NULL DEFAULT 0` and `rating_sum INT NOT NULL DEFAULT 0` to products (average = sum / count). The page reads one row. Each new review increments both in the **same transaction** as the insert: `INSERT INTO reviews …; UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + :r WHERE id = :p;`.', 'Store sum and count rather than the average, so updates are simple additions and deletions can subtract exactly.'],
      c: ['key', 'Update the cached value in the same transaction as the source change.'],
      add: ['cache'], o: { cache: { s: 'good' }, dash: { s: 'good', sub: '1 row read' }, note: { t: 'products(review_count, rating_sum) · AVG = rating_sum / NULLIF(review_count, 0)' } }, f: [['cache', 'dash', 'good', '1 row']], d: ['+ Page reads one row', '- Every review write also updates products'], m: ['+2 ms', '+1', '+medium', 'medium'] },
    { tag: 'PROBLEM', n: 'Drift', h: 'When the copies drift',
      p: ['Months later, an admin tool deletes spam reviews with a direct DELETE and does not update the counters. The page shows 12,431 reviews while the table has 12,107. Every write path must maintain the denormalized data: the web app, admin tools, imports, manual fixes.', 'This is the price of denormalization: consistency moves from the schema to your processes.'],
      c: ['warn', 'Each denormalized value is a promise every writer must keep.'],
      add: ['trig'], o: { cache: { s: 'bad', sub: '12,431 vs real 12,107' }, trig: { s: 'bad', sub: 'admin path forgot' }, note: { t: 'DELETE FROM reviews WHERE spam = 1;  -- counters not updated' } }, m: ['2 ms', '1', '!drift', 'medium'] },
    { tag: 'SOLUTION', n: 'Keep in sync', h: 'Three ways to keep it consistent',
      p: ['**Transactions in one code path**: all writes go through one service function that updates both. **Triggers**: `AFTER INSERT/DELETE ON reviews` adjust the counters inside the database, so every writer is covered (at some write cost, and with logic hidden from application code). **Periodic reconciliation**: a nightly job recomputes counts from the source and fixes drift; useful as a safety net for any approach.', 'For values that may lag (dashboards, search indexes), asynchronous updates from an outbox or change data capture (Debezium reading the MySQL binlog) are common.'],
      c: ['tip', 'Pair any denormalization with a reconciliation query that can detect and repair drift.'],
      o: { trig: { s: 'good', sub: 'trigger + nightly reconcile' }, cache: { s: 'good', sub: 'consistent' }, note: { t: 'AFTER DELETE ON reviews → UPDATE products SET review_count = review_count - 1 …' } }, f: [['trig', 'cache', 'good', 'maintain']], m: ['2 ms', '1', '+low', 'medium'] },
    { tag: 'CONCEPT', n: 'Star schema', h: 'Analytics: star schemas',
      p: ['Data warehouses denormalize on a large scale. A **star schema** has a central **fact table** (`fact_sales`: one row per order line with keys and measures: qty, amount) surrounded by wide **dimension tables** (`dim_date`, `dim_product` with category and brand flattened in, `dim_customer` with city and segment). Reports join the fact to a few dimensions and aggregate.', 'Dimensions deliberately repeat attributes (category name on every product row) because they change rarely, are loaded by batch ETL, and make analytical queries simple and fast. The OLTP database stays normalized; the warehouse is built from it.'],
      c: ['key', 'OLTP: normalized for correct writes. OLAP: star schemas for fast, simple reads, loaded by ETL.'],
      add: ['star'], o: { star: { s: 'good' }, note: { t: 'fact_sales(date_key, product_key, customer_key, qty, amount) + dim_date, dim_product, dim_customer' } }, f: [['norm', 'star', 'good', 'ETL nightly']] },
    { tag: 'CASE', n: 'Snapshots', h: 'Case: snapshots are not denormalization',
      p: ['Copying the shipping address onto the order, or the unit price onto the order line, is **not** denormalization: those values are facts about the order at that moment. If the customer moves, the old order must still show where it was shipped. If the product price changes, the invoice must not.', 'Ask: “if the source changes, should this copy change too?” If no, it is a snapshot and belongs in the normalized design. If yes, it is a cache and needs a sync strategy.'],
      c: ['tip', 'Should the copy follow the source? No → snapshot (correct). Yes → cache (denormalized).'],
      o: { note: { t: 'orders.ship_address, order_items.unit_price → snapshots · products.review_count → cache' } } },
    { tag: 'SOLUTION', n: 'Generated & summary', h: 'Built-in helpers: generated columns and summary tables',
      p: ['MySQL offers safer forms of redundancy that the database maintains for you. A **generated column** stores (or computes on read) a value derived from other columns of the same row: `line_total DECIMAL(10,2) AS (qty * unit_price) STORED`. It can never drift, because you cannot write to it directly, and a STORED generated column can be indexed, which speeds up queries that filter or sort on the derived value.',
        'For aggregates across rows (a product’s review count), a **summary table** refreshed by a scheduled job is often simpler and safer than triggers: `INSERT INTO product_stats … SELECT product_id, COUNT(*), AVG(rating) FROM reviews GROUP BY product_id ON DUPLICATE KEY UPDATE …`, run every minute. The page reads one row; the numbers are at most a minute old, and a bug can be fixed by re-running the job, because the source of truth is still the normalized reviews table.',
        'MySQL has no built-in materialized views (PostgreSQL and Oracle do), so summary tables plus a refresh job are the usual MySQL substitute. Decide the acceptable staleness with the business: for a review count, a minute is fine; for an account balance, it is not.'],
      c: ['tip', 'Same-row derivations → generated columns. Cross-row aggregates → summary table refreshed on a schedule.'],
      o: { note: { t: 'line_total AS (qty * unit_price) STORED · product_stats refreshed every minute from reviews' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: denormalization',
      table: [['Technique', 'Keep consistent by'], ['Cached aggregate (count, sum)', 'Same transaction / trigger / reconcile'], ['Duplicated column for reads', 'Trigger or single write path'], ['Summary table', 'Scheduled refresh'], ['Star schema', 'ETL from OLTP'], ['Snapshot', 'Nothing: it is history'], ['Before any of it', 'Indexes, caching, measurement']],
      c: ['tip', 'Try the Normalization Lab’s “price at time of order” option to see snapshot vs redundancy.'],
      o: { note: { t: 'Normalize by default; denormalize with a reason, an owner and a reconciliation.' } }, m: ['2 ms', '1', 'low', 'medium'] },
  ],
  code: { title: 'SQL', src: `-- Cached aggregates on the parent
ALTER TABLE products
  ADD COLUMN review_count INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN rating_sum   INT UNSIGNED NOT NULL DEFAULT 0;

-- Maintain with triggers so every writer is covered
DELIMITER //
CREATE TRIGGER reviews_ai AFTER INSERT ON reviews FOR EACH ROW
  UPDATE products SET review_count = review_count + 1, rating_sum = rating_sum + NEW.rating
  WHERE id = NEW.product_id //
CREATE TRIGGER reviews_ad AFTER DELETE ON reviews FOR EACH ROW
  UPDATE products SET review_count = review_count - 1, rating_sum = rating_sum - OLD.rating
  WHERE id = OLD.product_id //
DELIMITER ;

-- Fast product page read
SELECT name, review_count, ROUND(rating_sum / NULLIF(review_count, 0), 2) AS avg_rating
FROM products WHERE id = 42;

-- Nightly reconciliation: detect and repair drift
UPDATE products p
LEFT JOIN (SELECT product_id, COUNT(*) AS c, SUM(rating) AS s FROM reviews GROUP BY product_id) r
       ON r.product_id = p.id
SET p.review_count = COALESCE(r.c, 0), p.rating_sum = COALESCE(r.s, 0)
WHERE p.review_count <> COALESCE(r.c, 0) OR p.rating_sum <> COALESCE(r.s, 0);

-- Star schema sketch for analytics
CREATE TABLE dim_product (product_key INT PRIMARY KEY, sku VARCHAR(20), name VARCHAR(200),
                          category VARCHAR(50), brand VARCHAR(50));      -- flattened on purpose
CREATE TABLE fact_sales (date_key INT, product_key INT, customer_key INT,
                         qty INT, amount DECIMAL(12,2));
SELECT d.category, SUM(f.amount) FROM fact_sales f JOIN dim_product d USING (product_key) GROUP BY d.category;` },
  quiz: [
    ['What should you try before denormalizing a slow read?', ['Drop foreign keys', 'Indexes, caching, read replicas, and measurement', 'Switch database'], 1, 'Denormalize only when still needed.'],
    ['Why store rating_sum and review_count instead of avg_rating?', ['Smaller', 'Updates and deletes become exact additions/subtractions', 'MySQL cannot store decimals'], 1, 'An average cannot be updated exactly without the count.'],
    ['Is copying the shipping address onto an order denormalization?', ['Yes', 'No, it is a snapshot of a historical fact', 'Only in 3NF'], 1, 'It must not change when the customer moves.'],
  ],
},
};
