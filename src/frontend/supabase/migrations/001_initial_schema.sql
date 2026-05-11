-- ============================================================
-- BONO Legal Platform — Initial Schema Migration
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── PROFILES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'User' CHECK (role IN ('Admin', 'User', 'Lawyer')),
  phone         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_first_login BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── LAWYERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lawyers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  specialization  TEXT NOT NULL,
  bar_number      TEXT NOT NULL,
  experience      INTEGER NOT NULL DEFAULT 0,
  bio             TEXT,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  phone           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at     TIMESTAMPTZ
);

-- ─── CASES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cases (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lawyer_id   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL,
  case_type   TEXT NOT NULL DEFAULT 'Online' CHECK (case_type IN ('Online', 'Offline')),
  status      TEXT NOT NULL DEFAULT 'Pending'
              CHECK (status IN ('Pending','InProgress','InReview','Approved','Rejected','Resolved')),
  phone       TEXT,
  address     TEXT,
  lawyer_name TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CASE DOCUMENTS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_documents (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id    UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── HELPLINES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS helplines (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  category     TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
);

-- ─── CASE FILING LINKS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_filing_links (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_type   TEXT NOT NULL,
  title       TEXT NOT NULL,
  url         TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

-- ─── CASE INFO ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_info (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category      TEXT NOT NULL UNIQUE,
  definition    TEXT NOT NULL,
  legal_sections TEXT[] NOT NULL DEFAULT '{}',
  solutions     TEXT[] NOT NULL DEFAULT '{}',
  steps         TEXT[] NOT NULL DEFAULT '{}',
  required_docs TEXT[] NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── NOTIFICATIONS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'System'
             CHECK (type IN ('CaseUpdate', 'LawyerAssigned', 'Message', 'System')),
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── LAWYER CARDS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lawyer_cards (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lawyer_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  lawyer_name       TEXT NOT NULL,
  specialization    TEXT NOT NULL,
  experience        TEXT NOT NULL,
  contact_email     TEXT NOT NULL,
  contact_phone     TEXT NOT NULL,
  profile_image_url TEXT,
  bio               TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ASSIGNMENTS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS assignments (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id    UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lawyer_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status     TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── MESSAGES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id     UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  sender_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('Admin', 'User', 'Lawyer')),
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read        BOOLEAN NOT NULL DEFAULT FALSE
);

-- ─── CASE COMMENTS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_comments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id     UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  author_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('Admin', 'User', 'Lawyer')),
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── COMPLAINTS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS complaints (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_name   TEXT NOT NULL,
  subject     TEXT NOT NULL,
  description TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Resolved', 'Closed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── LAWYER REQUESTS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS lawyer_requests (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_name    TEXT NOT NULL,
  case_details TEXT NOT NULL,
  phone        TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_lawyers_user_id      ON lawyers(user_id);
CREATE INDEX IF NOT EXISTS idx_lawyers_status        ON lawyers(status);
CREATE INDEX IF NOT EXISTS idx_cases_user_id         ON cases(user_id);
CREATE INDEX IF NOT EXISTS idx_cases_lawyer_id       ON cases(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_cases_status          ON cases(status);
CREATE INDEX IF NOT EXISTS idx_case_documents_case   ON case_documents(case_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user    ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read    ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_assignments_case      ON assignments(case_id);
CREATE INDEX IF NOT EXISTS idx_assignments_user      ON assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_lawyer    ON assignments(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_messages_case         ON messages(case_id);
CREATE INDEX IF NOT EXISTS idx_case_comments_case    ON case_comments(case_id);
CREATE INDEX IF NOT EXISTS idx_complaints_user       ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_lawyer_requests_user  ON lawyer_requests(user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases            ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_documents   ENABLE ROW LEVEL SECURITY;
ALTER TABLE helplines        ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_filing_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_info        ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_cards     ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages         ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_comments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints       ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_requests  ENABLE ROW LEVEL SECURITY;

-- ─── Helper function: check if current user is admin ─────────
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'Admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ─── PROFILES policies ───────────────────────────────────────
CREATE POLICY "profiles_select_own"   ON profiles FOR SELECT USING (id = auth.uid() OR is_admin());
CREATE POLICY "profiles_insert_own"   ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own"   ON profiles FOR UPDATE USING (id = auth.uid() OR is_admin());

-- ─── LAWYERS policies ────────────────────────────────────────
CREATE POLICY "lawyers_insert_any"    ON lawyers FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "lawyers_select"        ON lawyers FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "lawyers_update_admin"  ON lawyers FOR UPDATE USING (is_admin() OR user_id = auth.uid());
CREATE POLICY "lawyers_delete_admin"  ON lawyers FOR DELETE USING (is_admin());

-- ─── CASES policies ──────────────────────────────────────────
CREATE POLICY "cases_select"    ON cases FOR SELECT
  USING (user_id = auth.uid() OR lawyer_id = auth.uid() OR is_admin());
CREATE POLICY "cases_insert"    ON cases FOR INSERT WITH CHECK (user_id = auth.uid() OR is_admin());
CREATE POLICY "cases_update"    ON cases FOR UPDATE
  USING (user_id = auth.uid() OR lawyer_id = auth.uid() OR is_admin());
CREATE POLICY "cases_delete"    ON cases FOR DELETE USING (user_id = auth.uid() OR is_admin());

-- ─── CASE DOCUMENTS policies ─────────────────────────────────
CREATE POLICY "case_docs_select" ON case_documents FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM cases c WHERE c.id = case_id
    AND (c.user_id = auth.uid() OR c.lawyer_id = auth.uid() OR is_admin())
  ));
CREATE POLICY "case_docs_insert" ON case_documents FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM cases c WHERE c.id = case_id
    AND (c.user_id = auth.uid() OR c.lawyer_id = auth.uid() OR is_admin())
  )
);
CREATE POLICY "case_docs_delete" ON case_documents FOR DELETE
  USING (is_admin());

-- ─── HELPLINES policies ──────────────────────────────────────
CREATE POLICY "helplines_select" ON helplines FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "helplines_admin"  ON helplines FOR ALL  USING (is_admin());

-- ─── CASE FILING LINKS policies ──────────────────────────────
CREATE POLICY "cfl_select" ON case_filing_links FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "cfl_admin"  ON case_filing_links FOR ALL  USING (is_admin());

-- ─── CASE INFO policies ──────────────────────────────────────
CREATE POLICY "case_info_select" ON case_info FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "case_info_admin"  ON case_info FOR ALL  USING (is_admin());

-- ─── NOTIFICATIONS policies ──────────────────────────────────
CREATE POLICY "notif_select_own"  ON notifications FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "notif_insert"      ON notifications FOR INSERT WITH CHECK (is_admin() OR user_id = auth.uid());
CREATE POLICY "notif_update_own"  ON notifications FOR UPDATE USING (user_id = auth.uid() OR is_admin());

-- ─── LAWYER CARDS policies ───────────────────────────────────
CREATE POLICY "cards_select"     ON lawyer_cards FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "cards_insert"     ON lawyer_cards FOR INSERT WITH CHECK (lawyer_id = auth.uid() OR is_admin());
CREATE POLICY "cards_update"     ON lawyer_cards FOR UPDATE USING (lawyer_id = auth.uid() OR is_admin());
CREATE POLICY "cards_delete"     ON lawyer_cards FOR DELETE USING (lawyer_id = auth.uid() OR is_admin());

-- ─── ASSIGNMENTS policies ────────────────────────────────────
CREATE POLICY "assignments_select" ON assignments FOR SELECT
  USING (user_id = auth.uid() OR lawyer_id = auth.uid() OR is_admin());
CREATE POLICY "assignments_admin"  ON assignments FOR ALL USING (is_admin());

-- ─── MESSAGES policies ───────────────────────────────────────
CREATE POLICY "messages_select" ON messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM cases c WHERE c.id = case_id
    AND (c.user_id = auth.uid() OR c.lawyer_id = auth.uid() OR is_admin())
  ));
CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (sender_id = auth.uid() OR is_admin());
CREATE POLICY "messages_update" ON messages FOR UPDATE USING (sender_id = auth.uid() OR is_admin());

-- ─── CASE COMMENTS policies ──────────────────────────────────
CREATE POLICY "comments_select" ON case_comments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM cases c WHERE c.id = case_id
    AND (c.user_id = auth.uid() OR c.lawyer_id = auth.uid() OR is_admin())
  ));
CREATE POLICY "comments_insert" ON case_comments FOR INSERT
  WITH CHECK (author_id = auth.uid() OR is_admin());

-- ─── COMPLAINTS policies ─────────────────────────────────────
CREATE POLICY "complaints_select" ON complaints FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "complaints_insert" ON complaints FOR INSERT WITH CHECK (user_id = auth.uid() OR is_admin());
CREATE POLICY "complaints_update" ON complaints FOR UPDATE USING (is_admin());

-- ─── LAWYER REQUESTS policies ────────────────────────────────
CREATE POLICY "lr_select" ON lawyer_requests FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "lr_insert" ON lawyer_requests FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "lr_update" ON lawyer_requests FOR UPDATE USING (is_admin());

-- ============================================================
-- SEED DATA
-- ============================================================

-- NOTE: Admin and seeded lawyer users must first be created via
-- Supabase Auth Dashboard (auth.users). Then insert their profiles here.
-- Replace the UUIDs below with the actual auth.users IDs after creation.

-- Admin profile (create user admin@gmail.com in Supabase Auth first)
-- INSERT INTO profiles (id, email, name, role, phone, is_first_login)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'admin@gmail.com', 'Admin', 'Admin', '9999999999', FALSE);

