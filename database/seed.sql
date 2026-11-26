USE db_sipelak_babel;

INSERT IGNORE INTO users (user_id, full_name, phone_number, role) VALUES
(1, 'Azuhra Kezie Ariad', '081234567801', 'CITIZEN'),
(2, 'Dinas Lingkungan Hidup', '081234567802', 'OFFICER'),
(3, 'Administrator SIPELAK', '081234567803', 'ADMIN');

INSERT IGNORE INTO land_zones (zone_id, zone_name, district_name, status_level, boundary) VALUES
(1, 'Kawasan Sungai Liat', 'Kabupaten Bangka', 'DANGER', ST_PolygonFromText('POLYGON((106.12 -1.86,106.16 -1.84,106.18 -1.87,106.14 -1.90,106.12 -1.86))')),
(2, 'Bekas Tambang Tanjung', 'Kabupaten Belitung', 'WARNING', ST_PolygonFromText('POLYGON((107.68 -2.76,107.72 -2.74,107.75 -2.77,107.71 -2.80,107.68 -2.76))')),
(3, 'Zona Rehabilitasi Payung', 'Kota Pangkalpinang', 'SAFE', ST_PolygonFromText('POLYGON((106.08 -2.10,106.11 -2.08,106.13 -2.11,106.10 -2.14,106.08 -2.10))'));

INSERT IGNORE INTO critical_spots (spot_id, zone_id, spot_code, damage_level, location) VALUES
(1, 1, 'KB-001', 'CRITICAL', ST_PointFromText('POINT(106.153 -1.872)')),
(2, 2, 'KB-002', 'HIGH', ST_PointFromText('POINT(107.714 -2.765)')),
(3, 3, 'KB-003', 'MEDIUM', ST_PointFromText('POINT(106.105 -2.112)'));

INSERT IGNORE INTO reports (report_id, user_id, spot_id, description, photo_url, report_status) VALUES
(2501, 1, 1, 'Lubang bekas tambang berpotensi membahayakan masyarakat.', NULL, 'SUBMITTED'),
(2500, 1, 2, 'Terdapat erosi pada lereng bekas area tambang.', NULL, 'IN_REVIEW'),
(2498, 1, 3, 'Vegetasi pada zona rehabilitasi mengalami kerusakan.', NULL, 'ACTION_TAKEN'),
(2495, 1, 1, 'Kerusakan jalan akses menuju kawasan.', NULL, 'RESOLVED');
