UPDATE version_files SET kind = 'other' WHERE kind IN ('dorico', 'vesp64', 'vep64');

ALTER TABLE version_files DROP CONSTRAINT version_files_kind_check;
ALTER TABLE version_files ADD CONSTRAINT version_files_kind_check
    CHECK (kind IN ('musicxml', 'midi', 'audio', 'pdf', 'other'));
