const SUPABASE_URL = "https://flxpegpveklezqhglwwx.supabase.co";
const SUPABASE_KEY = "sb_publishable_9dymCfBV0-Sz-0xGoWvyAQ_rJ83-tuK";
// Teks bawaan: tampil jika Supabase belum diatur atau tabelnya kosong.
const contoh = {
  profile: { nama: "Nama Lengkap", profesi: "Mahasiswa / Web Developer",
    ringkasan: "Tuliskan ringkasan singkat tentang diri Anda, bidang yang diminati, dan tujuan karier." },
  experiences: [
    { periode: "Saat ini", judul: "🎓 Mahasiswa Sistem Informasi", tempat: "Program Studi Sistem Informasi", deskripsi: "Mempelajari bagaimana teknologi membantu mengelola data dan proses dalam organisasi." },
    { periode: "Saat ini", judul: "🌱 Belajar Web Developer", tempat: "Belajar mandiri lewat praktik", deskripsi: "Membangun website dengan HTML, CSS, dan JavaScript, lalu mengonlinekannya." },
  ],
  skills: [
    { kategori: "Pemrograman web", daftar: "HTML, CSS, JavaScript" },
    { kategori: "Basis data", daftar: "Supabase, dasar pengelolaan data" },
    { kategori: "Sistem informasi", daftar: "Analisis kebutuhan dan alur sistem" },
    { kategori: "Alat", daftar: "VS Code, Git, GitHub, Vercel" },
  ],
  projects: [
    { tahun: "2026", judul: "🌐 Website Portofolio", deskripsi: "Website pribadi dengan data dari Supabase, di-deploy di Vercel.", tautan: "" },
    { tahun: "Berikutnya", judul: "🚀 Proyek selanjutnya", deskripsi: "Sedang belajar dan menyiapkan karya baru. Nantikan, ya!", tautan: "" },
  ],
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
  fill("skills", data.skills.map((x, i) => {
    const li = el("li");
    const icon = el("span", ["💻", "🗄️", "🧩", "🛠️"][i % 4], "badge");
    icon.setAttribute("aria-hidden", "true");
    li.append(icon, el("h3", x.kategori), el("p", x.daftar));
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
  // Tabel yang masih kosong di Supabase diisi dengan teks bawaan di atas.
  const isi = (rows, bawaan) => (rows.length ? rows : bawaan);
  render({
    profile,
    experiences: isi(experiences, contoh.experiences),
    skills: isi(skills, contoh.skills),
    projects: isi(projects, contoh.projects),
  });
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

// Mode terang/gelap dan menu ponsel.
const root = document.documentElement;
const dark = () => (root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch {}
document.getElementById("theme").addEventListener("click", () => {
  root.dataset.theme = dark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});
const burger = document.getElementById("burger"), menu = document.getElementById("menu");
const toggle = (open) => { menu.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };
burger.addEventListener("click", () => toggle(!menu.classList.contains("open")));
menu.addEventListener("click", () => toggle(false));
document.getElementById("year").textContent = new Date().getFullYear();

load();