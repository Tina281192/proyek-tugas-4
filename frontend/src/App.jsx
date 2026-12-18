
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000";

function App() {
  const [login, setLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorLogin, setErrorLogin] = useState("");

  const [menu, setMenu] = useState("pendaftaran");
  const [pendaftaran, setPendaftaran] = useState({
    proposal: [],
    sidangAkhir: [],
    sidangTutup: [],
  });
  const [berita, setBerita] = useState([]);
  const [karir, setKarir] = useState([]);
  const [yudisium, setYudisium] = useState({
    tanggal: "",
    tempat: "",
    syarat: "",
  });
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  const [formBerita, setFormBerita] = useState({
    judul: "",
    tanggal: "",
    isi: "",
  });
  const [editBerita, setEditBerita] = useState(null);

  const [formKarir, setFormKarir] = useState({
    posisi: "",
    perusahaan: "",
    deskripsi: "",
  });
  const [editKarir, setEditKarir] = useState(null);

  async function ambilData() {
    try {
      setLoading(true);
      const [p, b, k, y] = await Promise.all([
        fetch(`${API}/api/pendaftaran`),
        fetch(`${API}/api/berita`),
        fetch(`${API}/api/karir`),
        fetch(`${API}/api/yudisium`),
      ]);

      if (!p.ok || !b.ok || !k.ok || !y.ok) {
        throw new Error("Gagal mengambil data dari server");
      }

      setPendaftaran(await p.json());
      setBerita(await b.json());
      setKarir(await k.json());
      setYudisium(await y.json());
    } catch (error) {
      setPesan(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (login) ambilData();
  }, [login]);

  function masuk(e) {
    e.preventDefault();

    if (username === "admin" && password === "admin123") {
      setLogin(true);
      setErrorLogin("");
      setPassword("");
    } else {
      setErrorLogin("Username atau password salah!");
    }
  }

  function keluar() {
    setLogin(false);
    setUsername("");
    setPassword("");
    setMenu("pendaftaran");
    setPesan("");
  }

 
async function ubahStatus(jenis, id, status) {
  try {
    const response = await fetch(
      `${API}/api/pendaftaran/${jenis}/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    const hasil = await response.json();

    if (!response.ok) {
      throw new Error(hasil.pesan || hasil.message || "Status gagal diubah");
    }

    setPesan("Status pendaftar berhasil diubah");
    await ambilData();

  } catch (error) {
    setPesan(error.message);
  }
}
 

  async function hapusPendaftar(jenis, id) {
    if (!confirm("Yakin ingin menghapus pendaftar ini?")) return;

    try {
      const response = await fetch(
        `${API}/api/pendaftaran/${jenis}/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) throw new Error("Pendaftar gagal dihapus");
      setPesan("Pendaftar berhasil dihapus");
      ambilData();
    } catch (error) {
      setPesan(error.message);
    }
  }

  async function simpanBerita(e) {
    e.preventDefault();

    try {
      const response = await fetch(
        editBerita
          ? `${API}/api/berita/${editBerita}`
          : `${API}/api/berita`,
        {
          method: editBerita ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formBerita),
        }
      );

      if (!response.ok) throw new Error("Berita gagal disimpan");

      setFormBerita({ judul: "", tanggal: "", isi: "" });
      setEditBerita(null);
      setPesan("Berita berhasil disimpan");
      ambilData();
    } catch (error) {
      setPesan(error.message);
    }
  }

  async function hapusBerita(id) {
    if (!confirm("Yakin ingin menghapus berita?")) return;

    try {
      const response = await fetch(`${API}/api/berita/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Berita gagal dihapus");
      setPesan("Berita berhasil dihapus");
      ambilData();
    } catch (error) {
      setPesan(error.message);
    }
  }

  async function simpanKarir(e) {
    e.preventDefault();

    try {
      const response = await fetch(
        editKarir
          ? `${API}/api/karir/${editKarir}`
          : `${API}/api/karir`,
        {
          method: editKarir ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formKarir),
        }
      );

      if (!response.ok) throw new Error("Lowongan gagal disimpan");

      setFormKarir({ posisi: "", perusahaan: "", deskripsi: "" });
      setEditKarir(null);
      setPesan("Lowongan berhasil disimpan");
      ambilData();
    } catch (error) {
      setPesan(error.message);
    }
  }

  async function hapusKarir(id) {
    if (!confirm("Yakin ingin menghapus lowongan?")) return;

    try {
      const response = await fetch(`${API}/api/karir/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Lowongan gagal dihapus");
      setPesan("Lowongan berhasil dihapus");
      ambilData();
    } catch (error) {
      setPesan(error.message);
    }
  }

  async function simpanYudisium(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/api/yudisium`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(yudisium),
      });

      if (!response.ok) throw new Error("Yudisium gagal diperbarui");
      setPesan("Informasi yudisium berhasil diperbarui");
    } catch (error) {
      setPesan(error.message);
    }
  }

  const jenisPendaftaran = [
    { key: "proposal", label: "Proposal" },
    { key: "sidangAkhir", label: "Sidang Akhir" },
    { key: "sidangTutup", label: "Sidang Tutup" },
  ];

  if (!login) {
    return (
      <div className="login-page">
        <form className="login-box" onSubmit={masuk}>
          <h1>ADMIN LOGIN</h1>
          <p>Politeknik Saint Paul Sorong</p>

          {errorLogin && (
            <div className="login-error">{errorLogin}</div>
          )}

          <label>Username</label>
          <input
            type="text"
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Masuk</button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin">
      <aside className="sidebar">
        <h2>ADMIN</h2>
        <p>Politeknik Saint Paul Sorong</p>

        <button onClick={() => setMenu("pendaftaran")}>
          Data Pendaftaran
        </button>
        <button onClick={() => setMenu("berita")}>
          Kelola Berita
        </button>
        <button onClick={() => setMenu("karir")}>
          Kelola Karir
        </button>
        <button onClick={() => setMenu("yudisium")}>
          Informasi Yudisium
        </button>
        <button className="logout" onClick={keluar}>
          Keluar
        </button>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <h1>Dashboard Admin</h1>
          <span>Politeknik Saint Paul Sorong</span>
        </header>

        {pesan && (
          <div className="pesan">
            {pesan}
            <button onClick={() => setPesan("")}>Tutup</button>
          </div>
        )}

        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <>
            {menu === "pendaftaran" && (
              <section>
                <h2>Data Pendaftaran Mahasiswa</h2>

                {jenisPendaftaran.map((jenis) => (
                  <div className="panel" key={jenis.key}>
                    <h3>Pendaftaran {jenis.label}</h3>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Nama</th>
                            <th>NIM</th>
                            <th>Program Studi</th>
                            <th>Judul</th>
                            <th>Status</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendaftaran[jenis.key].length === 0 ? (
                            <tr>
                              <td colSpan="6">Belum ada pendaftar</td>
                            </tr>
                          ) : (
                            pendaftaran[jenis.key].map((item) => (
                              <tr key={item.id}>
                                <td>{item.nama || "-"}</td>
                                <td>{item.nim || "-"}</td>
                                <td>{item.programStudi || "-"}</td>
                                <td>{item.judul || "-"}</td>
                                <td>
                                  <select
                                    value={item.status || "Menunggu"}
                                    onChange={(e) =>
                                      ubahStatus(
                                        jenis.key,
                                        item.id,
                                        e.target.value
                                      )
                                    }
                                  >
                                    <option>Menunggu</option>
                                    <option>Disetujui</option>
                                    <option>Ditolak</option>
                                  </select>
                                </td>
                                <td>
                                  <button
                                    className="hapus"
                                    onClick={() =>
                                      hapusPendaftar(jenis.key, item.id)
                                    }
                                  >
                                    Hapus
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {menu === "berita" && (
              <section>
                <h2>Kelola Berita</h2>
                <form className="form-admin" onSubmit={simpanBerita}>
                  <h3>{editBerita ? "Edit Berita" : "Tambah Berita"}</h3>
                  <input
                    placeholder="Judul berita"
                    value={formBerita.judul}
                    onChange={(e) =>
                      setFormBerita({ ...formBerita, judul: e.target.value })
                    }
                    required
                  />
                  <input
                    type="date"
                    value={formBerita.tanggal}
                    onChange={(e) =>
                      setFormBerita({ ...formBerita, tanggal: e.target.value })
                    }
                    required
                  />
                  <textarea
                    placeholder="Isi berita"
                    value={formBerita.isi}
                    onChange={(e) =>
                      setFormBerita({ ...formBerita, isi: e.target.value })
                    }
                    required
                  />
                  <button type="submit">Simpan Berita</button>
                  <button
                    type="button"
                    className="batal"
                    onClick={() => {
                      setEditBerita(null);
                      setFormBerita({ judul: "", tanggal: "", isi: "" });
                    }}
                  >
                    Batal
                  </button>
                </form>

                <div className="panel">
                  <h3>Daftar Berita</h3>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Judul</th>
                          <th>Tanggal</th>
                          <th>Isi</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {berita.map((item) => (
                          <tr key={item.id}>
                            <td>{item.judul}</td>
                            <td>{item.tanggal}</td>
                            <td>{item.isi}</td>
                            <td>
                              <button
                                onClick={() => {
                                  setEditBerita(item.id);
                                  setFormBerita({
                                    judul: item.judul || "",
                                    tanggal: item.tanggal || "",
                                    isi: item.isi || "",
                                  });
                                }}
                              >
                                Edit
                              </button>
                              <button
                                className="hapus"
                                onClick={() => hapusBerita(item.id)}
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                        {berita.length === 0 && (
                          <tr>
                            <td colSpan="4">Belum ada berita</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {menu === "karir" && (
              <section>
                <h2>Kelola Karir</h2>
                <form className="form-admin" onSubmit={simpanKarir}>
                  <h3>{editKarir ? "Edit Lowongan" : "Tambah Lowongan"}</h3>
                  <input
                    placeholder="Nama posisi"
                    value={formKarir.posisi}
                    onChange={(e) =>
                      setFormKarir({ ...formKarir, posisi: e.target.value })
                    }
                    required
                  />
                  <input
                    placeholder="Nama perusahaan"
                    value={formKarir.perusahaan}
                    onChange={(e) =>
                      setFormKarir({
                        ...formKarir,
                        perusahaan: e.target.value,
                      })
                    }
                    required
                  />
                  <textarea
                    placeholder="Deskripsi lowongan"
                    value={formKarir.deskripsi}
                    onChange={(e) =>
                      setFormKarir({
                        ...formKarir,
                        deskripsi: e.target.value,
                      })
                    }
                    required
                  />
                  <button type="submit">Simpan Lowongan</button>
                  <button
                    type="button"
                    className="batal"
                    onClick={() => {
                      setEditKarir(null);
                      setFormKarir({
                        posisi: "",
                        perusahaan: "",
                        deskripsi: "",
                      });
                    }}
                  >
                    Batal
                  </button>
                </form>

                <div className="panel">
                  <h3>Daftar Lowongan</h3>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Posisi</th>
                          <th>Perusahaan</th>
                          <th>Deskripsi</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {karir.map((item) => (
                          <tr key={item.id}>
                            <td>{item.posisi}</td>
                            <td>{item.perusahaan}</td>
                            <td>{item.deskripsi}</td>
                            <td>
                              <button
                                onClick={() => {
                                  setEditKarir(item.id);
                                  setFormKarir({
                                    posisi: item.posisi || "",
                                    perusahaan: item.perusahaan || "",
                                    deskripsi: item.deskripsi || "",
                                  });
                                }}
                              >
                                Edit
                              </button>
                              <button
                                className="hapus"
                                onClick={() => hapusKarir(item.id)}
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                        {karir.length === 0 && (
                          <tr>
                            <td colSpan="4">Belum ada lowongan</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {menu === "yudisium" && (
              <section>
                <h2>Informasi Yudisium</h2>
                <form className="form-admin" onSubmit={simpanYudisium}>
                  <label>Tanggal Yudisium</label>
                  <input
                    type="date"
                    value={yudisium.tanggal}
                    onChange={(e) =>
                      setYudisium({ ...yudisium, tanggal: e.target.value })
                    }
                  />
                  <label>Tempat Yudisium</label>
                  <input
                    placeholder="Masukkan tempat"
                    value={yudisium.tempat}
                    onChange={(e) =>
                      setYudisium({ ...yudisium, tempat: e.target.value })
                    }
                  />
                  <label>Persyaratan Yudisium</label>
                  <textarea
                    placeholder="Masukkan persyaratan"
                    value={yudisium.syarat}
                    onChange={(e) =>
                      setYudisium({ ...yudisium, syarat: e.target.value })
                    }
                  />
                  <button type="submit">Simpan Informasi Yudisium</button>
                </form>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
