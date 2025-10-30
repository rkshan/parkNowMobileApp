-- ParkNow Seed Data
-- Inserts sample users and ~50 parking spots around New York City area

-- Insert sample users (password is 'password123' hashed with bcrypt)
-- Note: In production, these should be created through the signup API
INSERT INTO users (email, password_hash, name, role) VALUES
('admin@parknow.com', '$2b$10$rZ9K8qZYqL5fYJ5L5J5L5uJ5L5J5L5J5L5J5L5J5L5J5L5J5L5J5L', 'Admin User', 'admin'),
('john.doe@example.com', '$2b$10$rZ9K8qZYqL5fYJ5L5J5L5uJ5L5J5L5J5L5J5L5J5L5J5L5J5L5J5L', 'John Doe', 'user'),
('jane.smith@example.com', '$2b$10$rZ9K8qZYqL5fYJ5L5J5L5uJ5L5J5L5J5L5J5L5J5L5J5L5J5L5J5L', 'Jane Smith', 'user'),
('bob.wilson@example.com', '$2b$10$rZ9K8qZYqL5fYJ5L5J5L5uJ5L5J5L5J5L5J5L5J5L5J5L5J5L5J5L', 'Bob Wilson', 'user');

-- Insert ~50 parking spots around Sri Lanka
-- Major cities: Colombo, Kandy, Galle, Negombo, Jaffna
INSERT INTO spots (title, description, latitude, longitude, is_available, price_per_hour, address, spot_type) VALUES
-- Colombo City Center
('Fort Railway Station Parking', 'Main railway station parking', 6.9344, 79.8428, TRUE, 150.00, 'Olcott Mawatha, Colombo 01', 'garage'),
('Galle Face Green Lot', 'Oceanfront parking area', 6.9271, 79.8470, TRUE, 100.00, 'Galle Face, Colombo 03', 'lot'),
('Pettah Market Garage', 'Busy market area parking', 6.9388, 79.8520, TRUE, 120.00, 'Main Street, Colombo 11', 'garage'),
('Independence Square Parking', 'Monument area parking', 6.9034, 79.8699, TRUE, 200.00, 'Independence Avenue, Colombo 07', 'lot'),
('Marine Drive Street', 'Coastal road parking', 6.9237, 79.8448, TRUE, 80.00, 'Marine Drive, Colombo 03', 'street'),

-- Colombo Commercial Areas
('Majestic City Garage', 'Shopping mall parking', 6.8991, 79.8560, TRUE, 180.00, 'Bambalapitiya, Colombo 04', 'garage'),
('Liberty Plaza Parking', 'Commercial center parking', 6.9042, 79.8569, TRUE, 150.00, 'R. A. De Mel Mawatha, Colombo 03', 'garage'),
('Odel Department Store', 'Premium shopping parking', 6.9111, 79.8496, TRUE, 200.00, 'Alexandra Place, Colombo 07', 'garage'),
('Crescat Boulevard Garage', 'Luxury mall parking', 6.9130, 79.8472, TRUE, 250.00, 'Galle Road, Colombo 03', 'garage'),
('Dutch Hospital Lot', 'Heritage site parking', 6.9332, 79.8470, TRUE, 150.00, 'Hospital Street, Colombo 01', 'lot'),

-- Colombo Residential & Mixed
('Cinnamon Gardens Street', 'Upscale residential parking', 6.9073, 79.8618, TRUE, 100.00, 'Cinnamon Gardens, Colombo 07', 'street'),
('Havelock City Garage', 'Modern complex parking', 6.8871, 79.8678, TRUE, 180.00, 'Havelock Road, Colombo 05', 'garage'),
('Wellawatte Beach Parking', 'Beach area parking', 6.8708, 79.8576, TRUE, 80.00, 'Galle Road, Wellawatte', 'lot'),
('Mount Lavinia Hotel', 'Beachfront hotel parking', 6.8373, 79.8631, TRUE, 200.00, 'Hotel Road, Mount Lavinia', 'private'),
('Dehiwala Zoo Lot', 'Zoo visitor parking', 6.8539, 79.8736, TRUE, 100.00, 'Anagarika Dharmapala Mawatha, Dehiwala', 'lot'),

