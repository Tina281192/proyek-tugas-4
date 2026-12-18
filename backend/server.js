
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = 3000;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

app.use(cors());
app.use(express.json());
app.get('/api/test-database', async (req, res) => {
  const { data, error } = await supabase
    .from('berita')
    .select('*');

  if (error) {
    return res.status(500).json({
      pesan: 'Koneksi database gagal',
      error: error.message
    });
  }

  res.json({
    pesan: 'Koneksi Supabase berhasil',
    data
  });
});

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

app.get('/api/pendaftaran', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('pendaftaran')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        message: error.message
      });
    }

    const hasil = {
      proposal: [],
      sidangAkhir: [],
      sidangTutup: []
    };

    data.forEach((item) => {
      const pendaftar = {
        ...item,
        programStudi: item.program_studi
      };

      if (item.jenis === 'proposal') {
        hasil.proposal.push(pendaftar);
      } else if (item.jenis === 'sidang-akhir' || item.jenis === 'sidangAkhir') {
        hasil.sidangAkhir.push(pendaftar);
      } else if (item.jenis === 'sidang-tutup' || item.jenis === 'sidangTutup') {
        hasil.sidangTutup.push(pendaftar);
      }
    });

    res.json(hasil);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// LIHAT BERDASARKAN JENIS

app.get('/api/pendaftaran/:jenis', async (req, res) => {
  try {
    const jenisMap = {
      proposal: 'proposal',
      sidangAkhir: 'sidang-akhir',
      sidangTutup: 'sidang-tutup',
      'sidang-akhir': 'sidang-akhir',
      'sidang-tutup': 'sidang-tutup'
    };

    const jenis = req.params.jenis;
    const jenisDatabase = jenisMap[jenis];

    if (!jenisDatabase) {
      return res.status(404).json({
        pesan: 'Jenis pendaftaran tidak ditemukan'
      });
    }

    const { data, error } = await supabase
      .from('pendaftaran')
      .select('*')
      .eq('jenis', jenisDatabase)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ pesan: error.message });
    }

    res.json(data.map(item => ({
      ...item,
      programStudi: item.program_studi
    })));

  } catch (error) {
    res.status(500).json({ pesan: error.message });
  }
});

// UBAH STATUS PENDAFTARAN

app.post('/api/pendaftaran/:jenis', async (req, res) => {
  try {
    const jenisMap = {
      proposal: 'proposal',
      sidangAkhir: 'sidang-akhir',
      sidangTutup: 'sidang-tutup',
      'sidang-akhir': 'sidang-akhir',
      'sidang-tutup': 'sidang-tutup'
    };

    const jenisDatabase = jenisMap[req.params.jenis];

    if (!jenisDatabase) {
      return res.status(404).json({
        pesan: 'Jenis pendaftaran tidak ditemukan'
      });
    }

    const { data, error } = await supabase
      .from('pendaftaran')
      .insert([{
        nama: req.body.nama,
        nim: req.body.nim,
        program_studi: req.body.program_studi || req.body.programStudi,
        judul: req.body.judul,
        jenis: jenisDatabase,
        status: 'Menunggu',
        email: req.body.email
      }])
      .select()
      .single();

    if (error) {
      return res.status(500).json({ pesan: error.message });
    }

    res.status(201).json({
      pesan: 'Pendaftaran berhasil ditambahkan',
      data
    });

  } catch (error) {
    res.status(500).json({ pesan: error.message });
  }
});


// ==================================
// UBAH STATUS PENDAFTARAN
// ==================================

