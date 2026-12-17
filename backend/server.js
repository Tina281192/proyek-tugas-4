
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ==================================
// DATA PENDAFTARAN
// ==================================

let pendaftaran = {
  proposal: [],
  sidangAkhir: [],
  sidangTutup: []
};

// ==================================
// DATA BERITA
// ==================================

let berita = [
  {
    id: 1,
    judul: 'Penerimaan Mahasiswa Baru',
    tanggal: '2026-12-16',
    isi: 'Informasi penerimaan mahasiswa baru Politeknik Saint Paul Sorong.'
  }
];

// ==================================
// DATA KARIR
// ==================================

let karir = [
  {
    id: 1,
    posisi: 'Staff Administrasi',
    perusahaan: 'Politeknik Saint Paul Sorong',
    deskripsi: 'Lowongan kerja staff administrasi.'
  }
];

// ==================================
// DATA YUDISIUM
// ==================================

let yudisium = {
  tanggal: '',
  tempat: '',
  syarat: ''
};

let nextId = 2;

// ==================================
// HALAMAN UTAMA
// ==================================

app.get('/', (req, res) => {
  res.send('Backend Tugas 4 Politeknik Saint Paul Sorong Berjalan');
});

// ==================================
// PENDAFTARAN: LIHAT DATA
// ==================================

app.get('/api/pendaftaran', (req, res) => {
  res.json(pendaftaran);
});

// LIHAT BERDASARKAN JENIS
app.get('/api/pendaftaran/:jenis', (req, res) => {
  const { jenis } = req.params;

  if (!pendaftaran[jenis]) {
    return res.status(404).json({ pesan: 'Jenis pendaftaran tidak ditemukan' });
  }

  res.json(pendaftaran[jenis]);
});

// TAMBAH PENDAFTARAN
app.post('/api/pendaftaran/:jenis', (req, res) => {
  const { jenis } = req.params;

  if (!pendaftaran[jenis]) {
    return res.status(404).json({ pesan: 'Jenis pendaftaran tidak ditemukan' });
  }

  const data = {
    id: Date.now(),
    ...req.body,
    status: 'Menunggu'
  };

  pendaftaran[jenis].push(data);

  res.status(201).json({
    pesan: 'Pendaftaran berhasil ditambahkan',
    data
  });
});

// UBAH STATUS PENDAFTARAN
app.put('/api/pendaftaran/:jenis/:id', (req, res) => {
  const { jenis, id } = req.params;

  if (!pendaftaran[jenis]) {
    return res.status(404).json({ pesan: 'Jenis pendaftaran tidak ditemukan' });
  }

  const data = pendaftaran[jenis].find(item => item.id === Number(id));

  if (!data) {
    return res.status(404).json({ pesan: 'Pendaftar tidak ditemukan' });
  }

  data.status = req.body.status;

  res.json({
    pesan: 'Status berhasil diubah',
    data
  });
});

// HAPUS PENDAFTARAN
app.delete('/api/pendaftaran/:jenis/:id', (req, res) => {
  const { jenis, id } = req.params;

  if (!pendaftaran[jenis]) {
    return res.status(404).json({ pesan: 'Jenis pendaftaran tidak ditemukan' });
  }

  const index = pendaftaran[jenis].findIndex(
    item => item.id === Number(id)
  );

  if (index === -1) {
    return res.status(404).json({ pesan: 'Pendaftar tidak ditemukan' });
  }

  pendaftaran[jenis].splice(index, 1);

  res.json({ pesan: 'Pendaftar berhasil dihapus' });
});

// ==================================
// BERITA: CRUD
// ==================================

app.get('/api/berita', (req, res) => {
  res.json(berita);
});

app.post('/api/berita', (req, res) => {
  const data = {
    id: nextId++,
    ...req.body
  };

  berita.push(data);

  res.status(201).json({
    pesan: 'Berita berhasil ditambahkan',
    data
  });
});

app.put('/api/berita/:id', (req, res) => {
  const index = berita.findIndex(
    item => item.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({ pesan: 'Berita tidak ditemukan' });
  }

  berita[index] = {
    ...berita[index],
    ...req.body,
    id: berita[index].id
  };

  res.json({
    pesan: 'Berita berhasil diperbarui',
    data: berita[index]
  });
});

app.delete('/api/berita/:id', (req, res) => {
  berita = berita.filter(item => item.id !== Number(req.params.id));

  res.json({ pesan: 'Berita berhasil dihapus' });
});

// ==================================
// KARIR: CRUD
// ==================================

app.get('/api/karir', (req, res) => {
  res.json(karir);
});

app.post('/api/karir', (req, res) => {
  const data = {
    id: nextId++,
    ...req.body
  };

  karir.push(data);

  res.status(201).json({
    pesan: 'Lowongan berhasil ditambahkan',
    data
  });
});

app.put('/api/karir/:id', (req, res) => {
  const index = karir.findIndex(
    item => item.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({ pesan: 'Lowongan tidak ditemukan' });
  }

  karir[index] = {
    ...karir[index],
    ...req.body,
    id: karir[index].id
  };

  res.json({
    pesan: 'Lowongan berhasil diperbarui',
    data: karir[index]
  });
});

app.delete('/api/karir/:id', (req, res) => {
  karir = karir.filter(item => item.id !== Number(req.params.id));

  res.json({ pesan: 'Lowongan berhasil dihapus' });
});

// ==================================
// YUDISIUM
// ==================================

app.get('/api/yudisium', (req, res) => {
  res.json(yudisium);
});

app.put('/api/yudisium', (req, res) => {
  yudisium = {
    ...yudisium,
    ...req.body
  };

  res.json({
    pesan: 'Informasi yudisium berhasil diperbarui',
    data: yudisium
  });
});

// ==================================
// MENJALANKAN SERVER
// ==================================

app.listen(PORT, () => {
  console.log(`Backend Tugas 4 berjalan di http://localhost:${PORT}`);
});