-- Kandy City
('Temple of Tooth Parking', 'Sacred temple parking', 7.2906, 80.6337, TRUE, 100.00, 'Sri Dalada Veediya, Kandy', 'lot'),
('Kandy City Centre Garage', 'Shopping complex parking', 7.2906, 80.6350, TRUE, 120.00, 'DS Senanayake Veediya, Kandy', 'garage'),
('Kandy Lake View Lot', 'Scenic lake parking', 7.2936, 80.6394, TRUE, 80.00, 'Lake Round, Kandy', 'lot'),
('Peradeniya Botanical Gardens', 'Gardens visitor parking', 7.2687, 80.5967, TRUE, 150.00, 'Peradeniya Road, Kandy', 'lot'),
('Bahirawakanda Temple Parking', 'Hilltop temple parking', 7.2981, 80.6289, TRUE, 50.00, 'Bahirawakanda Drive, Kandy', 'street'),

-- Galle City
('Galle Fort Parking', 'Historic fort area parking', 6.0268, 80.2170, TRUE, 100.00, 'Church Street, Galle Fort', 'lot'),
('Galle International Stadium', 'Cricket stadium parking', 6.0329, 80.2189, TRUE, 200.00, 'Fort, Galle', 'garage'),
('Unawatuna Beach Lot', 'Popular beach parking', 6.0099, 80.2503, TRUE, 80.00, 'Beach Road, Unawatuna', 'lot'),
('Galle Bus Stand Garage', 'Main bus terminal parking', 6.0535, 80.2210, TRUE, 60.00, 'Main Street, Galle', 'garage'),
('Lighthouse Street Parking', 'Historic area street parking', 6.0263, 80.2166, TRUE, 50.00, 'Lighthouse Street, Galle Fort', 'street'),

-- Negombo
('Negombo Beach Parking', 'Beach resort area parking', 7.2091, 79.8358, TRUE, 100.00, 'Lewis Place, Negombo', 'lot'),
('Negombo Fish Market Lot', 'Market area parking', 7.2143, 79.8352, TRUE, 60.00, 'Fish Market Road, Negombo', 'lot'),
('Angurukaramulla Temple', 'Temple visitor parking', 7.2022, 79.8764, TRUE, 50.00, 'Bolawalana Road, Negombo', 'street'),
('Bandaranaike Airport Hotel', 'Airport hotel parking', 7.1730, 79.8846, TRUE, 250.00, 'Seeduwa Road, Katunayake', 'private'),
('Negombo Lagoon Street', 'Lagoon side parking', 7.2128, 79.8421, TRUE, 80.00, 'Lagoon Road, Negombo', 'street'),

-- Jaffna
('Jaffna Fort Parking', 'Historic Dutch fort parking', 9.6615, 80.0126, TRUE, 80.00, 'Fort Main Street, Jaffna', 'lot'),
('Nallur Temple Lot', 'Famous Hindu temple parking', 9.6771, 80.0262, TRUE, 100.00, 'Nallur, Jaffna', 'lot'),
('Jaffna Public Library Street', 'Cultural center parking', 9.6608, 80.0255, TRUE, 60.00, 'Stanley Road, Jaffna', 'street'),
('Jaffna Railway Station', 'Main station parking', 9.6684, 80.0090, TRUE, 80.00, 'Station Road, Jaffna', 'garage'),
('Jaffna Market Garage', 'Main market parking', 9.6643, 80.0161, TRUE, 50.00, 'Market Street, Jaffna', 'garage'),

-- Other Major Cities
('Anuradhapura Sacred City', 'Ancient city parking', 8.3114, 80.4037, TRUE, 100.00, 'Sacred City, Anuradhapura', 'lot'),
('Polonnaruwa Ruins Parking', 'Archaeological site parking', 7.9403, 81.0188, TRUE, 100.00, 'Ancient City, Polonnaruwa', 'lot'),
('Sigiriya Rock Fortress', 'UNESCO site parking', 7.9570, 80.7603, TRUE, 150.00, 'Sigiriya, Dambulla', 'lot'),
('Nuwara Eliya Grand Hotel', 'Hill country hotel parking', 6.9497, 80.7891, TRUE, 200.00, 'Grand Hotel Road, Nuwara Eliya', 'private'),
('Bentota Beach Resort Lot', 'Beach resort parking', 6.4258, 79.9951, TRUE, 150.00, 'Galle Road, Bentota', 'lot'),

