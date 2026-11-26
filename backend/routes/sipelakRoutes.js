import { Router } from 'express';
import { dbPool } from '../config/db.js';
import { uploadReportFiles } from '../middlewares/upload.js';

const router = Router();

async function ensureReportDetailColumns() {
  const columns = {
    damage_type: 'VARCHAR(100) NULL',
    latitude: 'DOUBLE NULL',
    longitude: 'DOUBLE NULL',
    district_name: 'VARCHAR(100) NULL',
  };
  for (const [name, definition] of Object.entries(columns)) {
    const [rows] = await dbPool.query("SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='db_sipelak_babel' AND TABLE_NAME='reports' AND COLUMN_NAME=?", [name]);
    if (!rows[0]?.total) await dbPool.query(`ALTER TABLE reports ADD COLUMN ${name} ${definition}`);
  }
}

router.get('/zones', async (_req, res) => {
  try {
    const [rows] = await dbPool.query(`SELECT zone_id, zone_name, district_name, status_level, ST_AsText(boundary) AS boundary, created_at FROM land_zones ORDER BY zone_id DESC`);
    res.json(rows);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/zones', async (req, res) => {
  const { zone_name, district_name, status_level='SAFE', boundary } = req.body;
  if (!zone_name || !district_name || !boundary) return res.status(400).json({ message: 'Data zona tidak lengkap' });
  try {
    const [result] = await dbPool.execute(`INSERT INTO land_zones (zone_name,district_name,status_level,boundary) VALUES (?,?,?,ST_PolygonFromText(?))`, [zone_name,district_name,status_level,boundary]);
    res.status(201).json({ zone_id: result.insertId });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/spots', async (_req, res) => {
  try {
    const [rows] = await dbPool.query(`SELECT s.spot_id,s.zone_id,s.spot_code,s.damage_level,ST_X(s.location) AS longitude,ST_Y(s.location) AS latitude,z.zone_name,z.district_name FROM critical_spots s JOIN land_zones z ON z.zone_id=s.zone_id ORDER BY s.spot_id DESC`);
    res.json(rows);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/spots', async (req, res) => {
  const { zone_id, spot_code, damage_level='MEDIUM', latitude, longitude } = req.body;
  if (!zone_id || !spot_code || latitude == null || longitude == null) return res.status(400).json({ message: 'Data titik tidak lengkap' });
  try {
    const [result] = await dbPool.execute(`INSERT INTO critical_spots (zone_id,spot_code,damage_level,location) VALUES (?,?,?,ST_PointFromText(?,4326))`, [zone_id,spot_code,damage_level,`POINT(${longitude} ${latitude})`]);
    res.status(201).json({ spot_id: result.insertId });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/reports', async (_req, res) => {
  try {
    const [rows] = await dbPool.query(`SELECT r.*,u.full_name,u.phone_number,u.role,s.spot_code,s.damage_level,COALESCE(r.longitude,ST_X(s.location)) AS longitude,COALESCE(r.latitude,ST_Y(s.location)) AS latitude,z.zone_name,z.district_name FROM reports r JOIN users u ON u.user_id=r.user_id JOIN critical_spots s ON s.spot_id=r.spot_id JOIN land_zones z ON z.zone_id=s.zone_id ORDER BY r.report_date DESC`);
    res.json(rows);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/reports', uploadReportFiles, async (req, res) => {
  await ensureReportDetailColumns();
  const { user_id, spot_id, description, damage_type, latitude, longitude, district_name } = req.body;
  if (!user_id || !spot_id) return res.status(400).json({ message: 'Pengguna dan titik wajib dipilih' });
  if (!description?.trim()) return res.status(400).json({ message: 'Deskripsi kejadian wajib diisi' });
  const uploadedFiles = req.files || [];
  const photoUrl = uploadedFiles.length ? uploadedFiles.map(file => `/uploads/${file.filename}`).join(',') : null;
  try {
    const [result] = await dbPool.execute(`INSERT INTO reports (user_id,spot_id,description,photo_url,report_status,damage_type,latitude,longitude,district_name) VALUES (?,?,?,?, 'SUBMITTED',?,?,?,?)`, [user_id,spot_id,description.trim(),photoUrl,damage_type||null,latitude?Number(latitude):null,longitude?Number(longitude):null,district_name||null]);
    res.status(201).json({ report_id: result.insertId, report_status:'SUBMITTED', report_date:new Date().toISOString(), files: uploadedFiles.map(file => ({ name:file.originalname, url:`/uploads/${file.filename}` })) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.patch('/reports/:id/status', async (req, res) => {
  const allowed = ['SUBMITTED','IN_REVIEW','ACTION_TAKEN','RESOLVED'];
  if (!allowed.includes(req.body.report_status)) return res.status(400).json({ message: 'Status tidak valid' });
  try {
    await dbPool.execute(`UPDATE reports SET report_status=? WHERE report_id=?`, [req.body.report_status,req.params.id]);
    res.json({ updated: true });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/users', async (_req, res) => {
  try { const [rows] = await dbPool.query(`SELECT user_id,full_name,phone_number,role,created_at FROM users ORDER BY user_id`); res.json(rows); }
  catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/users', async (req, res) => {
  const { full_name, phone_number, role='CITIZEN' } = req.body;
  if (!full_name || !phone_number) return res.status(400).json({ message:'Nama dan nomor telepon wajib diisi' });
  try {
    const [result] = await dbPool.execute(`INSERT INTO users (full_name,phone_number,role) VALUES (?,?,?)`, [full_name,phone_number,role]);
    res.status(201).json({ user_id:result.insertId, full_name, phone_number, role });
  } catch (error) { res.status(500).json({ message:error.message }); }
});

router.delete('/reports/:id/attachments', async (req, res) => {
  const filename = String(req.query.file || '').replace(/^.*[\\/]/, '');
  if (!filename) return res.status(400).json({ message: 'Nama file lampiran wajib dipilih' });
  const [rows] = await dbPool.execute('SELECT photo_url FROM reports WHERE report_id=?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Laporan tidak ditemukan' });
  const remaining = String(rows[0].photo_url || '').split(',').filter(url => url && !url.endsWith(filename));
  await dbPool.execute('UPDATE reports SET photo_url=? WHERE report_id=?', [remaining.join(',') || null, req.params.id]);
  try { const fs = await import('fs/promises'); await fs.unlink(`uploads/${filename}`).catch(() => undefined); } catch {}
  res.json({ updated: true, remaining });
});

router.delete('/users/:id', async (req, res) => {
  await dbPool.execute('DELETE FROM users WHERE user_id=?', [req.params.id]);
  res.json({ deleted: true });
});

router.delete('/zones/:id', async (req, res) => {
  await dbPool.execute('DELETE FROM land_zones WHERE zone_id=?', [req.params.id]);
  res.json({ deleted: true });
});

export default router;
