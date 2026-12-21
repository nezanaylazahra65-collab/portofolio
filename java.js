// Isi dengan data proyek Supabase Anda.
// Gunakan HANYA Publishable key, jangan secret / service_role key.
const SUPABASE_URL = "";
const SUPABASE_KEY = "";

// Data contoh: tampil selama URL dan key belum diisi.
const contoh = {
  profile: { nama: "Nama Lengkap", profesi: "Mahasiswa / Web Developer",
    ringkasan: "Tuliskan ringkasan singkat tentang diri Anda, bidang yang diminati, dan tujuan karier." },
  experiences: [{ periode: "2024 - sekarang", judul: "Program Studi", tempat: "Nama Universitas", deskripsi: "Mata kuliah atau kegiatan yang relevan." }],
  skills: [{ kategori: "Pemrograman", daftar: "HTML, CSS, JavaScript" }, { kategori: "Alat", daftar: "Git, GitHub, Supabase, Vercel" }],
  projects: [{ tahun: "2026", judul: "Website Portofolio", deskripsi: "Website pribadi dengan data dari Supabase, di-deploy di Vercel.", tautan: "" }],
};

const db = SUPABASE_URL && SUPABASE_KEY && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

// textContent dipakai agar isi database tidak pernah dijalankan sebagai HTML.
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function row(meta, title, ...lines) {
  const li = el("li"), body = el("div");
  body.append(el("h3", title), ...lines.filter(Boolean).map((t) => (typeof t === "string" ? el("p", t) : t)));
  li.append(el("span", meta, "meta"), body);
  return li;
}

function link(url) {
  if (!/^https?:\/\//i.test(url || "")) return null;
  const p = el("p"), a = el("a", "Lihat proyek");
  a.href = url; a.target = "_blank"; a.rel = "noopener";
  p.append(a);
  return p;
}

function render(data) {
  const p = data.profile || {};
  document.querySelectorAll("[data-field]").forEach((n) => (n.textContent = p[n.dataset.field] || ""));
  if (p.nama) document.title = `${p.nama} | Portofolio`;
  const fill = (id, items) => document.getElementById(id).replaceChildren(...items);
  fill("experiences", data.experiences.map((x) => row(x.periode, x.judul, x.tempat, x.deskripsi)));
  fill("skills", data.skills.map((x) => {
    const li = el("li");
    li.append(el("h3", x.kategori), el("span", x.daftar));
    return li;
  }));
  fill("projects", data.projects.map((x) => row(x.tahun, x.judul, x.deskripsi, link(x.tautan))));
}

function notice(text) {
  const s = document.getElementById("status");
  s.textContent = text;
  s.hidden = false;
}

async function load() {
  if (!db) {
    render(contoh);
    notice("Ini data contoh. Isi URL dan key Supabase di java.js.");
    return;
  }
  const results = await Promise.all([
    db.from("profile").select("*").limit(1).maybeSingle(),
    db.from("experiences").select("*").order("urutan"),
    db.from("skills").select("*").order("urutan"),
    db.from("projects").select("*").order("urutan"),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) {
    console.error(failed.error);
    notice("Data belum bisa dimuat. Muat ulang halaman beberapa saat lagi.");
    return;
  }
  const [profile, experiences, skills, projects] = results.map((r) => r.data);
  render({ profile, experiences, skills, projects });
}

document.getElementById("contact").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector("button");
  const out = document.getElementById("form-status");
  if (!db) {
    out.textContent = "Formulir belum aktif: isi URL dan key Supabase terlebih dahulu.";
    return;
  }
  button.disabled = true;
  out.textContent = "Mengirim...";
  const { error } = await db.from("messages").insert(Object.fromEntries(new FormData(form)));
  button.disabled = false;
  if (error) {
    console.error(error);
    out.textContent = "Pesan belum terkirim. Periksa isian lalu coba lagi.";
    return;
  }
  form.reset();
  out.textContent = "Pesan terkirim. Terima kasih.";
});

load();