CREATE TABLE IF NOT EXISTS visits(created TEXT DEFAULT CURRENT_TIMESTAMP,project TEXT, device TEXT,network TEXT,city TEXT,ip TEXT);
CREATE INDEX IF NOT EXISTS visits_created ON visits(created);
