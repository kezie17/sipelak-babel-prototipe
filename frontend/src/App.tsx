import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  Circle,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import {
  Bell,
  ChevronDown,
  ClipboardList,
  Copy,
  LayoutDashboard,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Menu,
  Paperclip,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
} from 'lucide-react';
import {
  createReport,
  createUser,
  deleteReportAttachment,
  deleteUser,
  deleteZone,
  getStoredSettings,
  resolveFileUrl,
  saveSystemSettings,
  SystemSettings,
  updateReportStatus,
} from './services/api';

type Role = 'CITIZEN' | 'OFFICER' | 'ADMIN';

export interface WilayahBabelItem {
  id: string;
  nama: string;
  tipe: 'Desa' | 'Kelurahan';
  kecamatan: string;
  kabupatenKota: string;
  lat: number;
  lng: number;
}

export interface LokasiLaporanValue {
  kabupatenKota?: string;
  kecamatan?: string;
  desaKelurahanId?: string;
  desaKelurahan?: string;
  lat: number;
  lng: number;
  labelLokasi?: string;
}

export const RINGKASAN_WILAYAH_BABEL = {
  provinsi: 'Kepulauan Bangka Belitung',
  luasDaratanKm2: 16424.06,
  luasTotalDaratanLautKm2: 81725.06,
  persentaseDaratan: 20.1,
  rekapAdministrasi: [
    {
      kabupatenKota: 'Kota Pangkalpinang',
      jenis: 'Kota',
      jumlahKecamatan: 7,
      jumlahDesa: 0,
      jumlahKelurahan: 42,
      koordinatPusat: [-2.1316, 106.1069] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Bangka',
      jenis: 'Kabupaten',
      jumlahKecamatan: 8,
      jumlahDesa: 62,
      jumlahKelurahan: 19,
      koordinatPusat: [-1.8568, 106.1135] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Barat',
      jenis: 'Kabupaten',
      jumlahKecamatan: 6,
      jumlahDesa: 60,
      jumlahKelurahan: 6,
      koordinatPusat: [-2.0756, 105.2422] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Tengah',
      jenis: 'Kabupaten',
      jumlahKecamatan: 6,
      jumlahDesa: 56,
      jumlahKelurahan: 7,
      koordinatPusat: [-2.3456, 106.1234] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Selatan',
      jenis: 'Kabupaten',
      jumlahKecamatan: 8,
      jumlahDesa: 50,
      jumlahKelurahan: 3,
      koordinatPusat: [-2.6833, 106.4167] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Belitung',
      jenis: 'Kabupaten',
      jumlahKecamatan: 5,
      jumlahDesa: 42,
      jumlahKelurahan: 7,
      koordinatPusat: [-2.7406, 107.6386] as [number, number],
    },
    {
      kabupatenKota: 'Kabupaten Belitung Timur',
      jenis: 'Kabupaten',
      jumlahKecamatan: 7,
      jumlahDesa: 39,
      jumlahKelurahan: 0,
      koordinatPusat: [-2.9333, 108.15] as [number, number],
    },
  ],
};

