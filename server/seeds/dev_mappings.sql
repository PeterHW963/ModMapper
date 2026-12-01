BEGIN;

CREATE TEMP TABLE seed_universities (
    university_id UUID,
    seed_key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL
) ON COMMIT DROP;

INSERT INTO seed_universities (seed_key, name, country) VALUES
    ('nus', 'National University of Singapore (NUS)', 'Singapore'),
    ('vuw', 'Victoria University of Wellington', 'New Zealand'),
    ('ntnu', 'Norwegian University of Science & Technology', 'Norway');

UPDATE seed_universities AS s
SET university_id = u.id
FROM universities AS u
WHERE (u.name, u.country) = (s.name, s.country);

DO $$
DECLARE
    missing_universities TEXT;
BEGIN
    SELECT string_agg(s.name || ' (' || s.country || ')', ', ')
    INTO missing_universities
    FROM seed_universities AS s
    WHERE s.university_id IS NULL;

    IF missing_universities IS NOT NULL THEN
        RAISE EXCEPTION 'Import missing universities before seeding: %',
            missing_universities;
    END IF;
END;
$$;

CREATE TEMP TABLE seed_mappings (
    partner_key TEXT NOT NULL,
    home_code TEXT NOT NULL,
    home_title TEXT NOT NULL,
    partner_code TEXT NOT NULL,
    partner_title TEXT NOT NULL,
    academic_year SMALLINT NOT NULL,
    semester SMALLINT NOT NULL,
    decision TEXT NOT NULL
) ON COMMIT DROP;

INSERT INTO seed_mappings VALUES
    ('vuw', 'CS2105', 'Introduction to Computer Networks',
     'NWEN243', 'Clouds and Networking', 2025, 1, 'rejected'),
    ('vuw', 'CS2102', 'Database Systems',
     'INFO103', 'Databases', 2025, 1, 'approved'),
    ('vuw', 'CS3241', 'Computer Graphics',
     'CGRA151', 'Introduction to Computer Graphics and Games', 2025, 1, 'approved'),
    ('vuw', 'CS4248', 'Natural Language Processing',
     'AIML332', 'AI Natural Language Processing', 2025, 1, 'approved'),
    ('vuw', 'CS3263', 'Foundations of Artificial Intelligence',
     'AIML232', 'Techniques in Artificial Intelligence', 2025, 1, 'approved'),
    ('vuw', 'CS3213', 'Foundations of Software Engineering',
     'SWEN301', 'Scalable Software Development', 2025, 1, 'rejected'),
    ('vuw', 'CS3219', 'Software Engineering Principles and Pattern',
     'SWEN301', 'Scalable Software Development', 2025, 1, 'approved'),
    ('ntnu', 'CS3219', 'Software Design and Architecture',
     'TDT4250', 'Model-Driven Software Engineering', 2026, 2, 'rejected'),
    ('ntnu', 'CS3244', 'Machine Learning',
     'TDT4173', 'Modern Machine Learning in Practice', 2026, 2, 'rejected'),
    ('ntnu', 'CS3210', 'Parallel Computing',
     'TDT4200', 'Parallel Computing', 2026, 2, 'approved'),
    ('ntnu', 'CS2104', 'Programming Language Concepts',
     'TDT4165', 'Programming Languages', 2026, 2, 'approved'),
    ('ntnu', 'CS3245', 'Information Retrieval',
     'TDT4117', 'Information Retrieval', 2026, 2, 'approved'),
    ('ntnu', 'CS3223', 'Database Systems Implementation',
     'TDT4225', 'Very Large, Distributed Data Volumes', 2026, 2, 'rejected'),
    ('ntnu', 'CS2107', 'Introduction to Information Security',
     'IMT4113', 'Introduction to Cyber and Information Security Technology',
     2026, 2, 'approved');

-- union so repeat modules don't get shown
WITH module_rows (university_key, code, title) AS (
    SELECT 'nus', home_code, home_title
    FROM seed_mappings
    UNION
    SELECT partner_key, partner_code, partner_title
    FROM seed_mappings
)
INSERT INTO modules (university_id, code, title)
SELECT s.university_id, m.code, m.title
FROM module_rows AS m
JOIN seed_universities AS s ON s.seed_key = m.university_key
ON CONFLICT (university_id, code, title) DO NOTHING;

INSERT INTO mappings (
    home_module_id, partner_module_id, academic_year, semester, university_decision
)
SELECT home.id, partner.id, s.academic_year, s.semester, s.decision
FROM seed_mappings AS s
JOIN seed_universities AS hu ON hu.seed_key = 'nus'
JOIN seed_universities AS pu ON pu.seed_key = s.partner_key
LEFT JOIN modules AS home
    ON (home.university_id, home.code, home.title) =
       (hu.university_id, s.home_code, s.home_title)
LEFT JOIN modules AS partner
    ON (partner.university_id, partner.code, partner.title) =
       (pu.university_id, s.partner_code, s.partner_title)
ON CONFLICT (
    home_module_id, partner_module_id, academic_year, semester, university_decision
) DO NOTHING;

COMMIT;