app.put('/api/pendaftaran/:jenis/:id', async (req, res) => {
  try {
    const { jenis, id } = req.params;
    const { status } = req.body;

    const normalisasiJenis = (nilai) => {
      if (nilai === 'proposal') return 'proposal';
      if (nilai === 'sidangAkhir' || nilai === 'sidang-akhir') {
        return 'sidang-akhir';
      }
      if (nilai === 'sidangTutup' || nilai === 'sidang-tutup') {
        return 'sidang-tutup';
      }
      return null;
    };

    const jenisDiminta = normalisasiJenis(jenis);

    if (!jenisDiminta) {
      return res.status(400).json({
        pesan: 'Jenis pendaftaran tidak valid'
      });
    }

    if (!['Menunggu', 'Disetujui', 'Ditolak'].includes(status)) {
      return res.status(400).json({
        pesan: 'Status tidak valid'
      });
    }

    // Periksa apakah pendaftar ada
    const { data: pendaftar, error: cekError } = await supabase
      .from('pendaftaran')
      .select('id, jenis')
      .eq('id', id)
      .maybeSingle();

    if (cekError) {
      return res.status(500).json({
        pesan: cekError.message
      });
    }

    if (!pendaftar) {
      return res.status(404).json({
        pesan: 'ID pendaftar tidak ditemukan'
      });
    }

    if (normalisasiJenis(pendaftar.jenis) !== jenisDiminta) {
      return res.status(400).json({
        pesan: 'Jenis pendaftaran tidak sesuai'
      });
    }

    // Simpan perubahan status ke Supabase
    const { data, error } = await supabase
      .from('pendaftaran')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        pesan: error.message
      });
    }

    res.json({
      pesan: 'Status pendaftar berhasil diubah',
      data
    });

  } catch (error) {
    res.status(500).json({
      pesan: error.message
    });
  }
});


// HAPUS PENDAFTARAN

app.delete('/api/pendaftaran/:jenis/:id', async (req, res) => {
  try {
    const { jenis, id } = req.params;

    const jenisMap = {
      proposal: 'proposal',
      sidangAkhir: 'sidangAkhir',
      sidangTutup: 'sidangTutup',
      'sidang-akhir': 'sidangAkhir',
      'sidang-tutup': 'sidangTutup'
    };

    if (!jenisMap[jenis]) {
      return res.status(404).json({
        pesan: 'Jenis pendaftaran tidak ditemukan'
      });
    }

    const { data: pendaftar, error: cekError } = await supabase
      .from('pendaftaran')
      .select('id, jenis')
      .eq('id', id)
      .maybeSingle();

    if (cekError) {
      return res.status(500).json({ pesan: cekError.message });
    }

    if (!pendaftar || pendaftar.jenis !== jenis && 
        pendaftar.jenis !== jenisMap[jenis]) {
      return res.status(404).json({
        pesan: 'Pendaftar tidak ditemukan'
      });
    }

    const { error } = await supabase
      .from('pendaftaran')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ pesan: error.message });
    }

    res.json({ pesan: 'Pendaftar berhasil dihapus' });

  } catch (error) {
    res.status(500).json({ pesan: error.message });
  }
});

// ==================================

// ==================================
// BERITA: CRUD SUPABASE
// ==================================

// LIHAT BERITA
app.get('/api/berita', async (req, res) => {
  const { data, error } = await supabase
    .from('berita')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    return res.status(500).json({ pesan: error.message });
  }

  res.json(data);
});

// TAMBAH BERITA
app.post('/api/berita', async (req, res) => {
  const { data, error } = await supabase
    .from('berita')
    .insert([{
      judul: req.body.judul,
      tanggal: req.body.tanggal,
      isi: req.body.isi
    }])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ pesan: error.message });
  }

  res.status(201).json({
    pesan: 'Berita berhasil ditambahkan',
    data
  });
});

// UBAH BERITA
app.put('/api/berita/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('berita')
    .update({
      judul: req.body.judul,
      tanggal: req.body.tanggal,
      isi: req.body.isi
    })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ pesan: error.message });
  }

  res.json({
    pesan: 'Berita berhasil diperbarui',
    data
  });
});