-- Lawyer profile (create user priya@bono.law in Supabase Auth first)
-- INSERT INTO profiles (id, email, name, role, phone, is_first_login)
-- VALUES ('00000000-0000-0000-0000-000000000002', 'priya@bono.law', 'Priya Sharma', 'Lawyer', '9876543210', FALSE);

-- INSERT INTO lawyers (user_id, name, email, specialization, bar_number, experience, bio, status, phone, approved_at)
-- VALUES ('00000000-0000-0000-0000-000000000002', 'Priya Sharma', 'priya@bono.law',
--         'Family Law', 'BAR12345', 8,
--         'Experienced family lawyer specializing in divorce, custody and domestic violence cases.',
--         'approved', '9876543210', NOW());

-- ─── Helplines seed ──────────────────────────────────────────
INSERT INTO helplines (name, phone_number, category, status) VALUES
  ('Legal Aid India',  '15100', 'Legal Aid',    'active'),
  ('National Emergency','112',  'Emergency',    'active'),
  ('Women Helpline',   '1091',  'Women Safety', 'active'),
  ('Child Helpline',   '1098',  'Child Welfare','active'),
  ('Police',           '100',   'Emergency',    'active'),
  ('Ambulance',        '108',   'Medical',      'active'),
  ('Cyber Crime',      '1930',  'Cyber Crime',  'active')
