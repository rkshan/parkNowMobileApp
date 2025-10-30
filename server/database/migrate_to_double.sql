-- Migration script to convert DECIMAL coordinates to DOUBLE
-- This will make the database return numbers instead of strings

-- Modify spots table
ALTER TABLE spots 
  MODIFY COLUMN latitude DOUBLE NOT NULL,
  MODIFY COLUMN longitude DOUBLE NOT NULL,
  MODIFY COLUMN price_per_hour DOUBLE DEFAULT 0.00;

-- Modify reservations table
ALTER TABLE reservations 
  MODIFY COLUMN total_price DOUBLE;

-- Recreate the views to reflect the new data types
DROP VIEW IF EXISTS active_reservations;
CREATE OR REPLACE VIEW active_reservations AS
SELECT 
    r.*,
    u.name as user_name,
    u.email as user_email,
    s.title as spot_title,
    s.latitude,
    s.longitude
FROM reservations r
JOIN users u ON r.user_id = u.id
JOIN spots s ON r.spot_id = s.id
WHERE r.status IN ('pending', 'confirmed')
    AND r.end_at > NOW();

DROP VIEW IF EXISTS available_spots;
CREATE OR REPLACE VIEW available_spots AS
SELECT 
    s.*,
    COUNT(r.id) as total_reservations,
    MAX(r.end_at) as last_reserved_until
FROM spots s
LEFT JOIN reservations r ON s.id = r.spot_id 
    AND r.status IN ('pending', 'confirmed')
    AND r.end_at > NOW()
WHERE s.is_available = TRUE
GROUP BY s.id;

SELECT 'Migration completed successfully!' as status;
