export type ReportStatus = 'SUBMITTED' | 'IN_REVIEW' | 'ACTION_TAKEN' | 'RESOLVED';

export type ApiReport = {
  report_id: number;
  user_id?: number;
  spot_id?: number;
  report_date: string;
  spot_code: string;
  zone_name: string;
  district_name?: string | null;
  full_name: string;
  phone_number?: string;
  role?: string;
  report_status: ReportStatus;
  description?: string;
  photo_url?: string | null;
  damage_type?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  damage_level?: string | null;
};

export type ApiZone = {
  zone_id: number;
  zone_name: string;
  district_name: string;
  status_level: 'DANGER' | 'WARNING' | 'SAFE' | string;
  boundary?: string | null;
  created_at?: string;
};

export type ApiSpot = {
  spot_id: number;
  zone_id: number;
  spot_code: string;
  damage_level: string;
  longitude: number;
  latitude: number;
  zone_name: string;
  district_name: string;
};

export type ApiUser = {
  user_id: number;
  full_name: string;
  phone_number: string;
  role: string;
  created_at?: string;
};

export type SystemSettings = {
  nama_instansi: string;
  radius_peta_km: number;
};

const SETTINGS_STORAGE_KEY = 'sipelak_babel_settings';

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Permintaan gagal (${response.status})`);
  }
  return response.json();
};

export const getZones = () => request<ApiZone[]>('/zones');
export const createZone = (payload: {
  zone_name: string;
  district_name: string;
  status_level?: string;
  boundary: string;
}) => request<{ zone_id: number }>('/zones', { method: 'POST', body: JSON.stringify(payload) });
export const deleteZone = (zoneId: number) =>
  request<{ deleted: boolean }>(`/zones/${zoneId}`, { method: 'DELETE' });

export const getSpots = () => request<ApiSpot[]>('/spots');
export const createSpot = (payload: {
  zone_id: number;
  spot_code: string;
  damage_level?: string;
  latitude: number;
  longitude: number;
}) => request<{ spot_id: number }>('/spots', { method: 'POST', body: JSON.stringify(payload) });

export const getReports = () => request<ApiReport[]>('/reports');
export const updateReportStatus = (reportId: number, report_status: ReportStatus) =>
  request<{ updated: boolean }>(`/reports/${reportId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ report_status }),
  });

export const createReport = (
  description: string,
  files: File[] = [],
  details?: {
    spotId: number;
    damageType: string;
    latitude: number;
    longitude: number;
    districtName: string;
    userId?: number;
  }
) => {
  const form = new FormData();
  form.append('user_id', String(details?.userId || 1));
  form.append('spot_id', String(details?.spotId || 1));
  form.append('damage_type', details?.damageType || 'Tidak ditentukan');
  form.append('latitude', String(details?.latitude ?? -2.112));
  form.append('longitude', String(details?.longitude ?? 106.105));
  form.append('district_name', details?.districtName || 'Bangka Belitung');
  form.append('description', description);
  files.forEach((file) => form.append('files', file));

  return fetch('/api/reports', { method: 'POST', body: form }).then(async (response) => {
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'Gagal mengirim laporan');
    return body as {
      report_id: number;
      report_status: ReportStatus;
      report_date: string;
      files: { name: string; url: string }[];
    };
  });
};

export const deleteReportAttachment = (reportId: number, fileUrl: string) => {
  const filename = fileUrl.split('/').pop() || fileUrl;
  return request<{ updated: boolean; remaining: string[] }>(
    `/reports/${reportId}/attachments?file=${encodeURIComponent(filename)}`,
    { method: 'DELETE' }
  );
};

export const getUsers = () => request<ApiUser[]>('/users');
export const createUser = (full_name: string, phone_number: string, role: string) =>
  request<{ user_id: number }>('/users', {
    method: 'POST',
    body: JSON.stringify({ full_name, phone_number, role }),
  });
export const deleteUser = (userId: number) =>
  request<{ deleted: boolean }>(`/users/${userId}`, { method: 'DELETE' });

export const getStoredSettings = (): SystemSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        nama_instansi: parsed.nama_instansi || 'SIPELAK BABEL',
        radius_peta_km: Number(parsed.radius_peta_km) || 15,
      };
    }
  } catch {
    // Abaikan error storage
  }
  return {
    nama_instansi: 'SIPELAK BABEL',
    radius_peta_km: 15,
  };
};

export const saveSystemSettings = async (settings: SystemSettings): Promise<SystemSettings> => {
  const normalized: SystemSettings = {
    nama_instansi: settings.nama_instansi.trim() || 'SIPELAK BABEL',
    radius_peta_km: Math.max(1, Number(settings.radius_peta_km) || 15),
  };
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  try {
    await request('/settings', {
      method: 'PUT',
      body: JSON.stringify(normalized),
    });
  } catch {
    // Jika endpoint /settings belum dibuat di backend, tetap tersimpan di localStorage
  }
  return normalized;
};

export const resolveFileUrl = (rawUrl: string): string => {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('blob:')) {
    return rawUrl;
  }
  const clean = rawUrl.trim().replace(/^\/+/, '');
  return clean.startsWith('uploads/') ? `/${clean}` : `/uploads/${clean}`;
};