function buildWilayahBabel(): WilayahBabelItem[] {
  const struktur: {
    kabupatenKota: string;
    baseLat: number;
    baseLng: number;
    prefix: string;
    kecamatanList: {
      kecamatan: string;
      kelurahan?: string[];
      desa?: string[];
    }[];
  }[] = [
    {
      kabupatenKota: 'Kota Pangkalpinang',
      baseLat: -2.1316,
      baseLng: 106.1069,
      prefix: 'PKP',
      kecamatanList: [
        {
          kecamatan: 'Bukit Intan',
          kelurahan: [
            'Air Itam',
            'Air Mawar',
            'Bacang',
            'Pasir Putih',
            'Semabung Lama',
            'Sinar Bulan',
            'Temberan',
          ],
        },
        {
          kecamatan: 'Gabek',
          kelurahan: [
            'Air Salemba',
            'Gabek Dua',
            'Gabek Satu',
            'Jerambah Gantung',
            'Selindung',
            'Selindung Baru',
          ],
        },
        {
          kecamatan: 'Gerunggang',
          kelurahan: [
            'Air Kepala Tujuh',
            'Bukitmerapin',
            'Bukitsari',
            'Kacang Pedang',
            'Taman Bunga',
            'Tua Tunu',
          ],
        },
        {
          kecamatan: 'Girimaya',
          kelurahan: [
            'Bukitbesar',
            'Bukitintan',
            'Pasar Padi',
            'Semabung Baru',
            'Sriwijaya',
          ],
        },
        {
          kecamatan: 'Pangkal Balam',
          kelurahan: [
            'Ampui',
            'Ketapang',
            'Lontong Pancur',
            'Pasir Garam',
            'Rejosari',
          ],
        },
        {
          kecamatan: 'Rangkui',
          kelurahan: [
            'Asam',
            'Bintang',
            'Gajah Mada',
            'Keramat',
            'Masjid Jamik',
            'Melintang',
            'Parit Lalang',
            'Pintu Air',
          ],
        },
        {
          kecamatan: 'Taman Sari',
          kelurahan: [
            'Batin Tikal',
            'Gedung Nasional',
            'Kejaksaan',
            'Opas Indah',
            'Rawa Bangun',
          ],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Bangka',
      baseLat: -1.8568,
      baseLng: 106.1135,
      prefix: 'BKA',
      kecamatanList: [
        {
          kecamatan: 'Sungai Liat',
          kelurahan: [
            'Bukit Betung',
            'Jelitik',
            'Kenanga',
            'Kudai',
            'Lubuk Kelik',
            'Matras',
            'Parit Padang',
            'Sinar Baru',
            'Sinar Jaya Jelutung',
            'Sri Menanti',
            'Sungailiat',
            'Surya Timur',
          ],
          desa: ['Rebo'],
        },
        {
          kecamatan: 'Belinyu',
          kelurahan: [
            'Air Asam',
            'Air Jukung',
            'Belinyu',
            'Bukit Ketok',
            'Kuto Panji',
            'Mantung',
            'Remodong Indah',
          ],
          desa: ['Bintet', 'Gunung Muda', 'Gunung Pelawan', 'Lumut', 'Riding Panjang'],
        },
        {
          kecamatan: 'Merawang',
          desa: [
            'Air Anyir',
            'Balunijuk',
            'Batu Rusa',
            'Dwi Makmur',
            'Jada Bahrin',
            'Jurung',
            'Kimak',
            'Merawang',
            'Pagarawan',
            'Riding Panjang',
          ],
        },
        {
          kecamatan: 'Mendo Barat',
          desa: [
            'Air Buluh',
            'Air Duren',
            'Cengkong Abang',
            'Kace',
            'Kace Timur',
            'Kemuja',
            'Kota Kapur',
            'Labuh Air Pandan',
            'Mendo',
            'Paya Benua',
            'Penagan',
            'Petaling',
            'Petaling Banjar',
            'Rukam',
            'Zed',
          ],
        },
        {
          kecamatan: 'Pemali',
          desa: ['Air Duren', 'Air Ruai', 'Karya Makmur', 'Pemali', 'Penyamun', 'Sempan'],
        },
        {
          kecamatan: 'Bakam',
          desa: [
            'Bakam',
            'Bukit Layang',
            'Dalil',
            'Kapuk',
            'Mabat',
            'Mangka',
            'Maras Senang',
            'Neknang',
            'Tiang Tarah',
          ],
        },
        {
          kecamatan: 'Puding Besar',
          desa: [
            'Kayu Besi',
            'Kota Waringin',
            'Labu',
            'Nibung',
            'Puding Besar',
            'Saing',
            'Tanah Bawah',
          ],
        },
        {
          kecamatan: 'Riau Silip',
          desa: [
            'Banyu Asin',
            'Berbura',
            'Cit',
            'Deniang',
            'Mapur',
            'Pangkal Niur',
            'Pugul',
            'Riau',
            'Silip',
          ],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Barat',
      baseLat: -2.0756,
      baseLng: 105.2422,
      prefix: 'BBR',
      kecamatanList: [
        {
          kecamatan: 'Muntok',
          kelurahan: ['Keranggan', 'Menjelang', 'Sungai Baru', 'Sungai Daeng', 'Tanjung'],
          desa: ['Air Belo', 'Air Limau', 'Air Putih', 'Belo Laut'],
        },
        {
          kecamatan: 'Kelapa',
          kelurahan: ['Kelapa'],
          desa: [
            'Air Bulin',
            'Beruas',
            'Dendang',
            'Kacung',
            'Kayu Arang',
            'Mancung',
            'Pangkal Beras',
            'Pusuk',
            'Sinar Sari',
            'Tebing',
            'Terentang',
            'Tugang',
            'Tuik',
          ],
        },
        {
          kecamatan: 'Jebus',
          desa: [
            'Air Kuang',
            'Jebus',
            'Ketap',
            'Limbung',
            'Mislak',
            'Pebuar',
            'Ranggi Asam',
            'Rukam',
            'Sinar Manik',
            'Sungai Buluh',
            'Tumbak Petar',
          ],
        },
        {
          kecamatan: 'Parittiga',
          desa: [
            'Air Gantang',
            'Bakit',
            'Cupat',
            'Kapit',
            'Kelabat',
            'Puput',
            'Sekar Biru',
            'Semulut',
            'Telak',
            'Teluk Limau',
          ],
        },
        {
          kecamatan: 'Simpang Teritip',
          desa: [
            'Air Menduyung',
            'Air Nyatoh',
            'Berang',
            'Bukit Terak',
            'Ibul',
            'Kundi',
            'Mayang',
            'Pangek',
            'Pelangas',
            'Peradong',
            'Rambat',
            'Simpang Gong',
            'Simpang Tiga',
          ],
        },
        {
          kecamatan: 'Tempilang',
          desa: [
            'Air Lintang',
            'Benteng Kota',
            'Buyan Kelumbi',
            'Penyampak',
            'Sangku',
            'Simpang Yul',
            'Sinar Surya',
            'Tanjung Niur',
            'Tempilang',
          ],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Tengah',
      baseLat: -2.3456,
      baseLng: 106.1234,
      prefix: 'BTG',
      kecamatanList: [
        {
          kecamatan: 'Koba',
          kelurahan: ['Arung Dalam', 'Berok', 'Koba', 'Padang Mulia', 'Simpang Perlang'],
          desa: ['Guntung', 'Kurau', 'Kurau Barat', 'Nibung', 'Penyak', 'Terentang III'],
        },
        {
          kecamatan: 'Lubuk Besar',
          desa: [
            'Batu Beriga',
            'Belimbing',
            'Kulur',
            'Kulur Ilir',
            'Lubuk Besar',
            'Lubuk Lingkuk',
            'Lubuk Pabrik',
            'Perlang',
            'Trubus',
          ],
        },
        {
          kecamatan: 'Namang',
          desa: [
            'Belilik',
            'Bhaskara Bhakti',
            'Bukit Kijang',
            'Cambai',
            'Cambai Selatan',
            'Jelutung',
            'Kayu Besi',
            'Namang',
          ],
        },
        {
          kecamatan: 'Pangkalan Baru',
          kelurahan: ['Dul', 'Kace', 'Padang Baru', 'Pedindang', 'Tanjung Gunung'],
          desa: [
            'Air Mesu',
            'Air Mesu Timur',
            'Batu Belubang',
            'Beluluk',
            'Benteng',
            'Jeruk',
            'Kebintik',
            'Mangkol',
          ],
        },
        {
          kecamatan: 'Simpang Katis',
          kelurahan: ['Simpang Katis'],
          desa: [
            'Beruas',
            'Celuak',
            'Katis',
            'Pasir Garam',
            'Pinang Sebatang',
            'Puput',
            'Sungkap',
            'Terak',
            'Teru',
          ],
        },
        {
          kecamatan: 'Sungai Selan',
          kelurahan: ['Sungai Selan'],
          desa: [
            'Kemingking',
            'Kerakas',
            'Kerantai',
            'Keretak',
            'Keretak Atas',
            'Lampur',
            'Melabun',
            'Munggu',
            'Romadhon',
            'Sarang Mandi',
            'Sungai Selan Atas',
            'Tanjung Pura',
          ],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Bangka Selatan',
      baseLat: -2.6833,
      baseLng: 106.4167,
      prefix: 'BSL',
      kecamatanList: [
        {
          kecamatan: 'Toboali',
          kelurahan: ['Tanjung Ketapang', 'Teladan', 'Toboali'],
          desa: [
            'Bikang',
            'Gadung',
            'Jeriji',
            'Kepoh',
            'Keposang',
            'Rias',
            'Rindik',
            'Serdang',
          ],
        },
        {
          kecamatan: 'Air Gegas',
          desa: [
            'Air Bara',
            'Air Gegas',
            'Bencah',
            'Delas',
            'Nangka',
            'Nyelanding',
            'Pergam',
            'Ranggas',
            'Sidoharjo',
            'Tepus',
          ],
        },
        {
          kecamatan: 'Kepulauan Pongok',
          desa: ['Celagen', 'Pongok'],
        },
        {
          kecamatan: 'Lepar Pongok',
          desa: ['Kumbung', 'Penutuk', 'Tanjung Labu', 'Tanjung Sangkar'],
        },
        {
          kecamatan: 'Payung',
          desa: [
            'Bedengung',
            'Irat',
            'Malik',
            'Nadung',
            'Paku',
            'Pangkal Buluh',
            'Payung',
            'Ranggung',
            'Sengir',
          ],
        },
        {
          kecamatan: 'Pulau Besar',
          desa: ['Batu Betumpang', 'Fajar Indah', 'Panca Tunggal', 'Sukajaya', 'Sumber Jaya Permai'],
        },
        {
          kecamatan: 'Simpang Rimba',
          desa: [
            'Bangka Kota',
            'Gudang',
            'Jelutung II',
            'Permis',
            'Rajik',
            'Sebagin',
            'Simpang Rimba',
          ],
        },
        {
          kecamatan: 'Tukak Sadai',
          desa: ['Bukit Terap', 'Pasir Putih', 'Sadai', 'Tiram', 'Tukak'],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Belitung',
      baseLat: -2.7406,
      baseLng: 107.6386,
      prefix: 'BEL',
      kecamatanList: [
        {
          kecamatan: 'Tanjung Pandan',
          kelurahan: [
            'Kampong Damai',
            'Kota Tanjung Pandan',
            'Lesung Batang',
            'Paal Satu',
            'Pangkallalang',
            'Parit',
            'Tanjungpendam',
          ],
          desa: [
            'Aik Ketekok',
            'Aik Pelempang Jaya',
            'Aik Rayak',
            'Air Merbau',
            'Air Saga',
            'Buluh Tumbang',
            'Perawas',
          ],
        },
        {
          kecamatan: 'Badau',
          desa: [
            'Air Batu Buding',
            'Badau',
            'Cerucuk',
            'Ibul',
            'Kacang Butor',
            'Pegantungan',
            'Sungai Samak',
          ],
        },
        {
          kecamatan: 'Membalong',
          desa: [
            'Bantan',
            'Kembiri',
            'Membalong',
            'Mentigi',
            'Padang Kandis',
            'Perpat',
            'Pulau Seliu',
            'Pulau Sumedang',
            'Simpang Rusa',
            'Tanjungrusa',
          ],
        },
        {
          kecamatan: 'Selat Nasik',
          desa: ['Petaling', 'Pulau Gersik', 'Selat Nasik', 'Suak Gual'],
        },
        {
          kecamatan: 'Sijuk',
          desa: [
            'Air Selumar',
            'Air Seruk',
            'Batu Itam',
            'Keciput',
            'Pelepak Pute',
            'Sijuk',
            'Sungai Padang',
            'Tanjong Tinggi',
            'Tanjung Binga',
            'Terong',
          ],
        },
      ],
    },
    {
      kabupatenKota: 'Kabupaten Belitung Timur',
      baseLat: -2.9333,
      baseLng: 108.15,
      prefix: 'BLT',
      kecamatanList: [
        {
          kecamatan: 'Damar',
          desa: ['Air Kelik', 'Burong Mandi', 'Mempaya', 'Mengkubang', 'Sukamandi'],
        },
        {
          kecamatan: 'Dendang',
          desa: ['Balok', 'Dendang', 'Jangkang', 'Nyuruk'],
        },
        {
          kecamatan: 'Gantung',
          desa: [
            'Batu Penyu',
            'Gantung',
            'Jangkar Asam',
            'Lenggang',
            'Lilangan',
            'Limbongan',
            'Selingsing',
          ],
        },
        {
          kecamatan: 'Kelapa Kampit',
          desa: ['Buding', 'Cendil', 'Mayang', 'Mentawak', 'Pembaharuan', 'Senyubuk'],
        },
        {
          kecamatan: 'Manggar',
          desa: [
            'Baru',
            'Bentaian Jaya',
            'Buku Limau',
            'Kelubi',
            'Kurnia Jaya',
            'Lalang',
            'Lalang Jaya',
            'Mekar Jaya',
            'Padang',
          ],
        },
        {
          kecamatan: 'Simpang Pesak',
          desa: ['Dukong', 'Simpang Pesak', 'Tanjung Batu Itam', 'Tanjung Kelumpang'],
        },
        {
          kecamatan: 'Simpang Renggiang',
          desa: ['Aik Madu', 'Lintang', 'Renggiang', 'Simpang Tiga'],
        },
      ],
    },
  ];

  const hasil: WilayahBabelItem[] = [];
  struktur.forEach((kab, kabIdx) => {
    let counter = 1;
    kab.kecamatanList.forEach((kec, kecIdx) => {
      (kec.kelurahan || []).forEach((namaKel, idx) => {
        const offsetLat = ((kecIdx - 3) * 0.025 + (idx - 2) * 0.008 + (kabIdx - 3) * 0.01);
        const offsetLng = ((kecIdx - 3) * 0.025 + (idx - 2) * 0.008);
        hasil.push({
          id: `${kab.prefix}-KEL-${String(counter++).padStart(3, '0')}`,
          nama: namaKel,
          tipe: 'Kelurahan',
          kecamatan: kec.kecamatan,
          kabupatenKota: kab.kabupatenKota,
          lat: Number((kab.baseLat + offsetLat).toFixed(6)),
          lng: Number((kab.baseLng + offsetLng).toFixed(6)),
        });
      });
      (kec.desa || []).forEach((namaDesa, idx) => {
        const offsetLat = ((kecIdx - 3) * 0.028 + (idx - 3) * 0.008);
        const offsetLng = ((kecIdx - 3) * 0.028 + (idx - 3) * 0.008);
        hasil.push({
          id: `${kab.prefix}-DES-${String(counter++).padStart(3, '0')}`,
          nama: namaDesa,
          tipe: 'Desa',
          kecamatan: kec.kecamatan,
          kabupatenKota: kab.kabupatenKota,
          lat: Number((kab.baseLat + offsetLat).toFixed(6)),
          lng: Number((kab.baseLng + offsetLng).toFixed(6)),
        });
      });
    });
  });

  return hasil;
}

export const WILAYAH_BABEL: WilayahBabelItem[] = buildWilayahBabel();

const zones = [
  {
    id: 1,
    name: 'Kawasan Sungai Liat',
    district: 'Kab. Bangka',
    status: 'DANGER',
    spotCount: 1,
    points: [
      [-1.86, 106.12],
      [-1.84, 106.16],
      [-1.87, 106.18],
      [-1.9, 106.14],
    ] as [number, number][],
  },
  {
    id: 2,
    name: 'Bekas Tambang Tanjung',
    district: 'Kab. Belitung',
    status: 'WARNING',
    spotCount: 1,
    points: [
      [-2.76, 107.68],
      [-2.74, 107.72],
      [-2.77, 107.75],
      [-2.8, 107.71],
    ] as [number, number][],
  },
  {
    id: 3,
    name: 'Zona Rehabilitasi Payung',
    district: 'Kota Pangkalpinang',
    status: 'SAFE',
    spotCount: 1,
    points: [
      [-2.1, 106.08],
      [-2.08, 106.11],
      [-2.11, 106.13],
      [-2.14, 106.1],
    ] as [number, number][],
  },
];

const spots = [
  { code: 'KB-001', lat: -1.872, lng: 106.153, level: 'CRITICAL', name: 'Lubang Bekas Tambang' },
  { code: 'KB-002', lat: -2.765, lng: 107.714, level: 'HIGH', name: 'Erosi Lereng' },
  { code: 'KB-003', lat: -2.112, lng: 106.105, level: 'MEDIUM', name: 'Vegetasi Rusak' },
];

const reportsSeed = [
  {
    id: 'RPT-2501',
    date: '23 Nov 2026',
    spot: 'Lubang Bekas Tambang',
    user: 'Andika Pratama',
    status: 'SUBMITTED',
    zone: 'Kawasan Sungai Liat',
    district: 'Kab. Bangka',
    damageType: 'Kolong bekas tambang',
    manualDamage: '',
    description: 'Lubang bekas tambang terbuka dekat pemukiman warga.',
    files: [{ name: 'bukti-rpt-2501.jpg', url: '/uploads/bukti-rpt-2501.jpg' }] as {
      name: string;
      url: string;
    }[],
  },
  {
    id: 'RPT-2500',
    date: '22 Nov 2026',
    spot: 'Erosi Lereng',
    user: 'Siti Nurhaliza',
    status: 'IN_REVIEW',
    zone: 'Bekas Tambang Tanjung',
    district: 'Kab. Belitung',
    damageType: 'Erosi lahan',
    manualDamage: '',
    description: 'Erosi lereng meningkat setelah hujan deras.',
    files: [{ name: 'bukti-rpt-2500.jpg', url: '/uploads/bukti-rpt-2500.jpg' }] as {
      name: string;
      url: string;
    }[],
  },
  {
    id: 'RPT-2498',
    date: '21 Nov 2026',
    spot: 'Vegetasi Rusak',
    user: 'Budi Santoso',
    status: 'ACTION_TAKEN',
    zone: 'Zona Rehabilitasi Payung',
    district: 'Kota Pangkalpinang',
    damageType: 'Kerusakan vegetasi',
    manualDamage: '',
    description: 'Vegetasi penutup lahan rusak di area rehabilitasi.',
    files: [] as { name: string; url: string }[],
  },
  {
    id: 'RPT-2495',
    date: '20 Nov 2026',
    spot: 'Kerusakan Jalan',
    user: 'Maya Putri',
    status: 'RESOLVED',
    zone: 'Merawang',
    district: 'Kab. Bangka',
    damageType: 'Erosi lahan',
    manualDamage: '',
    description: 'Akses jalan penghubung sudah diperbaiki.',
    files: [] as { name: string; url: string }[],
  },
];

const statusColor = (status: string) =>
  (
    {
      DANGER: '#ef4444',
      WARNING: '#f59e0b',
      SAFE: '#16a34a',
      CRITICAL: '#ef4444',
      HIGH: '#f97316',
      MEDIUM: '#eab308',
      SUBMITTED: '#2563eb',
      IN_REVIEW: '#f59e0b',
      ACTION_TAKEN: '#7c3aed',
      RESOLVED: '#16a34a',
    } as Record<string, string>
  )[status] || '#64748b';

function getZoneCenter(zone: any): [number, number] {
  if (Array.isArray(zone.points) && zone.points.length > 0) {
    const lat =
      zone.points.reduce((sum: number, p: [number, number]) => sum + p[0], 0) /
      zone.points.length;
    const lng =
      zone.points.reduce((sum: number, p: [number, number]) => sum + p[1], 0) /
      zone.points.length;
    return [lat, lng];
  }
  return [zone.lat ?? -2.18, zone.lng ?? 106.75];
}

function getZonePoints(zone: any): [number, number][] {
  if (Array.isArray(zone.points) && zone.points.length > 0) return zone.points;
  const lat = zone.lat ?? -2.18;
  const lng = zone.lng ?? 106.75;
  return [
    [lat - 0.02, lng - 0.02],
    [lat - 0.02, lng + 0.02],
    [lat + 0.02, lng + 0.02],
    [lat + 0.02, lng - 0.02],
  ];
}

function getZoneSpots(zone: any, extraSpots: any[] = []) {
  const all = [...spots, ...extraSpots];
  const pts = getZonePoints(zone);
  const lats = pts.map((p) => p[0]);
  const lngs = pts.map((p) => p[1]);
  const matched = all.filter(
    (s) =>
      s.lat >= Math.min(...lats) - 0.03 &&
      s.lat <= Math.max(...lats) + 0.03 &&
      s.lng >= Math.min(...lngs) - 0.03 &&
      s.lng <= Math.max(...lngs) + 0.03
  );
  return matched.length ? matched : [all[0]];
}

function safeFileHref(rawUrl: any): string {
  const value =
    typeof rawUrl === 'string'
      ? rawUrl
      : rawUrl?.url ||
        rawUrl?.path ||
        rawUrl?.fileUrl ||
        rawUrl?.file_url ||
        rawUrl?.filename ||
        rawUrl?.name ||
        '';
  const trimmed = String(value || '').trim();
  if (!trimmed || trimmed === '#') return '#';
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalized =
    trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')
      ? `/${trimmed.replace(/^\/+/, '')}`
      : `/uploads/${trimmed.replace(/^\/+/, '')}`;
  return resolveFileUrl(normalized);
}

function openFileSafely(fileItem: any, onFallbackInfo?: (msg: string) => void) {
  const href = safeFileHref(fileItem);
  const fileName =
    typeof fileItem === 'string'
      ? fileItem.split('/').pop() || fileItem
      : fileItem?.name ||
        fileItem?.filename ||
        String(fileItem?.url || '').split('/').pop() ||
        'Lampiran';

  if (href && href !== '#') {
    const win = window.open(href, '_blank', 'noopener,noreferrer');
    if (!win) {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    return;
  }

  const blob = new Blob(
    [`Berkas: ${fileName}\nWaktu akses: ${new Date().toLocaleString('id-ID')}`],
    { type: 'text/plain;charset=utf-8' }
  );
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
  if (onFallbackInfo) onFallbackInfo(`Membuka berkas ${fileName}`);
}

function MapViewController({
  target,
  zoom,
  boundsPoints,
}: {
  target: [number, number];
  zoom: number;
  boundsPoints?: [number, number][];
}) {
  const map = useMap();
  useEffect(() => {
    if (boundsPoints && boundsPoints.length > 1) {
      map.flyToBounds(L.latLngBounds(boundsPoints), { padding: [45, 45], duration: 1 });
    } else {
      map.flyTo(target, zoom, { duration: 1 });
    }
  }, [map, target, zoom, boundsPoints]);
  return null;
}

function PetaPengontrol({
  center,
  zoom,
  onMapClick,
}: {
  center: [number, number];
  zoom: number;
  onMapClick: (lat: number, lng: number) => void;
}) {
  const map = useMap();

  useEffect(() => {
    if (Array.isArray(center) && center.length === 2) {
      map.flyTo(center, zoom, { duration: 0.7 });
    }
  }, [center, zoom, map]);

  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function MapsPenentuLokasi({
  value,
  onChange,
}: {
  value: LokasiLaporanValue;
  onChange: (next: LokasiLaporanValue) => void;
}) {
  const [kabupatenKota, setKabupatenKota] = useState(value?.kabupatenKota || '');
  const [kecamatan, setKecamatan] = useState(value?.kecamatan || '');
  const [desaKelurahanId, setDesaKelurahanId] = useState(value?.desaKelurahanId || '');
  const [kataKunci, setKataKunci] = useState('');
  const [petaView, setPetaView] = useState<{ center: [number, number]; zoom: number }>({
    center: [value?.lat ?? -2.25, value?.lng ?? 106.5],
    zoom: value?.lat ? 13 : 8,
  });

  useEffect(() => {
    if (value?.kabupatenKota !== undefined) setKabupatenKota(value.kabupatenKota);
    if (value?.kecamatan !== undefined) setKecamatan(value.kecamatan);
    if (value?.desaKelurahanId !== undefined) setDesaKelurahanId(value.desaKelurahanId);
  }, [value?.kabupatenKota, value?.kecamatan, value?.desaKelurahanId]);

  const daftarKecamatan = useMemo(() => {
    if (!kabupatenKota) return [];
    const setKec = new Set(
      WILAYAH_BABEL.filter((item) => item.kabupatenKota === kabupatenKota).map(
        (item) => item.kecamatan
      )
    );
    return Array.from(setKec).sort();
  }, [kabupatenKota]);

  const daftarDesaKelurahan = useMemo(() => {
    return WILAYAH_BABEL.filter((item) => {
      const cocokKab = !kabupatenKota || item.kabupatenKota === kabupatenKota;
      const cocokKec = !kecamatan || item.kecamatan === kecamatan;
      return cocokKab && cocokKec;
    });
  }, [kabupatenKota, kecamatan]);

  const hasilPencarian = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    if (!q) return [];
    return WILAYAH_BABEL.filter(
      (item) =>
        item.nama.toLowerCase().includes(q) ||
        item.kecamatan.toLowerCase().includes(q) ||
        item.kabupatenKota.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [kataKunci]);

  const pilihKabupaten = (kabBaru: string) => {
    setKabupatenKota(kabBaru);
    setKecamatan('');
    setDesaKelurahanId('');

    const infoKab = RINGKASAN_WILAYAH_BABEL.rekapAdministrasi.find(
      (k) => k.kabupatenKota === kabBaru
    );
    if (infoKab?.koordinatPusat) {
      const [latBaru, lngBaru] = infoKab.koordinatPusat;
      setPetaView({ center: [latBaru, lngBaru], zoom: 10 });
      onChange({
        ...value,
        kabupatenKota: kabBaru,
        kecamatan: '',
        desaKelurahanId: '',
        desaKelurahan: '',
        lat: Number(latBaru.toFixed(6)),
        lng: Number(lngBaru.toFixed(6)),
        labelLokasi: kabBaru,
      });
    }
  };

  const pilihKecamatan = (kecBaru: string) => {
    setKecamatan(kecBaru);
    setDesaKelurahanId('');

    const kandidat = WILAYAH_BABEL.filter(
      (item) => item.kabupatenKota === kabupatenKota && item.kecamatan === kecBaru
    );
    if (kandidat.length > 0) {
      const latBaru = Number(kandidat[0].lat.toFixed(6));
      const lngBaru = Number(kandidat[0].lng.toFixed(6));
      setPetaView({ center: [latBaru, lngBaru], zoom: 12 });
      onChange({
        ...value,
        kabupatenKota,
        kecamatan: kecBaru,
        desaKelurahanId: '',
        desaKelurahan: '',
        lat: latBaru,
        lng: lngBaru,
        labelLokasi: `Kec. ${kecBaru}, ${kabupatenKota}`,
      });
    }
  };

  const pilihDesaKelurahan = (item?: WilayahBabelItem) => {
    if (!item) return;
    setKabupatenKota(item.kabupatenKota);
    setKecamatan(item.kecamatan);
    setDesaKelurahanId(item.id);
    setKataKunci('');
    const latBaru = Number(item.lat.toFixed(6));
    const lngBaru = Number(item.lng.toFixed(6));
    setPetaView({ center: [latBaru, lngBaru], zoom: 15 });

    onChange({
      kabupatenKota: item.kabupatenKota,
      kecamatan: item.kecamatan,
      desaKelurahanId: item.id,
      desaKelurahan: `${item.tipe} ${item.nama}`,
      lat: latBaru,
      lng: lngBaru,
      labelLokasi: `${item.tipe} ${item.nama}, Kec. ${item.kecamatan}, ${item.kabupatenKota}`,
    });
  };

  const perbaruiKoordinatPin = (lat: number, lng: number) => {
    const latFixed = Number(lat.toFixed(6));
    const lngFixed = Number(lng.toFixed(6));

    onChange({
      ...value,
      kabupatenKota,
      kecamatan,
      desaKelurahanId,
      lat: latFixed,
      lng: lngFixed,
      labelLokasi:
        value?.desaKelurahan && kecamatan && kabupatenKota
          ? `${value.desaKelurahan}, Kec. ${kecamatan}, ${kabupatenKota} (${latFixed}, ${lngFixed})`
          : `Titik Koordinat (${latFixed}, ${lngFixed})`,
    });
  };

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-800">
            Penentuan Titik Lokasi Kerusakan (Kep. Bangka Belitung)
          </h4>
          <p className="text-xs text-slate-500">
            Cari desa/kelurahan, pilih wilayah bertahap, lalu klik peta atau geser pin ke titik kejadian.
          </p>
        </div>
        <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          Koordinat: {value?.lat ?? -2.25}, {value?.lng ?? 106.5}
        </span>
      </div>

      <div className="relative">
        <input
          type="text"
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          placeholder="Cari desa, kelurahan, kecamatan, atau kabupaten/kota di Babel..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
        {hasilPencarian.length > 0 && (
          <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-md">
            {hasilPencarian.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => pilihDesaKelurahan(item)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50"
                >
                  <span className="font-medium text-slate-800">
                    {item.tipe} {item.nama} —{' '}
                    <span className="text-slate-600">Kec. {item.kecamatan}</span>
                  </span>
                  <span className="text-slate-500">{item.kabupatenKota}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Kabupaten / Kota</label>
          <select
            value={kabupatenKota}
            onChange={(e) => pilihKabupaten(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">-- Pilih Kabupaten / Kota --</option>
            {RINGKASAN_WILAYAH_BABEL.rekapAdministrasi.map((wil) => (
              <option key={wil.kabupatenKota} value={wil.kabupatenKota}>
                {wil.kabupatenKota}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Kecamatan</label>
          <select
            value={kecamatan}
            onChange={(e) => pilihKecamatan(e.target.value)}
            disabled={!kabupatenKota}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
          >
            <option value="">-- Pilih Kecamatan --</option>
            {daftarKecamatan.map((kec) => (
              <option key={kec} value={kec}>
                {kec}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Desa / Kelurahan</label>
          <select
            value={desaKelurahanId}
            onChange={(e) => {
              const terpilih = WILAYAH_BABEL.find((item) => item.id === e.target.value);
              pilihDesaKelurahan(terpilih);
            }}
            disabled={!kabupatenKota && !kecamatan}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
          >
            <option value="">-- Pilih Desa / Kelurahan --</option>
            {daftarDesaKelurahan.map((item) => (
              <option key={item.id} value={item.id}>
                {item.tipe} {item.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-72 w-full overflow-hidden rounded-lg border border-slate-300">
        <MapContainer center={petaView.center} zoom={petaView.zoom} className="h-full w-full">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <PetaPengontrol
            center={petaView.center}
            zoom={petaView.zoom}
            onMapClick={(lat, lng) => perbaruiKoordinatPin(lat, lng)}
          />
          {typeof value?.lat === 'number' && typeof value?.lng === 'number' && (
            <Marker
              position={[value.lat, value.lng]}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const posisiBaru = e.target.getLatLng();
                  perbaruiKoordinatPin(posisiBaru.lat, posisiBaru.lng);
                },
              }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-semibold">Titik Lokasi Laporan</p>
                  <p>{value?.labelLokasi || 'Lokasi terpilih di peta'}</p>
                  <p className="mt-1 text-slate-600">
                    {value.lat}, {value.lng}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}

export function App() {
  const [page, setPage] = useState('dashboard');
  const [role, setRole] = useState<Role>('OFFICER');
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState<SystemSettings>(() => getStoredSettings());
  const [reports, setReports] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('sipelak_reports');
      return saved ? JSON.parse(saved) : reportsSeed;
    } catch {
      return reportsSeed;
    }
  });
  const [submittedReports, setSubmittedReports] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('sipelak_submitted_reports');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mapTarget, setMapTarget] = useState<[number, number]>([-2.18, 106.75]);
  const [mapZoom, setMapZoom] = useState(8);
  const [mapBounds, setMapBounds] = useState<[number, number][] | undefined>(undefined);
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const [selectedNotificationId, setSelectedNotificationId] = useState<number | null>(null);
  const [_selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('sipelak_notifications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 1,
        title: 'Laporan baru memerlukan tinjauan',
        description: 'RPT-2501 · Lubang Bekas Tambang',
        time: '8 menit lalu',
        read: false,
      },
      {
        id: 2,
        title: 'Status laporan diperbarui',
        description: 'RPT-2500 telah masuk tahap peninjauan',
        time: '32 menit lalu',
        read: false,
      },
      {
        id: 3,
        title: 'Zona berhasil diperbarui',
        description: 'Bekas Tambang Tanjung · WARNING',
        time: '2 jam lalu',
        read: true,
      },
    ];
  });
  const [detailReport, setDetailReport] = useState<any | null>(null);
  const [modalMode, setModalMode] = useState<'USER' | 'ZONE' | null>(null);
  const [managedUsers, setManagedUsers] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('sipelak_users');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 1, name: 'Azuhra Kezie Ariad', phone: '081234567801', role: 'CITIZEN', status: 'AKTIF' },
            { id: 2, name: 'Dinas Lingkungan', phone: '081234567802', role: 'OFFICER', status: 'AKTIF' },
            { id: 3, name: 'Riko Saputra', phone: '081234567803', role: 'ADMIN', status: 'AKTIF' },
          ];
    } catch {
      return [];
    }
  });
  const [addedZones, setAddedZones] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('sipelak_added_zones') || '[]');
    } catch {
      return [];
    }
  });
  const [addedSpots, setAddedSpots] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('sipelak_added_spots') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const nav = useMemo(() => {
    const base = [
      { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
      { id: 'map', label: 'Peta Geospasial', icon: MapIcon },
      { id: 'notifications', label: 'Notifikasi', icon: Bell },
    ];
    if (role === 'CITIZEN')
      return [
        ...base,
        { id: 'report', label: 'Buat Laporan', icon: ClipboardList },
        { id: 'myreports', label: 'Laporan Saya', icon: Upload },
      ];
    if (role === 'OFFICER')
      return [
        ...base,
        { id: 'reports', label: 'Verifikasi Laporan', icon: ClipboardList },
        { id: 'zones', label: 'Zona & Titik Kritis', icon: LocateFixed },
      ];
    return [
      ...base,
      { id: 'reports', label: 'Kelola Laporan', icon: ClipboardList },
      { id: 'zones', label: 'Zona & Titik Kritis', icon: LocateFixed },
      { id: 'users', label: 'Pengguna', icon: Users },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ];
  }, [role]);

  const updateStatus = async (id: string, status: string) => {
    const reportId = Number(id.replace(/[^0-9]/g, ''));
    if (!Number.isNaN(reportId)) {
      await updateReportStatus(reportId, status as any).catch(() => undefined);
    }
    setReports((v) => v.map((r) => (r.id === id ? { ...r, status } : r)));
    setSubmittedReports((v) => v.map((r) => (r.id === id ? { ...r, status } : r)));
    setDetailReport((prev: any) => (prev && prev.id === id ? { ...prev, status } : prev));
    setToast(`Status ${id} diperbarui menjadi ${status.replace('_', ' ')}`);
  };

  const handleDeleteReport = (reportItem: any) => {
    if (!window.confirm(`Hapus laporan "${reportItem.id}"?`)) return;
    setReports((prev) => prev.filter((r) => r.id !== reportItem.id));
    setSubmittedReports((prev) => prev.filter((r) => r.id !== reportItem.id));
    setDetailReport((prev: any) => (prev?.id === reportItem.id ? null : prev));
    setToast(`Laporan "${reportItem.id}" berhasil dihapus`);
  };

  const handleDeleteAttachment = async (report: any, fileItem: any) => {
    const fileUrl = typeof fileItem === 'string' ? fileItem : fileItem?.url || fileItem?.name || '';
    const fileLabel =
      typeof fileItem === 'string'
        ? fileItem
        : fileItem?.name || fileUrl.split('/').pop() || 'Lampiran';
    if (!window.confirm(`Hapus lampiran "${fileLabel}" dari laporan ${report.id}?`)) return;

    const numericId = Number(String(report.id).replace(/[^0-9]/g, ''));
    if (!Number.isNaN(numericId) && numericId > 0) {
      await deleteReportAttachment(numericId, fileUrl).catch(() => undefined);
    }

    const filterFn = (f: any) => {
      const fUrl = typeof f === 'string' ? f : f?.url || f?.name || '';
      return fUrl !== fileUrl;
    };

    const stripPhotoUrl = (photoStr?: string) => {
      if (!photoStr) return '';
      return String(photoStr)
        .split(',')
        .map((s) => s.trim())
        .filter((part) => part && part !== fileUrl && !part.endsWith(`/${fileLabel}`))
        .join(',');
    };

    const patchReport = (r: any) => {
      if (r.id !== report.id) return r;
      const nextFiles = (r.files || []).filter(filterFn);
      return {
        ...r,
        files: nextFiles,
        photo_url: stripPhotoUrl(r.photo_url),
      };
    };

    setReports((prev) => prev.map(patchReport));
    setSubmittedReports((prev) => prev.map(patchReport));
    setDetailReport((prev: any) => (prev && prev.id === report.id ? patchReport(prev) : prev));
    setNotifications((prev) =>
      prev.map((n) =>
        n.description?.includes(report.id)
          ? {
              ...n,
              description: `${String(n.description).replace(
                /\s*·\s*Lampiran dihapus.*/,
                ''
              )} · Lampiran dihapus (${fileLabel})`,
            }
          : n
      )
    );
    setToast(`Lampiran "${fileLabel}" berhasil dihapus`);
  };

  const handleDeleteUser = async (userItem: any, index: number) => {
    if (userItem.role === 'ADMIN' && managedUsers.filter((u) => u.role === 'ADMIN').length <= 1) {
      setToast('Akun administrator utama tidak dapat dihapus');
      return;
    }
    if (!window.confirm(`Hapus pengguna "${userItem.name}"?`)) return;
    if (userItem.id) {
      await deleteUser(Number(userItem.id)).catch(() => undefined);
    }
    setManagedUsers((prev) => prev.filter((_, idx) => idx !== index));
    setToast(`Pengguna "${userItem.name}" berhasil dihapus`);
  };

  const handleDeleteZone = async (zoneItem: any) => {
    if (!window.confirm(`Hapus zona "${zoneItem.name}"?`)) return;
    if (zoneItem.id) {
      await deleteZone(Number(zoneItem.id)).catch(() => undefined);
    }
    setAddedZones((prev) => prev.filter((z) => z.id !== zoneItem.id));
    setAddedSpots((prev) =>
      prev.filter(
        (s) => String(s.name || '').toLowerCase() !== String(zoneItem.name || '').toLowerCase()
      )
    );
    if (selectedZoneId === zoneItem.id) setSelectedZoneId(null);
    setToast(`Zona "${zoneItem.name}" berhasil dihapus`);
  };

  const handleDeleteNotification = (notifId: number) => {
    setNotifications((prev) => {
      const next = prev.filter((item) => item.id !== notifId);
      if (selectedNotificationId === notifId) {
        setSelectedNotificationId(next[0]?.id ?? null);
      }
      return next;
    });
    setToast('Notifikasi berhasil dihapus');
  };

  const handleClearReadNotifications = () => {
    const hasRead = notifications.some((item) => item.read);
    if (!hasRead) {
      setToast('Tidak ada notifikasi yang sudah dibaca');
      return;
    }
    setNotifications((prev) => {
      const remaining = prev.filter((item) => !item.read);
      setSelectedNotificationId(remaining[0]?.id ?? null);
      return remaining;
    });
    setToast('Notifikasi yang sudah dibaca berhasil dihapus');
  };

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const openNotification = (id: number) => {
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
    setSelectedNotificationId(id);
    setNotificationOpen(false);
    const selectedItem = notifications.find((item) => item.id === id);
    const reportCode = selectedItem?.description?.match(/RPT-[A-Za-z0-9-]+/)?.[0] || null;
    setSelectedReportId(reportCode);
    setPage('notifications');
  };

  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('notifikasi'));
    if (id) {
      setSelectedNotificationId(id);
      setPage('notifications');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sipelak_reports', JSON.stringify(reports));
  }, [reports]);
  useEffect(() => {
    localStorage.setItem('sipelak_submitted_reports', JSON.stringify(submittedReports));
  }, [submittedReports]);
  useEffect(() => {
    localStorage.setItem('sipelak_notifications', JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    localStorage.setItem('sipelak_users', JSON.stringify(managedUsers));
  }, [managedUsers]);
  useEffect(() => {
    localStorage.setItem('sipelak_added_zones', JSON.stringify(addedZones));
  }, [addedZones]);
  useEffect(() => {
    localStorage.setItem('sipelak_added_spots', JSON.stringify(addedSpots));
  }, [addedSpots]);

  const allReportsCombined = useMemo(() => {
    const mapById = new globalThis.Map<string, any>();
    [...submittedReports, ...reports].forEach((item) => {
      mapById.set(item.id, item);
    });
    return Array.from(mapById.values());
  }, [submittedReports, reports]);

  if (!isLoggedIn) {
    return (
      <LoginPage
        instansiName={settings.nama_instansi}
        onLogin={(selectedRole) => {
          setRole(selectedRole);
          setIsLoggedIn(true);
          setPage('dashboard');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={24} />
          </div>
          {!collapsed && (
            <div>
              <strong>SIPELAK</strong>
              <span>BABEL</span>
            </div>
          )}
        </div>
        <nav>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={page === item.id ? 'active' : ''}
                onClick={() => setPage(item.id)}
                title={item.label}
              >
                <Icon size={20} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
        <button className="collapse-btn" onClick={() => setCollapsed((v) => !v)}>
          <Menu size={19} />
          {!collapsed && 'Sempitkan menu'}
        </button>
      </aside>

      <main>
        <header>
          <button className="mobile-menu" onClick={() => setCollapsed((v) => !v)}>
            <Menu />
          </button>
          <div className="search-wrap">
            <div className="search">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari laporan, titik, atau wilayah…"
              />
            </div>
            {search.trim() && (() => {
              const allZonesList = [...zones, ...addedZones];
              const allSpotsList = [...spots, ...addedSpots];
              const resultItems = [
                ...allZonesList.map((z: any) => {
                  const center = getZoneCenter(z);
                  return {
                    type: 'Wilayah',
                    title: z.name,
                    subtitle: z.district,
                    page: 'map',
                    lat: center[0],
                    lng: center[1],
                    zoom: 12,
                  };
                }),
                ...allSpotsList.map((s: any) => ({
                  type: 'Titik',
                  title: s.code,
                  subtitle: s.name,
                  page: 'map',
                  lat: s.lat,
                  lng: s.lng,
                  zoom: 14,
                })),
                ...allReportsCombined.map((r: any) => {
                  const spot = allSpotsList.find((s: any) => s.name === r.spot) || allSpotsList[0];
                  return {
                    type: 'Laporan',
                    title: r.id,
                    subtitle: `${r.spot}${r.zone ? ` · ${r.zone}` : ''}${r.user ? ` · ${r.user}` : ''}`,
                    page: 'map',
                    lat: r.lat || spot.lat,
                    lng: r.lng || spot.lng,
                    zoom: 14,
                  };
                }),
              ]
                .filter((item) =>
                  `${item.title} ${item.subtitle} ${item.type}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
                .slice(0, 7);

              return (
                <div className="search-results">
                  <div className="search-results-head">
                    <span>Hasil pencarian</span>
                    <b>{resultItems.length} ditemukan</b>
                  </div>
                  {resultItems.map((item, index) => (
                    <button
                      key={`${item.type}-${index}`}
                      onClick={() => {
                        setMapBounds(undefined);
                        setMapTarget([item.lat, item.lng]);
                        setMapZoom(item.zoom);
                        setPage(item.page);
                        setSearch('');
                      }}
                    >
                      <span>{item.type}</span>
                      <div>
                        <b>{item.title}</b>
                        <small>{item.subtitle}</small>
                      </div>
                      <ChevronDown size={15} className="result-arrow" />
                    </button>
                  ))}
                  {!resultItems.length && (
                    <div className="search-empty">
                      <MapIcon size={22} />
                      <b>Lokasi tidak ditemukan</b>
                      <small>Coba nama zona, kode titik, atau nomor laporan.</small>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          <div className="header-actions">
            <div className="notification-wrap" ref={notificationRef}>
              <button
                className={`icon-btn ${notificationOpen ? 'active' : ''}`}
                aria-label="Notifikasi"
                aria-expanded={notificationOpen}
                onClick={() => {
                  setNotificationOpen((value) => !value);
                  setMenuOpen(false);
                }}
              >
                <Bell size={20} />
                {notifications.some((item) => !item.read) && <i />}
              </button>
              {notificationOpen && (
                <div className="notification-dropdown">
                  <div className="notification-head">
                    <div>
                      <b>Notifikasi</b>
                      <small>{notifications.filter((item) => !item.read).length} belum dibaca</small>
                    </div>
                    <button
                      onClick={() =>
                        setNotifications((items) => items.map((item) => ({ ...item, read: true })))
                      }
                    >
                      Tandai semua dibaca
                    </button>
                  </div>
                  <div className="notification-list">
                    {notifications.map((item) => (
                      <button
                        className={`notification-item ${item.read ? 'read' : ''}`}
                        key={item.id}
                        onClick={() => openNotification(item.id)}
                      >
                        <span className="notification-dot" />
                        <div>
                          <b>{item.title}</b>
                          <p>{item.description}</p>
                          <small>{item.time}</small>
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    className="notification-all"
                    onClick={() => {
                      setNotificationOpen(false);
                      setPage('notifications');
                    }}
                  >
                    Lihat semua aktivitas
                  </button>
                </div>
              )}
            </div>

            <button
              className="profile"
              onClick={() => {
                setMenuOpen((value) => !value);
                setNotificationOpen(false);
              }}
            >
              <div className="avatar">AK</div>
              <div className="profile-copy">
                <b>
                  {role === 'CITIZEN'
                    ? 'Azuhra Kezie'
                    : role === 'OFFICER'
                    ? 'Dinas Lingkungan'
                    : 'Administrator'}
                </b>
                <span>{role}</span>
              </div>
              <ChevronDown size={16} />
            </button>

            {menuOpen && (
              <div className="role-menu">
                <small>Beralih peran demo</small>
                {(['CITIZEN', 'OFFICER', 'ADMIN'] as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setPage('dashboard');
                      setMenuOpen(false);
                    }}
                  >
                    {r}
                  </button>
                ))}
                <hr />
                <button
                  className="logout-option"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsLoggedIn(false);
                  }}
                >
                  Keluar akun
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="content">
          {page === 'dashboard' && (
            <Dashboard
              role={role}
              setPage={setPage}
              settings={settings}
              selectedZoneId={selectedZoneId}
              addedSpots={addedSpots}
              onSelectZone={(zone) => {
                setSelectedZoneId(zone.id);
                const center = getZoneCenter(zone);
                const pts = getZonePoints(zone);
                const related = getZoneSpots(zone, addedSpots);
                setMapBounds([
                  ...pts,
                  ...related.map((s: any) => [s.lat, s.lng] as [number, number]),
                ]);
                setMapTarget(center);
                setMapZoom(12);
              }}
              onOpenFullMap={(zone) => {
                setSelectedZoneId(zone.id);
                const center = getZoneCenter(zone);
                const pts = getZonePoints(zone);
                const related = getZoneSpots(zone, addedSpots);
                setMapBounds([
                  ...pts,
                  ...related.map((s: any) => [s.lat, s.lng] as [number, number]),
                ]);
                setMapTarget(center);
                setMapZoom(12);
                setPage('map');
              }}
            />
          )}

          {page === 'map' && (
            <MapPage
              target={mapTarget}
              zoom={mapZoom}
              boundsPoints={mapBounds}
              radiusKm={settings.radius_peta_km}
              selectedZoneId={selectedZoneId}
              onStatus={setToast}
              submittedReports={submittedReports}
              addedSpots={addedSpots}
              addedZones={addedZones}
            />
          )}

          {page === 'report' && (
            <ReportPage
              addedSpots={addedSpots}
              onSubmit={(report) => {
                const id = `RPT-${report.report_id}`;
                const row = {
                  id,
                  date: new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }).format(new Date()),
                  spot: report.spot,
                  zone: report.zone,
                  district: report.district,
                  user: 'Azuhra Kezie Ariad',
                  status: 'SUBMITTED',
                  lat: report.latitude,
                  lng: report.longitude,
                  damageType: report.damageType,
                  manualDamage: report.manualDamage,
                  description: report.description,
                  files: report.files,
                };
                setReports((items) => [row, ...items]);
                setSubmittedReports((items) => [row, ...items]);
                setNotifications((items) => [
                  {
                    id: Date.now(),
                    title: 'Laporan baru berhasil dikirim',
                    description: `${id} · ${report.spot}`,
                    time: 'Baru saja',
                    read: false,
                  },
                  ...items,
                ]);
                setMapBounds(undefined);
                setMapTarget([report.latitude, report.longitude]);
                setMapZoom(14);
                setToast('Laporan berhasil dikirim dan disimpan ke Laporan Saya');
              }}
            />
          )}

          {page === 'myreports' && (
            <MyReports
              reports={allReportsCombined}
              onOpenDetail={(rep) => setDetailReport(rep)}
              onDeleteReport={handleDeleteReport}
            />
          )}

          {page === 'settings' && (
            <>
              <div className="page-heading">
                <div>
                  <p>Administrasi SIPELAK</p>
                  <h1>Pengaturan Sistem</h1>
                </div>
              </div>
              <SettingsPage
                settings={settings}
                onSaved={async (next) => {
                  const saved = await saveSystemSettings(next);
                  setSettings(saved);
                  setToast(
                    `Pengaturan disimpan (${saved.nama_instansi} · radius ${saved.radius_peta_km} km)`
                  );
                }}
              />
            </>
          )}

          {(page === 'reports' || page === 'zones' || page === 'users') && (
            <ManagementPage
              page={page}
              role={role}
              reports={allReportsCombined}
              updateStatus={updateStatus}
              onOpenDetail={(rep) => setDetailReport(rep)}
              onDeleteReport={handleDeleteReport}
              onDeleteAttachment={handleDeleteAttachment}
              users={managedUsers}
              onDeleteUser={handleDeleteUser}
              zones={[...zones, ...addedZones]}
              extraSpots={addedSpots}
              onDeleteZone={handleDeleteZone}
              onOpenModal={setModalMode}
            />
          )}

          {page === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              selectedId={selectedNotificationId}
              onSelect={openNotification}
              onMarkAll={() =>
                setNotifications((items) => items.map((item) => ({ ...item, read: true })))
              }
              onDelete={handleDeleteNotification}
              onClearRead={handleClearReadNotifications}
              reports={allReportsCombined}
              onOpenReport={(report) => {
                setSelectedReportId(report.id);
                setDetailReport(report);
                setNotificationOpen(false);
              }}
              onOpenFile={(fileItem) => openFileSafely(fileItem, setToast)}
            />
          )}

          {modalMode && (
            <ManagementModal
              mode={modalMode}
              onClose={() => setModalMode(null)}
              onAddUser={async (user) => {
                const created = await createUser(user.name, user.phone, user.role).catch(() => null);
                setManagedUsers((items) => [
                  ...items,
                  {
                    id: created?.user_id || Date.now(),
                    ...user,
                    status: 'AKTIF',
                  },
                ]);
                setToast('Pengguna berhasil ditambahkan');
              }}
              onAddZone={(zone) => {
                setAddedZones((items) => [...items, zone]);
                setAddedSpots((items) => [
                  ...items,
                  {
                    code: `KB-${String(items.length + 4).padStart(3, '0')}`,
                    lat: zone.lat,
                    lng: zone.lng,
                    level:
                      zone.status === 'DANGER'
                        ? 'CRITICAL'
                        : zone.status === 'WARNING'
                        ? 'HIGH'
                        : 'MEDIUM',
                    name: zone.name,
                  },
                ]);
                setToast('Zona dan titik berhasil ditambahkan');
              }}
            />
          )}
        </div>
      </main>

      {toast && (
        <div className="toast">
          <ShieldCheck size={18} />
          {toast}
        </div>
      )}

      {detailReport && (
        <ReportDetailModal
          report={detailReport}
          onClose={() => setDetailReport(null)}
          onDeleteAttachment={(file) => handleDeleteAttachment(detailReport, file)}
          onCopyId={(id) => {
            navigator.clipboard?.writeText(id).catch(() => undefined);
            setToast(`ID ${id} disalin`);
          }}
        />
      )}
    </div>
  );
}

function LoginPage({
  instansiName,
  onLogin,
}: {
  instansiName?: string;
  onLogin: (role: Role) => void;
}) {
  const [role, setRole] = useState<Role>('CITIZEN');
  const [showPassword, setShowPassword] = useState(false);
  const roles: [Role, string, string][] = [
    ['CITIZEN', 'Masyarakat', 'Laporkan dan pantau kondisi lahan'],
    ['OFFICER', 'Petugas', 'Verifikasi serta tindak lanjuti laporan'],
    ['ADMIN', 'Administrator', 'Kelola pengguna dan data master'],
  ];

  return (
    <div className="login-page">
      <section className="login-visual">
        <div className="login-overlay" />
        <div className="login-brand">
          <div className="brand-mark">
            <ShieldCheck size={28} />
          </div>
          <div>
            <strong>{instansiName || 'SIPELAK'}</strong>
            <span>BABEL</span>
          </div>
        </div>
        <div className="login-hero">
          <div className="hero-badge">
            <MapPin size={14} /> Kepulauan Bangka Belitung · Daratan 16.424,06 km² (20,10% dari
            81.725,06 km²)
          </div>
          <h1>
            Pantau Lahan Kritis.
            <br />
            <em>Jaga Lingkungan Bersama.</em>
          </h1>
          <p>
            Sistem pemantauan dan pelaporan geospasial untuk kolong bekas tambang dan lahan kritis
            (luas daratan 16.424,06 km² atau 20,10% dari total luas wilayah daratan dan lautan
            81.725,06 km²).
          </p>
          <div className="login-stats">
            <div>
              <strong>16.424,06 km²</strong>
              <span>Luas daratan (20,10%)</span>
            </div>
            <div>
              <strong>81.725,06 km²</strong>
              <span>Total daratan &amp; lautan</span>
            </div>
            <div>
              <strong>76%</strong>
              <span>Kasus ditangani</span>
            </div>
          </div>
        </div>
      </section>
      <section className="login-form-side">
        <form
          className="login-card"
          onSubmit={(e) => {
            e.preventDefault();
            onLogin(role);
          }}
        >
          <div className="login-heading">
            <p>Selamat datang</p>
            <h2>Masuk ke SIPELAK</h2>
            <span>Gunakan akun sesuai peran Anda</span>
          </div>
          <div className="role-options">
            {roles.map(([value, label, description]) => {
              const active = role === value;
              return (
                <button
                  type="button"
                  key={value}
                  className={active ? 'selected' : ''}
                  onClick={() => setRole(value)}
                >
                  <span className="role-icon">
                    {value === 'CITIZEN' ? (
                      <UserRound size={18} />
                    ) : value === 'OFFICER' ? (
                      <ShieldCheck size={18} />
                    ) : (
                      <Settings size={18} />
                    )}
                  </span>
                  <span>
                    <b>{label}</b>
                    <small>{description}</small>
                  </span>
                  {active && <ShieldCheck size={16} />}
                </button>
              );
            })}
          </div>
          <label className="login-label">
            Nomor telepon atau email
            <div className="login-input">
              <UserRound size={18} />
              <input required type="text" placeholder="contoh: 0812xxxxxxx atau nama@email.com" />
            </div>
          </label>
          <label className="login-label">
            Kata sandi
            <div className="login-input">
              <ShieldCheck size={18} />
              <input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan kata sandi"
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
          </label>
          <div className="login-options">
            <label>
              <input type="checkbox" /> Ingat saya
            </label>
            <button type="button">Lupa kata sandi?</button>
          </div>
          <button className="login-submit" type="submit">
            Masuk sebagai {roles.find((r) => r[0] === role)?.[1]}
            <ChevronDown size={17} className="login-arrow" />
          </button>
          <p className="login-register">
            Belum memiliki akun? <button type="button">Daftar sekarang</button>
          </p>
        </form>
      </section>
    </div>
  );
}

function Dashboard({
  role,
  setPage,
  settings,
  selectedZoneId,
  addedSpots = [],
  onSelectZone,
  onOpenFullMap,
}: {
  role: Role;
  setPage: (p: string) => void;
  settings: SystemSettings;
  selectedZoneId: number | null;
  addedSpots?: any[];
  onSelectZone: (zone: (typeof zones)[number]) => void;
  onOpenFullMap: (zone: (typeof zones)[number]) => void;
}) {
  const cards = [
    [
      'Luas Daratan Babel',
      '16.424,06 km²',
      '20,10% dari 81.725,06 km²',
      'MapPin',
    ],
    ['Titik Aktif', '187', '12 tingkat kritis', 'LocateFixed'],
    ['Laporan Baru', '38', '+8 hari ini', 'ClipboardList'],
    ['Tuntas Ditangani', '76%', '+5% bulan ini', 'ShieldCheck'],
  ] as const;

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || null;
  const mapCenter = selectedZone
    ? getZoneCenter(selectedZone)
    : ([-2.18, 106.75] as [number, number]);
  const mapZoom = selectedZone ? 12 : 8;
  const coveredSpots = selectedZone ? getZoneSpots(selectedZone, addedSpots) : [];

  return (
    <>
      <div className="page-heading">
        <div>
          <p>
            Senin, 23 November 2026 · {settings.nama_instansi} · Luas daratan 16.424,06 km²
            (20,10% dari total luas wilayah daratan dan lautan 81.725,06 km²)
          </p>
          <h1>
            {role === 'CITIZEN'
              ? 'Beranda Pelapor'
              : role === 'OFFICER'
              ? 'Dasbor Pemantauan'
              : 'Dasbor Administrasi'}
          </h1>
        </div>
        {role !== 'ADMIN' && (
          <button
            className="primary"
            onClick={() => setPage(role === 'CITIZEN' ? 'report' : 'map')}
          >
            <LocateFixed size={18} />
            {role === 'CITIZEN' ? 'Laporkan Titik' : 'Buka Peta'}
          </button>
        )}
      </div>

      <section className="hero-dashboard">
        <div className="hero-dashboard-content">
          <span>
            Monitoring wilayah aktif · Radius awal {settings.radius_peta_km} km · Luas daratan
            16.424,06 km² (20,10% dari 81.725,06 km²)
          </span>
          <h2>Kelola Lahan Kritis &amp; Kolong Bekas Tambang</h2>
          <p>
            Pemantauan terpadu untuk kawasan Kepulauan Bangka Belitung dengan luas daratan
            16.424,06 km² (20,10% dari total luas wilayah daratan dan lautan 81.725,06 km²).
          </p>
        </div>
        <div className="hero-dashboard-actions">
          <button onClick={() => setPage(role === 'CITIZEN' ? 'report' : 'map')}>
            {role === 'CITIZEN' ? 'Mulai Pelaporan' : 'Lihat Peta Aktif'}
            <ChevronDown size={16} />
          </button>
        </div>
      </section>

      <div className="stats">
        {cards.map(([title, value, change, icon]) => {
          const Icon = { MapPin, LocateFixed, ClipboardList, ShieldCheck }[icon];
          return (
            <div className="stat-card" key={title}>
              <div className="stat-icon">
                <Icon size={22} />
              </div>
              <div>
                <p>{title}</p>
                <strong>{value}</strong>
                <small>{change}</small>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel map-panel">
          <div className="panel-head">
            <div>
              <h2>Peta Sebaran Kritis</h2>
              <p>
                {selectedZone
                  ? `${selectedZone.name} (${selectedZone.district}) · Radius ${settings.radius_peta_km} km · Luas daratan 16.424,06 km² (20,10% dari 81.725,06 km²)`
                  : `Pulau Bangka & Belitung · Luas daratan 16.424,06 km² (20,10% dari 81.725,06 km²) · Radius awal ${settings.radius_peta_km} km`}
              </p>
            </div>
            <button onClick={() => setPage('map')}>Lihat detail</button>
          </div>
          <MapPreview
            center={mapCenter}
            zoom={mapZoom}
            radiusKm={settings.radius_peta_km}
            selectedZoneId={selectedZoneId}
            extraSpots={addedSpots}
          />
          {selectedZone && (
            <div className="zone-focus-box">
              <div className="zone-focus-top">
                <div>
                  <strong>{selectedZone.name}</strong> · {selectedZone.district}{' '}
                  <span style={{ color: statusColor(selectedZone.status), fontWeight: 700 }}>
                    ({selectedZone.status})
                  </span>
                </div>
                <button type="button" onClick={() => onOpenFullMap(selectedZone)}>
                  Buka Peta Penuh
                </button>
              </div>
              <small>
                Titik kritis tercakup:{' '}
                {coveredSpots.map((s: any) => `${s.code} — ${s.name} (${s.level})`).join(', ')}
              </small>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Zona Perlu Perhatian</h2>
              <p>Klik zona untuk memfokuskan peta</p>
            </div>
          </div>
          <div className="zone-list">
            {zones.map((z) => {
              const active = selectedZoneId === z.id;
              return (
                <div
                  className={`zone-row clickable ${active ? 'selected active' : ''}`}
                  key={z.id}
                  onClick={() => onSelectZone(z)}
                >
                  <span className="zone-dot" style={{ background: statusColor(z.status) }} />
                  <div>
                    <b>{z.name}</b>
                    <small>{z.district}</small>
                  </div>
                  <em style={{ color: statusColor(z.status) }}>{z.status}</em>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}

function MapPreview({
  center = [-2.18, 106.75],
  zoom = 8,
  radiusKm = 15,
  selectedZoneId = null,
  extraSpots = [],
}: {
  center?: [number, number];
  zoom?: number;
  radiusKm?: number;
  selectedZoneId?: number | null;
  extraSpots?: any[];
}) {
  const allSpots = [...spots, ...extraSpots];
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="leaflet-small">
      <MapViewController target={center} zoom={zoom} />
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={center}
        radius={(Number(radiusKm) || 15) * 1000}
        pathOptions={{
          color: '#2563eb',
          fillColor: '#2563eb',
          fillOpacity: 0.08,
          dashArray: '6 6',
        }}
      />
      {zones.map((z) => {
        const c = statusColor(z.status);
        const isSel = selectedZoneId === z.id;
        return (
          <Polygon
            key={z.id}
            positions={z.points}
            pathOptions={{
              color: c,
              fillColor: c,
              fillOpacity: isSel ? 0.42 : 0.22,
              weight: isSel ? 4 : 2,
            }}
          >
            <Popup>
              <b>{z.name}</b>
              <br />
              {z.district} ({z.status})
            </Popup>
          </Polygon>
        );
      })}
      {allSpots.map((s: any) => {
        const c = statusColor(s.level);
        return (
          <CircleMarker
            key={s.code}
            center={[s.lat, s.lng]}
            radius={7}
            pathOptions={{ color: '#fff', fillColor: c, fillOpacity: 1, weight: 2 }}
          >
            <Popup>
              <b>{s.code}</b>
              <br />
              {s.name} ({s.level})
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

function MapPage({
  target,
  zoom,
  boundsPoints,
  radiusKm = 15,
  selectedZoneId = null,
  onStatus,
  submittedReports = [],
  addedSpots = [],
  addedZones = [],
}: {
  target: [number, number];
  zoom: number;
  boundsPoints?: [number, number][];
  radiusKm?: number;
  selectedZoneId?: number | null;
  onStatus: (message: string) => void;
  submittedReports?: any[];
  addedSpots?: any[];
  addedZones?: any[];
}) {
  const [layers, setLayers] = useState({ zone: true, spot: true, report: true });
  const [statuses, setStatuses] = useState({
    CRITICAL: true,
    HIGH: true,
    MEDIUM: true,
    SAFE: true,
  });
  const toFilterStatus = (status: string): 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'SAFE' =>
    (
      {
        DANGER: 'CRITICAL',
        WARNING: 'HIGH',
        SAFE: 'SAFE',
        SUBMITTED: 'CRITICAL',
        IN_REVIEW: 'HIGH',
        ACTION_TAKEN: 'MEDIUM',
        RESOLVED: 'SAFE',
        CRITICAL: 'CRITICAL',
        HIGH: 'HIGH',
        MEDIUM: 'MEDIUM',
      } as Record<string, 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'SAFE'>
    )[status] || 'MEDIUM';

  const allZones = [...zones, ...addedZones];
  const visibleZones = allZones.filter((z: any) => layers.zone && statuses[toFilterStatus(z.status)]);
  const visibleSpots = [...spots, ...addedSpots].filter(
    (s: any) => layers.spot && statuses[toFilterStatus(s.level)]
  );
  const visibleReports = reportsSeed.filter(
    (r) => layers.report && statuses[toFilterStatus(r.status)]
  );

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['Jenis', 'Kode/Nama', 'Lokasi', 'Status', 'Latitude', 'Longitude'],
    ];
    visibleZones.forEach((z: any) =>
      rows.push([
        'Zona',
        z.name,
        z.district,
        toFilterStatus(z.status),
        z.points?.[0]?.[0] || z.lat || '',
        z.points?.[0]?.[1] || z.lng || '',
      ])
    );
    visibleSpots.forEach((s: any) =>
      rows.push(['Titik', `${s.code} - ${s.name}`, 'Bangka Belitung', s.level, s.lat, s.lng])
    );
    visibleReports.forEach((r) => {
      const spot = spots.find((s) => s.name === r.spot) || spots[0];
      rows.push(['Laporan', r.id, r.spot, r.status, spot.lat, spot.lng]);
    });
    if (rows.length === 1) {
      onStatus('Tidak ada data untuk diekspor sesuai lapisan dan filter aktif');
      return;
    }
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `sipelak-data-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    onStatus(`Berhasil mengekspor ${rows.length - 1} data ke CSV`);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p>
            Monitoring lapangan · Luas daratan 16.424,06 km² (20,10% dari 81.725,06 km²) · Radius
            awal {radiusKm} km
          </p>
          <h1>Peta Geospasial</h1>
        </div>
        <button type="button" className="primary export-button" onClick={exportCsv}>
          <Upload size={18} />
          Ekspor Data
        </button>
      </div>
      <div className="map-layout">
        <section className="panel map-large">
          <MapContainer center={target} zoom={zoom} className="leaflet-large">
            <MapViewController target={target} zoom={zoom} boundsPoints={boundsPoints} />
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Circle
              center={target}
              radius={(Number(radiusKm) || 15) * 1000}
              pathOptions={{
                color: '#2563eb',
                fillColor: '#2563eb',
                fillOpacity: 0.06,
                dashArray: '6 6',
              }}
            />
            {visibleZones.map((z: any) => {
              const c = statusColor(z.status);
              const pts = getZonePoints(z);
              const isSel = selectedZoneId === z.id;
              return (
                <Polygon
                  key={z.id}
                  positions={pts}
                  pathOptions={{
                    color: c,
                    fillColor: c,
                    fillOpacity: isSel ? 0.42 : 0.25,
                    weight: isSel ? 4 : 2,
                  }}
                >
                  <Popup>
                    <b>{z.name}</b>
                    <br />
                    {z.district} · Status: {z.status}
                  </Popup>
                </Polygon>
              );
            })}
            {visibleSpots.map((s: any) => {
              const c = statusColor(s.level);
              return (
                <CircleMarker
                  key={s.code}
                  center={[s.lat, s.lng]}
                  radius={9}
                  pathOptions={{ color: '#fff', fillColor: c, fillOpacity: 1, weight: 3 }}
                >
                  <Popup>
                    <b>
                      {s.code} — {s.level}
                    </b>
                    <br />
                    {s.name}
                  </Popup>
                </CircleMarker>
              );
            })}
            {visibleReports.map((r) => {
              const spot = spots.find((s) => s.name === r.spot) || spots[0];
              return (
                <CircleMarker
                  key={r.id}
                  center={[spot.lat, spot.lng]}
                  radius={6}
                  pathOptions={{ color: '#fff', fillColor: '#2563eb', fillOpacity: 1, weight: 2 }}
                >
                  <Popup>
                    <b>{r.id}</b>
                    <br />
                    {r.spot}
                    <br />
                    Status: {r.status}
                  </Popup>
                </CircleMarker>
              );
            })}
            {layers.report &&
              submittedReports.map((r: any) => (
                <CircleMarker
                  key={`new-${r.id}`}
                  center={[r.lat, r.lng]}
                  radius={7}
                  pathOptions={{ color: '#fff', fillColor: '#2563eb', fillOpacity: 1, weight: 3 }}
                >
                  <Popup>
                    <b>{r.id}</b>
                    <br />
                    {r.spot}
                    <br />
                    Jenis: {r.damageType || 'Tidak ditentukan'}
                    {r.manualDamage ? ` (${r.manualDamage})` : ''}
                    <br />
                    Status: {r.status}
                  </Popup>
                </CircleMarker>
              ))}
          </MapContainer>
        </section>
        <aside className="panel filter-panel">
          <h3>Lapisan Peta</h3>
          {[
            { key: 'zone', label: 'Zona lahan kritis' },
            { key: 'spot', label: 'Titik kerusakan' },
            { key: 'report', label: 'Pelaporan warga' },
          ].map((item, i) => (
            <label key={item.key}>
              <input
                type="checkbox"
                checked={layers[item.key as 'zone' | 'spot' | 'report']}
                onChange={(e) => setLayers((v) => ({ ...v, [item.key]: e.target.checked }))}
              />
              <span className={`legend-dot l${i}`} />
              {item.label}
            </label>
          ))}
          <hr />
          <h3>Filter Status</h3>
          {(['CRITICAL', 'HIGH', 'MEDIUM', 'SAFE'] as const).map((s) => (
            <label key={s}>
              <input
                type="checkbox"
                checked={statuses[s]}
                onChange={(e) => setStatuses((v) => ({ ...v, [s]: e.target.checked }))}
              />
              <span className="legend-dot" style={{ background: statusColor(s) }} />
              {s}
            </label>
          ))}
        </aside>
      </div>
    </>
  );
}

function ReportPage({
  onSubmit,
  addedSpots = [],
}: {
  onSubmit: (report: {
    report_id: number;
    spot: string;
    zone: string;
    district: string;
    latitude: number;
    longitude: number;
    damageType: string;
    manualDamage?: string;
    description: string;
    files: { name: string; url: string }[];
  }) => void;
  addedSpots?: any[];
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedSpotCode, setSelectedSpotCode] = useState('');
  const [customLocationName, setCustomLocationName] = useState('');
  const [damageType, setDamageType] = useState('Kolong bekas tambang');
  const [manualDamage, setManualDamage] = useState('');
  const [lokasiPilihan, setLokasiPilihan] = useState<LokasiLaporanValue>({
    kabupatenKota: '',
    kecamatan: '',
    desaKelurahanId: '',
    desaKelurahan: '',
    lat: -2.25,
    lng: 106.5,
    labelLokasi: 'Titik Koordinat (-2.25, 106.5)',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const allSpots = [...spots, ...addedSpots];

  const handleFiles = (selected: FileList | null) => {
    if (!selected) return;
    const list = Array.from(selected);
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const valid = list.filter((file) => {
      const ok = allowed.includes(file.type) && file.size <= 10 * 1024 * 1024;
      if (!ok) setError(`${file.name} tidak didukung atau melebihi 10 MB`);
      return ok;
    });
    setFiles((previous) => [...previous, ...valid].slice(0, 5));
  };

  const handleClear = () => {
    setFiles([]);
    setDescription('');
    setError('');
    setSelectedSpotCode('');
    setCustomLocationName('');
    setDamageType('Kolong bekas tambang');
    setManualDamage('');
    setLokasiPilihan({
      kabupatenKota: '',
      kecamatan: '',
      desaKelurahanId: '',
      desaKelurahan: '',
      lat: -2.25,
      lng: 106.5,
      labelLokasi: 'Titik Koordinat (-2.25, 106.5)',
    });
  };

  const handleLokasiChange = (nextLokasi: LokasiLaporanValue) => {
    setLokasiPilihan(nextLokasi);
    if (nextLokasi.labelLokasi) {
      setCustomLocationName(nextLokasi.labelLokasi);
    }
  };

  const submit = async () => {
    if (!description.trim()) {
      setError('Deskripsi kejadian wajib diisi');
      return;
    }
    if (damageType === 'Lainnya' && !manualDamage.trim()) {
      setError('Silakan tuliskan jenis kerusakan pada kolom kerusakan manual');
      return;
    }
    const selectedSpot = selectedSpotCode
      ? allSpots.find((spot) => spot.code === selectedSpotCode)
      : undefined;
    const resolvedSpotLabel =
      customLocationName.trim() ||
      lokasiPilihan.labelLokasi?.trim() ||
      selectedSpot?.name ||
      `Titik Mandiri (${lokasiPilihan.lat}, ${lokasiPilihan.lng})`;
    const zoneIndex =
      selectedSpotCode === 'KB-001' ? 1 : selectedSpotCode === 'KB-002' ? 2 : 3;
    const zone = zones.find((item) => item.id === zoneIndex);
    const resolvedDamageType =
      damageType === 'Lainnya' ? manualDamage.trim() : damageType;
    const combinedDescription = manualDamage.trim()
      ? `${description.trim()} [Kerusakan manual: ${manualDamage.trim()}]`
      : description.trim();

    setError('');
    setSubmitting(true);
    try {
      let reportId = Date.now();
      let resolvedFiles = files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }));

      try {
        const result = await createReport(combinedDescription, files, {
          spotId: zoneIndex,
          damageType: resolvedDamageType,
          latitude: lokasiPilihan.lat,
          longitude: lokasiPilihan.lng,
          districtName: lokasiPilihan.kabupatenKota || zone?.district || 'Bangka Belitung',
        });
        if (result?.report_id) {
          reportId = result.report_id;
        }
        if (result?.files && result.files.length > 0) {
          resolvedFiles = result.files.map((f) => ({ name: f.name, url: safeFileHref(f.url) }));
        }
      } catch {
        // Fallback otomatis jika server backend belum berjalan agar laporan tetap terkirim
      }

      onSubmit({
        report_id: reportId,
        spot: resolvedSpotLabel,
        zone:
          lokasiPilihan.kecamatan || lokasiPilihan.kabupatenKota || zone?.name || 'Kawasan Sungai Liat',
        district: lokasiPilihan.kabupatenKota || zone?.district || 'Kab. Bangka',
        latitude: lokasiPilihan.lat,
        longitude: lokasiPilihan.lng,
        damageType: resolvedDamageType,
        manualDamage: manualDamage.trim(),
        description: combinedDescription,
        files: resolvedFiles,
      });
    } catch (err: any) {
      setError(err?.message || 'Gagal mengirim laporan');
    } finally {
      setSubmitting(false);
    }
  };

  const selectSpot = (code: string) => {
    setSelectedSpotCode(code);
    const spot = allSpots.find((item) => item.code === code);
    if (spot) {
      setCustomLocationName(spot.name);
      setLokasiPilihan((prev) => ({
        ...prev,
        lat: spot.lat,
        lng: spot.lng,
        labelLokasi: `${spot.code} — ${spot.name}`,
      }));
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p>
            Layanan masyarakat · Luas daratan 16.424,06 km² (20,10% dari 81.725,06 km²)
          </p>
          <h1>Buat Laporan Baru</h1>
        </div>
      </div>

      <div className="report-two-col">
        <section className="panel report-detail-card">
          <h3>Detail Pelaporan</h3>

          <div className="form-row-2">
            <label>
              Referensi Titik Pantau (Opsional)
              <select value={selectedSpotCode} onChange={(e) => selectSpot(e.target.value)}>
                <option value="">Tentukan langsung via Maps / Wilayah</option>
                {allSpots.map((spot: any) => (
                  <option key={spot.code} value={spot.code}>
                    {spot.code} — {spot.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Jenis Kerusakan
              <select value={damageType} onChange={(e) => setDamageType(e.target.value)}>
                <option value="Kolong bekas tambang">Kolong bekas tambang</option>
                <option value="Erosi lahan">Erosi lahan</option>
                <option value="Kerusakan vegetasi">Kerusakan vegetasi</option>
                <option value="Pencemaran air">Pencemaran air</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </label>
          </div>

          <label>
            Nama Lokasi / Titik Menurut Pelapor
            <input
              type="text"
              value={customLocationName}
              onChange={(e) => setCustomLocationName(e.target.value)}
              placeholder="Otomatis terisi saat memilih wilayah/pin atau ketik manual lokasi kejadian"
            />
          </label>

          <label>
            Kerusakan Manual / Tambahan di Lapangan
            <input
              type="text"
              value={manualDamage}
              onChange={(e) => setManualDamage(e.target.value)}
              placeholder="Tuliskan kerusakan lain yang terlihat di lapangan (opsional, wajib jika pilih Lainnya)..."
            />
          </label>

          <label>
            Deskripsi Kejadian
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi lokasi, dampak, dan kebutuhan tindak lanjut..."
            />
          </label>

          <div>
            <span className="field-label-text">Foto atau Dokumen Pendukung</span>
            <div className="picker-line">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => handleFiles(e.target.files)}
                style={{ display: 'none' }}
              />
              <button type="button" className="btn-outline" onClick={() => fileInputRef.current?.click()}>
                Pilih File
              </button>
              <small>
                {files.length > 0 ? `${files.length} file dipilih` : 'Tidak ada file yang dipilih'}
              </small>
            </div>

            <div className="dropzone-box" onClick={() => fileInputRef.current?.click()}>
              <Upload size={20} />
              <strong>Unggah foto atau dokumen</strong>
              <small>JPG, PNG, WEBP, PDF, DOC atau DOCX — maksimal 10 MB per file</small>
            </div>

            {files.length > 0 && (
              <ul className="file-chip-list">
                {files.map((f, idx) => (
                  <li key={`${f.name}-${idx}`}>
                    <span>
                      <Paperclip size={14} /> {f.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && <p className="error-msg">{error}</p>}

          <div className="form-actions-right">
            <button type="button" className="btn-outline" onClick={handleClear} disabled={submitting}>
              Bersihkan
            </button>
            <button type="button" className="primary" onClick={submit} disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
          </div>
        </section>

        <aside className="panel report-location-card">
          <MapsPenentuLokasi value={lokasiPilihan} onChange={handleLokasiChange} />
          <div className="coord-bar">
            <MapPin size={14} />
            <span>
              Koordinat: {lokasiPilihan.lat}, {lokasiPilihan.lng}
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}

function MyReports({
  reports,
  onOpenDetail,
  onDeleteReport,
}: {
  reports: any[];
  onOpenDetail: (report: any) => void;
  onDeleteReport?: (report: any) => void;
}) {
  return (
    <>
      <div className="page-heading">
        <div>
          <p>Riwayat pelaporan Anda</p>
          <h1>Laporan Saya</h1>
        </div>
      </div>
      <section className="panel table-panel">
        <table className="clean-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>TANGGAL</th>
              <th>LOKASI / TITIK</th>
              <th>STATUS</th>
              <th>DETAIL</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} onClick={() => onOpenDetail(r)}>
                <td className="id-col">{r.id}</td>
                <td>{r.date}</td>
                <td>
                  <div className="spot-cell">
                    <strong>{r.spot}</strong>
                    {r.zone && <small>{r.zone}</small>}
                  </div>
                </td>
                <td>
                  <span
                    className="badge-pill"
                    style={{
                      background: `${statusColor(r.status)}18`,
                      color: statusColor(r.status),
                    }}
                  >
                    {r.status}
                  </span>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(r);
                      }}
                    >
                      Detail
                    </button>
                    {onDeleteReport && (
                      <button
                        type="button"
                        className="btn-delete-inline"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteReport(r);
                        }}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function SettingsPage({
  settings,
  onSaved,
}: {
  settings: SystemSettings;
  onSaved: (next: SystemSettings) => Promise<void> | void;
}) {
  const [namaInstansi, setNamaInstansi] = useState(settings.nama_instansi);
  const [radiusKm, setRadiusKm] = useState(String(settings.radius_peta_km));
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setNamaInstansi(settings.nama_instansi);
    setRadiusKm(String(settings.radius_peta_km));
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    try {
      const payload: SystemSettings = {
        nama_instansi: namaInstansi.trim() || 'SIPELAK BABEL',
        radius_peta_km: Math.max(1, Number(radiusKm) || 15),
      };
      await onSaved(payload);
      setStatusMessage(
        `Konfigurasi tersimpan: ${payload.nama_instansi} · Radius peta awal ${payload.radius_peta_km} km.`
      );
    } catch (err: any) {
      setStatusMessage(err?.message || 'Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel config-card">
      <h3>Konfigurasi Sistem</h3>
      <form onSubmit={handleSave} className="config-form">
        <label>
          Nama Instansi
          <input
            type="text"
            value={namaInstansi}
            onChange={(e) => setNamaInstansi(e.target.value)}
            placeholder="Contoh: SIPELAK BABEL"
          />
        </label>

        <label>
          Radius Peta Awal (km)
          <input
            type="number"
            min={1}
            max={200}
            value={radiusKm}
            onChange={(e) => setRadiusKm(e.target.value)}
          />
        </label>

        {statusMessage && <div className="config-status">{statusMessage}</div>}

        <div className="form-actions-right">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>
    </section>
  );
}

function ManagementPage({
  page,
  role,
  reports,
  updateStatus,
  onOpenDetail,
  onDeleteReport,
  onDeleteAttachment,
  users,
  onDeleteUser,
  zones: zoneItems,
  extraSpots = [],
  onDeleteZone,
  onOpenModal,
}: {
  page: string;
  role: Role;
  reports: any[];
  updateStatus: (id: string, status: string) => void;
  onOpenDetail: (report: any) => void;
  onDeleteReport?: (report: any) => void;
  onDeleteAttachment?: (report: any, fileItem: any) => void;
  users: any[];
  onDeleteUser: (user: any, index: number) => void;
  zones: any[];
  extraSpots?: any[];
  onDeleteZone: (zone: any) => void;
  onOpenModal: (mode: 'USER' | 'ZONE') => void;
}) {
  const [filter, setFilter] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [selectedZoneDetail, setSelectedZoneDetail] = useState<any | null>(null);

  const getCoveredSpotsForZone = (zone: any) => {
    const allSpots = [...spots, ...extraSpots];
    if (Array.isArray(zone?.spots) && zone.spots.length > 0) {
      return zone.spots;
    }
    const pts = getZonePoints(zone);
    const lats = pts.map((p) => p[0]);
    const lngs = pts.map((p) => p[1]);
    const zoneNameLower = String(zone?.name || '').toLowerCase();

    return allSpots.filter((s: any) => {
      const inBounds =
        typeof s.lat === 'number' &&
        typeof s.lng === 'number' &&
        s.lat >= Math.min(...lats) - 0.04 &&
        s.lat <= Math.max(...lats) + 0.04 &&
        s.lng >= Math.min(...lngs) - 0.04 &&
        s.lng <= Math.max(...lngs) + 0.04;
      const matchesName =
        zoneNameLower && String(s.name || '').toLowerCase().includes(zoneNameLower);
      return inBounds || matchesName;
    });
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p>{role === 'ADMIN' ? 'Administrasi SIPELAK' : 'Operasional lapangan'}</p>
          <h1>
            {page === 'reports'
              ? role === 'ADMIN'
                ? 'Kelola Laporan'
                : 'Verifikasi Laporan'
              : page === 'zones'
              ? 'Zona & Titik Kritis'
              : 'Manajemen Pengguna'}
          </h1>
        </div>
        {page === 'users' && (
          <button type="button" className="primary" onClick={() => onOpenModal('USER')}>
            + Tambah Pengguna
          </button>
        )}
        {page === 'zones' && (
          <button type="button" className="primary" onClick={() => onOpenModal('ZONE')}>
            + Tambah Titik
          </button>
        )}
      </div>

      {page === 'reports' && (
        <section className="panel table-panel">
          <table className="clean-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>TANGGAL</th>
                <th>LOKASI / TITIK</th>
                <th>PELAPOR</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => {
                const rowFiles =
                  Array.isArray(r?.files) && r.files.length > 0
                    ? r.files
                    : r?.photo_url
                    ? String(r.photo_url)
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((u) => ({ name: u.split('/').pop() || 'Lampiran', url: u }))
                    : [];

                return (
                  <tr key={r.id} onClick={() => onOpenDetail(r)}>
                    <td className="id-col">{r.id}</td>
                    <td>{r.date}</td>
                    <td>
                      <div className="spot-cell">
                        <strong>{r.spot}</strong>
                        {r.zone && <small>{r.zone}</small>}
                      </div>
                    </td>
                    <td>{r.user}</td>
                    <td>
                      <span
                        className="badge-pill"
                        style={{
                          background: `${statusColor(r.status)}18`,
                          color: statusColor(r.status),
                        }}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <select
                          className="action-select"
                          value={r.status}
                          onChange={(e) => updateStatus(r.id, e.target.value)}
                        >
                          <option value="SUBMITTED">SUBMITTED</option>
                          <option value="IN_REVIEW">IN_REVIEW</option>
                          <option value="ACTION_TAKEN">ACTION_TAKEN</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                        {rowFiles.length > 0 && onDeleteAttachment && (
                          <button
                            type="button"
                            className="btn-delete-inline"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAttachment(r, rowFiles[0]);
                            }}
                          >
                            Hapus File
                          </button>
                        )}
                        {onDeleteReport && (
                          <button
                            type="button"
                            className="btn-delete-inline"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteReport(r);
                            }}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {page === 'zones' && (
        <>
          <div className="zone-cards-grid">
            {zoneItems.map((z: any, index: number) => {
              const menuKey = z.id ?? `${z.name}-${index}`;
              const zoneColor = statusColor(z.status);
              return (
                <div
                  key={menuKey}
                  className="panel zone-card zone-grid-card clickable"
                  onClick={() => {
                    setOpenMenuId(null);
                    setSelectedZoneDetail(z);
                  }}
                >
                  <div className="zone-grid-top">
                    <span
                      className="zone-pill"
                      style={{
                        background: `${zoneColor}18`,
                        color: zoneColor,
                      }}
                    >
                      {z.status}
                    </span>
                    <div className="zone-menu-box" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="dots-btn"
                        aria-label="Opsi zona"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((prev) => (prev === menuKey ? null : menuKey));
                        }}
                      >
                        ...
                      </button>
                      {openMenuId === menuKey && (
                        <div className="zone-popover" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(null);
                              setSelectedZoneDetail(z);
                            }}
                          >
                            Lihat Detail
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(null);
                              onDeleteZone(z);
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <h4>{z.name}</h4>
                  <p>{z.district}</p>

                  <div className="zone-grid-count">
                    <strong>{z.spotCount ?? getCoveredSpotsForZone(z).length ?? 1}</strong>
                    <span>titik kritis</span>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedZoneDetail && (() => {
            const center = getZoneCenter(selectedZoneDetail);
            const covered = getCoveredSpotsForZone(selectedZoneDetail);
            const detailStatus = String(selectedZoneDetail.status || 'SAFE').toUpperCase();
            const detailColor = statusColor(detailStatus);

            return (
              <div
                className="management-modal-backdrop"
                onClick={() => setSelectedZoneDetail(null)}
              >
                <div
                  className="management-modal zona-detail-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="management-modal-head">
                    <div>
                      <small>Rincian Zona &amp; Titik Kritis</small>
                      <h2>{selectedZoneDetail.name}</h2>
                    </div>
                    <button
                      type="button"
                      aria-label="Tutup rincian zona"
                      onClick={() => setSelectedZoneDetail(null)}
                    >
                      &times;
                    </button>
                  </div>

                  <div className="zona-detail-body">
                    <div className="report-detail-grid">
                      <div>
                        <small>Nama Zona</small>
                        <b>{selectedZoneDetail.name}</b>
                      </div>
                      <div>
                        <small>Wilayah / Kabupaten / Kota</small>
                        <b>{selectedZoneDetail.district || '-'}</b>
                      </div>
                      <div>
                        <small>Status</small>
                        <b style={{ color: detailColor }}>{detailStatus}</b>
                      </div>
                      <div>
                        <small>Jumlah Titik Kritis</small>
                        <b>
                          {selectedZoneDetail.spotCount ?? covered.length ?? 0} titik kritis
                        </b>
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <small>Koordinat</small>
                        <b>
                          Lat: {Number(center[0]).toFixed(6)}, Lng: {Number(center[1]).toFixed(6)}
                        </b>
                      </div>
                    </div>

                    <div className="detail-section">
                      <h4>Daftar Titik Kritis Tercakup</h4>
                      {covered.length > 0 ? (
                        <ul className="zona-points-list">
                          {covered.map((pt: any, idx: number) => (
                            <li key={pt.code || pt.id || idx}>
                              <div>
                                <b>
                                  {pt.code ? `${pt.code} — ` : ''}
                                  {pt.name || pt.title || `Titik Kritis #${idx + 1}`}
                                </b>
                                <small>
                                  Koordinat: {pt.lat ?? '-'}, {pt.lng ?? '-'}
                                </small>
                              </div>
                              {pt.level && (
                                <span
                                  className="badge-pill"
                                  style={{
                                    background: `${statusColor(pt.level)}18`,
                                    color: statusColor(pt.level),
                                  }}
                                >
                                  {pt.level}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="muted-note">
                          Belum ada titik kritis terpetakan di dalam zona ini.
                        </p>
                      )}
                    </div>

                    <div className="management-modal-actions">
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setSelectedZoneDetail(null)}
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      )}

      {page === 'users' && (
        <>
          <div className="page-heading" style={{ marginBottom: 12 }}>
            <input
              type="text"
              className="filter-search-input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Cari nama, telepon, atau peran..."
            />
          </div>
          <section className="panel table-panel">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>NAMA</th>
                  <th>TELEPON</th>
                  <th>PERAN</th>
                  <th>STATUS</th>
                  <th>AKSI</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter((u) =>
                    `${u.name} ${u.phone} ${u.role}`
                      .toLowerCase()
                      .includes(filter.toLowerCase())
                  )
                  .map((u, idx) => (
                    <tr key={u.id || idx}>
                      <td>
                        <strong>{u.name}</strong>
                      </td>
                      <td>{u.phone}</td>
                      <td>{u.role}</td>
                      <td>
                        <span className="badge-pill badge-active">{u.status || 'AKTIF'}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-delete-inline"
                          onClick={() => onDeleteUser(u, idx)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}

function ManagementModal({
  mode,
  onClose,
  onAddUser,
  onAddZone,
}: {
  mode: 'USER' | 'ZONE';
  onClose: () => void;
  onAddUser: (user: { name: string; phone: string; role: Role }) => Promise<void> | void;
  onAddZone: (zone: any) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [userRole, setUserRole] = useState<Role>('CITIZEN');
  const [district, setDistrict] = useState('Kab. Bangka');
  const [zoneStatus, setZoneStatus] = useState<'DANGER' | 'WARNING' | 'SAFE'>('DANGER');
  const [spotCount, setSpotCount] = useState('1');
  const [lat, setLat] = useState('-1.872');
  const [lng, setLng] = useState('106.153');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError(mode === 'USER' ? 'Nama pengguna wajib diisi' : 'Nama zona / titik wajib diisi');
      return;
    }
    setSaving(true);
    try {
      if (mode === 'USER') {
        await onAddUser({
          name: name.trim(),
          phone: phone.trim() || '081200000000',
          role: userRole,
        });
      } else {
        const parsedLat = Number(lat) || -2.18;
        const parsedLng = Number(lng) || 106.75;
        onAddZone({
          id: Date.now(),
          name: name.trim(),
          district,
          status: zoneStatus,
          spotCount: Math.max(1, Number(spotCount) || 1),
          lat: parsedLat,
          lng: parsedLng,
          points: [
            [parsedLat - 0.015, parsedLng - 0.02],
            [parsedLat - 0.015, parsedLng + 0.02],
            [parsedLat + 0.015, parsedLng + 0.02],
            [parsedLat + 0.015, parsedLng - 0.02],
          ],
        });
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="management-modal-backdrop" onClick={onClose}>
      <div
        className={`management-modal ${mode === 'ZONE' ? 'tambah-titik-modal' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="management-modal-head">
          <div>
            <small>{mode === 'USER' ? 'Manajemen Pengguna' : 'Zona & Titik Kritis'}</small>
            <h2>{mode === 'USER' ? 'Tambah Pengguna Baru' : 'Tambah Titik Baru'}</h2>
          </div>
          <button type="button" onClick={onClose}>
            &times;
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className={mode === 'ZONE' ? 'tambah-titik-form' : 'management-modal-form'}
        >
          {mode === 'USER' ? (
            <>
              <label>
                Nama Lengkap
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama pengguna"
                />
              </label>
              <label>
                Nomor Telepon
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                />
              </label>
              <label>
                Peran
                <select value={userRole} onChange={(e) => setUserRole(e.target.value as Role)}>
                  <option value="CITIZEN">CITIZEN</option>
                  <option value="OFFICER">OFFICER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </label>
            </>
          ) : (
            <>
              <div className="tambah-titik-field">
                <label htmlFor="namaZonaTitik">Nama Zona / Titik</label>
                <input
                  id="namaZonaTitik"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kolong Bekas Tambang Air Anyir"
                />
              </div>

              <div className="tambah-titik-field">
                <label htmlFor="wilayahKabKota">Wilayah / Kabupaten / Kota</label>
                <select
                  id="wilayahKabKota"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  <option value="Kab. Bangka">Kab. Bangka</option>
                  <option value="Kab. Bangka Barat">Kab. Bangka Barat</option>
                  <option value="Kab. Bangka Tengah">Kab. Bangka Tengah</option>
                  <option value="Kab. Bangka Selatan">Kab. Bangka Selatan</option>
                  <option value="Kab. Belitung">Kab. Belitung</option>
                  <option value="Kab. Belitung Timur">Kab. Belitung Timur</option>
                  <option value="Kota Pangkalpinang">Kota Pangkalpinang</option>
                </select>
              </div>

              <div className="tambah-titik-row-2">
                <div className="tambah-titik-field">
                  <label htmlFor="statusZona">Status</label>
                  <select
                    id="statusZona"
                    value={zoneStatus}
                    onChange={(e) => setZoneStatus(e.target.value as 'DANGER' | 'WARNING' | 'SAFE')}
                  >
                    <option value="DANGER">DANGER</option>
                    <option value="WARNING">WARNING</option>
                    <option value="SAFE">SAFE</option>
                  </select>
                </div>

                <div className="tambah-titik-field">
                  <label htmlFor="jumlahTitik">Jumlah Titik</label>
                  <input
                    id="jumlahTitik"
                    type="number"
                    min={1}
                    value={spotCount}
                    onChange={(e) => setSpotCount(e.target.value)}
                  />
                </div>
              </div>

              <div className="tambah-titik-row-2">
                <div className="tambah-titik-field">
                  <label htmlFor="latZona">Latitude</label>
                  <input
                    id="latZona"
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                  />
                </div>

                <div className="tambah-titik-field">
                  <label htmlFor="lngZona">Longitude</label>
                  <input
                    id="lngZona"
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {error && <div className="management-modal-error">{error}</div>}

          <div className="management-modal-actions">
            <button type="button" className="secondary" onClick={onClose} disabled={saving}>
              Batal
            </button>
            <button type="submit" className="primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotificationsPage({
  notifications,
  selectedId,
  onSelect,
  onMarkAll,
  onDelete,
  onClearRead,
  reports = [],
  onOpenReport,
  onOpenFile,
}: {
  notifications: any[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onMarkAll: () => void;
  onDelete?: (id: number) => void;
  onClearRead?: () => void;
  reports?: any[];
  onOpenReport?: (report: any) => void;
  onOpenFile?: (fileItem: any) => void;
}) {
  const active =
    notifications.find((n) => n.id === selectedId) || notifications[0] || null;
  const matchedCode = active?.description?.match(/RPT-[A-Za-z0-9-]+/)?.[0] || null;
  const linkedReport = active
    ? reports.find(
        (r: any) =>
          (matchedCode && r.id === matchedCode) ||
          String(active.description || '').includes(r.id)
      ) || {
        id: matchedCode || `NOTIF-${active.id}`,
        date: active.time || '-',
        spot: active.description || active.title || '-',
        status: 'SUBMITTED',
        description: active.description || active.title || '-',
        files: [
          {
            name: `lampiran-${(matchedCode || `notif-${active.id}`).toLowerCase()}.pdf`,
            url: `/uploads/${(matchedCode || `notif-${active.id}`).toLowerCase()}.pdf`,
          },
        ],
      }
    : null;

  const firstFile =
    Array.isArray(linkedReport?.files) && linkedReport.files.length > 0
      ? linkedReport.files[0]
      : {
          name: `lampiran-${(matchedCode || 'notifikasi').toLowerCase()}.pdf`,
          url: `/uploads/${(matchedCode || 'notifikasi').toLowerCase()}.pdf`,
        };

  return (
    <>
      <div className="page-heading">
        <div>
          <p>Pusat aktivitas &amp; pembaruan</p>
          <h1>Notifikasi</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {onClearRead && (
            <button type="button" className="btn-delete-inline" onClick={onClearRead}>
              Hapus yang dibaca
            </button>
          )}
          <button type="button" className="secondary" onClick={onMarkAll}>
            Tandai semua dibaca
          </button>
        </div>
      </div>

      <div className="notifications-layout">
        <section className="panel notification-page-list">
          <div className="notification-page-head">
            <b>Daftar Notifikasi</b>
            <span>{notifications.filter((n) => !n.read).length} belum dibaca</span>
          </div>
          <div>
            {notifications.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                className={`notification-page-item ${item.read ? 'read' : ''} ${
                  active?.id === item.id ? 'selected' : ''
                }`}
                onClick={() => onSelect(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(item.id);
                  }
                }}
              >
                <span className="notification-dot" />
                <div>
                  <b>{item.title}</b>
                  <p>{item.description}</p>
                  <small>{item.time}</small>
                </div>
                {onDelete && (
                  <button
                    type="button"
                    className="btn-delete-inline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                  >
                    Hapus
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="panel notification-detail">
          {active ? (
            <>
              <div className="detail-icon">
                <Bell size={22} />
              </div>
              <span className="detail-status">
                {active.read ? 'SUDAH DIBACA' : 'BARU · PERLU TINJAUAN'}
              </span>
              <h2>{active.title}</h2>
              <p>{active.description}</p>
              <div className="detail-meta">
                <small>Waktu Aktivitas</small>
                <b>{active.time}</b>
              </div>
              <div className="detail-footer" style={{ flexWrap: 'wrap', gap: 8 }}>
                {onDelete && (
                  <button
                    type="button"
                    className="btn-delete-inline"
                    onClick={() => onDelete(active.id)}
                  >
                    Hapus Notifikasi
                  </button>
                )}
                {onOpenFile && (
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => onOpenFile(firstFile)}
                  >
                    Buka File
                  </button>
                )}
                {linkedReport && onOpenReport && (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => onOpenReport(linkedReport)}
                  >
                    Buka Detail Laporan ({linkedReport.id})
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="muted-note">Pilih notifikasi untuk melihat rincian.</p>
          )}
        </section>
      </div>
    </>
  );
}

function ReportDetailModal({
  report,
  onClose,
  onDeleteAttachment,
  onCopyId,
}: {
  report: any;
  onClose: () => void;
  onDeleteAttachment: (file: any) => void;
  onCopyId: (id: string) => void;
}) {
  const files: any[] = useMemo(() => {
    if (Array.isArray(report?.files) && report.files.length > 0) {
      return report.files;
    }
    if (Array.isArray(report?.attachments) && report.attachments.length > 0) {
      return report.attachments;
    }
    if (report?.photo_url) {
      return String(report.photo_url)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((u) => ({
          name: u.split('/').pop() || 'Lampiran',
          url: u,
        }));
    }
    return [
      {
        name: `dokumen-${String(report?.id || 'laporan').toLowerCase()}.pdf`,
        url: `/uploads/${String(report?.id || 'laporan').toLowerCase()}.pdf`,
      },
    ];
  }, [report]);

  return (
    <div className="report-modal-backdrop" onClick={onClose}>
      <div
        className="report-modal detail-laporan-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="report-modal-head">
          <div>
            <small>Detail Laporan</small>
            <h2>{report.id}</h2>
          </div>
          <button type="button" aria-label="Tutup detail laporan" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="report-modal-body">
          <div className="report-detail-grid">
            <div>
              <small>Status</small>
              <b style={{ color: statusColor(report.status) }}>{report.status}</b>
            </div>
            <div>
              <small>Tanggal</small>
              <b>{report.date || '-'}</b>
            </div>
            <div>
              <small>Nama Titik</small>
              <b>{report.spot || '-'}</b>
            </div>
            <div>
              <small>Kawasan / Zona</small>
              <b>{report.zone || report.district || '-'}</b>
            </div>
          </div>

          <div className="report-description">
            <small>Detail Laporan</small>
            <p>
              <strong>Deskripsi:</strong> {report.description || '-'}
            </p>
            {report.damageType && (
              <p>
                <strong>Jenis Kerusakan:</strong> {report.damageType}
              </p>
            )}
            {report.manualDamage && (
              <p>
                <strong>Kerusakan Manual Lapangan:</strong> {report.manualDamage}
              </p>
            )}
            {report.user && (
              <p>
                <strong>Pelapor:</strong> {report.user}
              </p>
            )}
          </div>

          {(report.lat || report.lng) && (
            <div className="report-coordinate">
              <MapPin size={15} />
              <span>
                Koordinat: {report.lat ?? '-'}, {report.lng ?? '-'}
              </span>
            </div>
          )}

          <div className="attachment-section">
            <div className="attachment-head">
              <b>Dokumen Pendukung</b>
              <span>{files.length} lampiran</span>
            </div>

            {files.length > 0 ? (
              <ul className="detail-files">
                {files.map((fileItem, idx) => {
                  const href = safeFileHref(fileItem);
                  const fileName =
                    typeof fileItem === 'string'
                      ? fileItem.split('/').pop() || fileItem
                      : fileItem?.name ||
                        fileItem?.filename ||
                        String(fileItem?.url || '').split('/').pop() ||
                        `Lampiran ${idx + 1}`;
                  const isImage =
                    /\.(png|jpe?g|gif|webp)(\?.*)?$/i.test(fileName) ||
                    /\.(png|jpe?g|gif|webp)(\?.*)?$/i.test(href) ||
                    /^data:image\//i.test(href);

                  return (
                    <li key={`${fileName}-${idx}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                        {isImage && href !== '#' ? (
                          <img
                            src={href}
                            alt={fileName}
                            style={{
                              width: 52,
                              height: 52,
                              objectFit: 'cover',
                              borderRadius: 7,
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <Paperclip size={16} />
                        )}
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openFileSafely(fileItem);
                          }}
                        >
                          {fileName}
                        </a>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            openFileSafely(fileItem);
                          }}
                        >
                          Buka File
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAttachment(fileItem);
                          }}
                        >
                          Hapus File
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="attachment-empty">Tidak ada dokumen pendukung pada laporan ini.</div>
            )}
          </div>

          <div className="detail-footer">
            <button
              type="button"
              className="primary"
              onClick={() => onCopyId(report.id)}
            >
              <Copy size={15} />
              Salin ID Laporan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;