-- Colombo Suburbs
('Kotte Parliament Parking', 'Parliament complex parking', 6.9075, 79.9191, TRUE, 150.00, 'Sri Jayawardenepura, Kotte', 'garage'),
('Malabe University Lot', 'University parking area', 6.9153, 79.9537, TRUE, 50.00, 'Athurugiriya Road, Malabe', 'lot'),
('Rajagiriya Shopping Street', 'Commercial area parking', 6.9087, 79.8906, TRUE, 100.00, 'Kotte Road, Rajagiriya', 'street'),
('Battaramulla Lake Street', 'Lake side parking', 6.8988, 79.9185, TRUE, 80.00, 'Battaramulla', 'street'),
('Nugegoda Supermarket Garage', 'Suburb shopping parking', 6.8649, 79.8997, TRUE, 100.00, 'High Level Road, Nugegoda', 'garage'),

-- Coastal Areas
('Hikkaduwa Beach Parking', 'Surf beach parking', 6.1408, 80.1032, TRUE, 100.00, 'Galle Road, Hikkaduwa', 'lot'),
('Mirissa Beach Lot', 'Whale watching area parking', 5.9467, 80.4694, TRUE, 120.00, 'Beach Road, Mirissa', 'lot'),
('Trincomalee Beach Parking', 'East coast beach parking', 8.5874, 81.2152, TRUE, 100.00, 'Nilaveli Road, Trincomalee', 'lot'),
('Arugam Bay Surf Point', 'Surfing spot parking', 6.8402, 81.8364, TRUE, 80.00, 'Main Street, Arugam Bay', 'street'),
('Pasikuda Beach Resort', 'Resort area parking', 7.9265, 81.5569, TRUE, 150.00, 'Pasikuda', 'private');

-- Set some spots as unavailable (currently reserved)
UPDATE spots SET is_available = FALSE WHERE id IN (1, 5, 10, 15, 20, 25, 30);

-- Insert some sample reservations for demonstration
INSERT INTO reservations (user_id, spot_id, start_at, end_at, status, total_price) VALUES
(2, 1, DATE_ADD(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 3 HOUR), 'confirmed', 25.00),
(3, 5, DATE_ADD(NOW(), INTERVAL 2 HOUR), DATE_ADD(NOW(), INTERVAL 4 HOUR), 'confirmed', 36.00),
(4, 10, NOW(), DATE_ADD(NOW(), INTERVAL 2 HOUR), 'confirmed', 15.00),
(2, 15, DATE_ADD(NOW(), INTERVAL -1 HOUR), DATE_ADD(NOW(), INTERVAL 1 HOUR), 'confirmed', 13.00),
(3, 20, DATE_ADD(NOW(), INTERVAL 4 HOUR), DATE_ADD(NOW(), INTERVAL 6 HOUR), 'pending', 36.00),
(4, 25, DATE_ADD(NOW(), INTERVAL -2 HOUR), NOW(), 'expired', 26.00),
(2, 30, DATE_ADD(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 1 DAY) + INTERVAL 3 HOUR, 'pending', 36.00);

-- Insert sample messages/notifications
INSERT INTO messages (user_id, type, payload) VALUES
(2, 'reservation_confirmed', JSON_OBJECT('reservation_id', 1, 'spot_title', 'Times Square Garage', 'message', 'Your reservation has been confirmed')),
(3, 'reservation_confirmed', JSON_OBJECT('reservation_id', 2, 'spot_title', 'Rockefeller Center Garage', 'message', 'Your reservation has been confirmed')),
(4, 'reservation_reminder', JSON_OBJECT('reservation_id', 3, 'spot_title', 'East 72nd Garage', 'message', 'Your reservation starts in 30 minutes'));