ON CONFLICT DO NOTHING;

-- ─── Case filing links seed ──────────────────────────────────
INSERT INTO case_filing_links (case_type, title, url, description) VALUES
  ('Civil Case',          'eCourts Portal',             'https://ecourts.gov.in',           'File civil cases online via the official eCourts portal.'),
  ('Consumer Complaint',  'National Consumer Helpline', 'https://consumerhelpline.gov.in',  'Register consumer complaints online.'),
  ('Cyber Crime',         'Cyber Crime Reporting Portal','https://cybercrime.gov.in',       'Report cybercrime incidents to national cybercrime portal.')
ON CONFLICT DO NOTHING;

-- ─── Case info seed ──────────────────────────────────────────
INSERT INTO case_info (category, definition, legal_sections, solutions, steps, required_docs) VALUES
  (
    'Cyber Crime',
    'Cybercrime refers to criminal activities carried out using computers, networks, or internet-connected devices. It includes hacking, online fraud, identity theft, cyberbullying, and data breaches.',
    ARRAY[
      'IT Act Section 66 – Computer-related offences',
      'IT Act Section 66C – Identity theft',
      'IT Act Section 66D – Cheating by personation using computer resource',
      'IT Act Section 67 – Publishing obscene material',
      'IT Act Section 72 – Breach of confidentiality'
    ],
    ARRAY[
      'File a complaint at cybercrime.gov.in',
      'Contact your local cyber cell',
      'Preserve all digital evidence',
      'Report to bank if financial fraud occurred',
      'Change passwords immediately'
    ],
    ARRAY[
      '1. Collect evidence (screenshots, emails, transaction records)',
      '2. Visit cybercrime.gov.in or nearest cyber police station',
      '3. File FIR with complete details',
      '4. Obtain FIR copy',
      '5. Follow up with cyber cell'
    ],
    ARRAY[
      'Identity proof (Aadhaar/PAN)',
      'Evidence of cybercrime (screenshots, emails, bank statements)',
      'Device details if applicable',
      'Written complaint describing the incident'
    ]
  ),
  (
    'Family Disputes',
    'Family disputes encompass legal conflicts within families including divorce, child custody, maintenance, inheritance, domestic violence, and matrimonial property disputes.',
    ARRAY[
      'Hindu Marriage Act 1955 – Section 13 (Divorce)',
      'Hindu Marriage Act 1955 – Section 14 (Divorce by mutual consent)',
      'Protection of Women from Domestic Violence Act 2005',
      'Hindu Succession Act 1956',
      'Special Marriage Act 1954'
    ],
    ARRAY[
      'Attempt mediation before litigation',
      'Consult a family lawyer',
      'File for legal separation or divorce if required',
      'Seek protection order under DV Act if domestic violence is involved'
    ],
    ARRAY[
      '1. Consult a family lawyer',
      '2. Attempt mediation/counselling',
      '3. File petition in Family Court',
      '4. Attend hearings',
      '5. Obtain court decree'
    ],
    ARRAY[
      'Marriage certificate',
      'Birth certificates of children',
      'Income proof',
      'Property documents',
      'Medical records (if DV case)',
      'Address proof',
      'Identity proof'
    ]
  ),
  (
    'Criminal Cases',
    'Criminal cases involve offenses against the state or society where a person allegedly violates criminal laws and may face punishment including imprisonment, fines, or both.',
    ARRAY[
      'Indian Penal Code (IPC) 1860 – covers all major criminal offences',
      'Code of Criminal Procedure (CrPC) 1973 – governs procedure',
      'Bharatiya Nyaya Sanhita (BNS) 2023 – replaces IPC from 2024'
    ],
    ARRAY[
      'File FIR at police station',
      'Seek anticipatory bail if arrest feared',
      'Engage a criminal defence lawyer',
      'Present evidence and witnesses',
      'Appeal if convicted'
    ],
    ARRAY[
      '1. File FIR at the nearest police station',
      '2. Obtain FIR copy',
      '3. Hire a criminal lawyer',
      '4. Attend bail hearing if applicable',
      '5. Participate in trial proceedings'
    ],
    ARRAY[
      'Identity proof',
      'Complaint in writing',
      'Evidence (if any)',
      'Medical reports (in assault/injury cases)',
      'Witness details'
    ]
  )
ON CONFLICT (category) DO NOTHING;