// HAPUS BERITA
app.delete('/api/berita/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('berita')
    .delete()
    .eq('id', req.params.id)
    .select();

  if (error) {
    return res.status(500).json({ pesan: error.message });
  }

  if (!data.length) {
    return res.status(404).json({ pesan: 'Berita tidak ditemukan' });
  }

  res.json({ pesan: 'Berita berhasil dihapus' });
});


 // ==================================
 // KARIR: CRUD SUPABASE
 // ==================================

 // LIHAT KARIR
 app.get('/api/karir', async (req, res) => {
   const { data, error } = await supabase
     .from('karir')
     .select('*')
     .order('id', { ascending: false });

   if (error) {
     return res.status(500).json({ pesan: error.message });
   }

   res.json(data);
 });

 // TAMBAH KARIR
 app.post('/api/karir', async (req, res) => {
   const { data, error } = await supabase
     .from('karir')
     .insert([{
       posisi: req.body.posisi,
       perusahaan: req.body.perusahaan,
       deskripsi: req.body.deskripsi,
       tanggal: req.body.tanggal
     }])
     .select()
     .single();

   if (error) {
     return res.status(500).json({ pesan: error.message });
   }

   res.status(201).json({
     pesan: 'Lowongan berhasil ditambahkan',
     data
   });
 });

 // UBAH KARIR
 app.put('/api/karir/:id', async (req, res) => {
   const { data, error } = await supabase
     .from('karir')
     .update({
       posisi: req.body.posisi,
       perusahaan: req.body.perusahaan,
       deskripsi: req.body.deskripsi,
       tanggal: req.body.tanggal
     })
     .eq('id', req.params.id)
     .select()
     .single();

   if (error) {
     return res.status(500).json({ pesan: error.message });
   }

   res.json({
     pesan: 'Lowongan berhasil diperbarui',
     data
   });
 });

 // HAPUS KARIR
 app.delete('/api/karir/:id', async (req, res) => {
   const { data, error } = await supabase
     .from('karir')
     .delete()
     .eq('id', req.params.id)
     .select();

   if (error) {
     return res.status(500).json({ pesan: error.message });
   }

   if (!data.length) {
     return res.status(404).json({ pesan: 'Lowongan tidak ditemukan' });
   }

   res.json({ pesan: 'Lowongan berhasil dihapus' });
 });


 // ==================================
 // YUDISIUM: SUPABASE
 // ==================================

 // LIHAT INFORMASI YUDISIUM
 app.get('/api/yudisium', async (req, res) => {
   const { data, error } = await supabase
     .from('yudisium')
     .select('*')
     .order('id', { ascending: true })
     .limit(1);

   if (error) {
     return res.status(500).json({ pesan: error.message });
   }

   res.json(data[0] || {
     tanggal: '',
     tempat: '',
     syarat: ''
   });
 });

 // UBAH INFORMASI YUDISIUM
 app.put('/api/yudisium', async (req, res) => {
   const { data: existing, error: readError } = await supabase
     .from('yudisium')
     .select('id')
     .order('id', { ascending: true })
     .limit(1);

   if (readError) {
     return res.status(500).json({ pesan: readError.message });
   }

   let result;

   if (existing.length > 0) {
     result = await supabase
       .from('yudisium')
       .update({
         tanggal: req.body.tanggal,
         tempat: req.body.tempat,
         syarat: req.body.syarat,
         updated_at: new Date().toISOString()
       })
       .eq('id', existing[0].id)
       .select()
       .single();
   } else {
     result = await supabase
       .from('yudisium')
       .insert([{
         tanggal: req.body.tanggal,
         tempat: req.body.tempat,
         syarat: req.body.syarat
       }])
       .select()
       .single();
   }

   if (result.error) {
     return res.status(500).json({ pesan: result.error.message });
   }

   res.json({
     pesan: 'Informasi yudisium berhasil diperbarui',
     data: result.data
   });
 });

// MENJALANKAN SERVER
// ==================================

app.listen(PORT, () => {
  console.log(`Backend Tugas 4 berjalan di http://localhost:${PORT}`);
});
