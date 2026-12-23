-- Which form a lead came from, and the fields beyond name, email, message and language.
ALTER TABLE leads ADD COLUMN form TEXT NOT NULL DEFAULT 'contact';
ALTER TABLE leads ADD COLUMN details TEXT NOT NULL DEFAULT '{}';
