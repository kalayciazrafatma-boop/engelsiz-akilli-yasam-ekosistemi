
import "./style.css";

type Role = "resident" | "family";
type Page = "home" | "events" | "assistant" | "devices" | "settings";

let currentRole: Role = "resident";
let currentPage: Page = "home";

const events = [
  {
    icon: "↗",
    title: "Hareket algılandı",
    detail: "Oturma odası · Normal hareket",
    time: "10:42",
    status: "Normal",
    type: "normal"
  },
  {
    icon: "⌂",
    title: "Kapı sensörü",
    detail: "Giriş kapısı · Kontrol kaydı",
    time: "09:18",
    status: "Bilgi",
    type: "info"
  },
  {
    icon: "◷",
    title: "Günlük hatırlatma",
    detail: "Hatırlatma görüntülendi",
    time: "08:30",
    status: "Tamamlandı",
    type: "normal"
  }
];

const reminders = [
  { time: "09:00", title: "Güne başlama", detail: "Günlük rutin", done: true },
  { time: "12:30", title: "Öğle hatırlatması", detail: "Günlük hatırlatma", done: false },
  { time: "18:00", title: "Akşam rutini", detail: "Günlük rutin", done: false }
];

const navItems: { id: Page; icon: string; label: string }[] = [
  { id: "home", icon: "⌂", label: "Genel Bakış" },
  { id: "events", icon: "◷", label: "Olay Geçmişi" },
  { id: "assistant", icon: "✳", label: "Günlük Asistan" },
  { id: "devices", icon: "⌁", label: "Cihazlarım" },
  { id: "settings", icon: "⚙", label: "Ayarlar" }
];

function pageTitle(): string {
  const titles: Record<Page, string> = {
    home: "Genel Bakış",
    events: "Olay Geçmişi",
    assistant: "Günlük Asistan",
    devices: "Cihazlarım",
    settings: "Ayarlar"
  };
  return titles[currentPage];
}

function eventList() {
  return events.map(event => `
    <article class="event-row">
      <div class="event-icon ${event.type}">${event.icon}</div>
      <div class="event-info">
        <strong>${event.title}</strong>
        <span>${event.detail}</span>
      </div>
      <time>${event.time}</time>
      <span class="status-pill ${event.type}">${event.status}</span>
    </article>
  `).join("");
}

function reminderList() {
  return reminders.map((item, index) => `
    <article class="reminder-row">
      <button class="reminder-check ${item.done ? "checked" : ""}"
        data-reminder="${index}"
        aria-label="${item.done ? "Tamamlandı" : "Tamamlandı olarak işaretle"}">
        ${item.done ? "✓" : ""}
      </button>
      <div class="reminder-info">
        <strong>${item.title}</strong>
        <span>${item.detail}</span>
      </div>
      <time>${item.time}</time>
    </article>
  `).join("");
}

function dashboardPage() {
  if (currentRole === "resident") {
    return `
      <section class="welcome-section">
        <div>
          <span class="eyebrow">YAŞAM ALANINIZ</span>
          <h1>Güzel bir gün,<br>küçük adımlarla başlar.</h1>
          <p>Bugün yaşam alanınızda her şey yolunda mı, birlikte bakalım.</p>
        </div>
        <div class="welcome-art" aria-hidden="true">
          <div class="art-circle"></div>
          <span>yuva.</span>
        </div>
      </section>

      <section class="overview-grid">
        <article class="feature-card security-card">
          <div class="card-top">
            <span class="card-icon">✳</span>
            <span class="mini-label">GÜVENLİK</span>
          </div>
          <h2>Yaşam alanınız<br>takipte.</h2>
          <p>Bağlı sistemlerin son durumu normal görünüyor.</p>
          <span class="card-link" data-page="devices">Cihazları incele →</span>
        </article>

        <article class="feature-card assistant-card">
          <div class="card-top">
            <span class="card-icon">☼</span>
            <span class="mini-label">GÜNLÜK ASİSTAN</span>
          </div>
          <h2>Bugün kendinize<br>zaman ayırın.</h2>
          <p>Günlük hatırlatmalarınız sizi bekliyor.</p>
          <span class="card-link" data-page="assistant">Hatırlatmaları gör →</span>
        </article>
      </section>

      <section class="content-grid">
        <article class="panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">GÜNLÜK PLAN</span>
              <h2>Bugün sizi neler bekliyor?</h2>
            </div>
            <button class="text-button" data-page="assistant">Tümünü gör →</button>
          </div>
          <div class="reminder-list">${reminderList()}</div>
        </article>

        <article class="panel help-panel">
          <span class="eyebrow">HER ZAMAN YANINIZDA</span>
          <div class="help-symbol">♡</div>
          <h2>Yardıma mı<br>ihtiyacınız var?</h2>
          <p>Yakınlarınıza yardım isteği göndermek için aşağıdaki butonu kullanabilirsiniz.</p>
          <button class="primary-button" id="help-button">Yardım iste</button>
          <span class="small-note">Bu işlem şu an demo modundadır.</span>
        </article>
      </section>
    `;
  }

  return `
    <section class="welcome-section family-welcome">
      <div>
        <span class="eyebrow">YAKIN TAKİP ALANI</span>
        <h1>Sevdiklerinizin<br>yanında, her an.</h1>
        <p>Yaşam alanına ait son sistem kayıtlarını buradan inceleyebilirsiniz.</p>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <div class="art-circle"></div>
        <span>♡</span>
      </div>
    </section>

    <section class="overview-grid">
      <article class="metric-card">
        <span class="eyebrow">SİSTEM DURUMU</span>
        <strong class="metric-value">Aktif</strong>
        <span class="metric-caption">Demo sistem durumu</span>
      </article>
      <article class="metric-card">
        <span class="eyebrow">KAYITLI OLAYLAR</span>
        <strong class="metric-value">${events.length}</strong>
        <span class="metric-caption">Örnek olay kaydı</span>
      </article>
      <article class="metric-card">
        <span class="eyebrow">BAĞLI CİHAZLAR</span>
        <strong class="metric-value">3 / 3</strong>
        <span class="metric-caption">Simülasyon verisi</span>
      </article>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">SON KAYITLAR</span>
          <h2>Olay geçmişi</h2>
        </div>
        <button class="text-button" data-page="events">Tüm olaylar →</button>
      </div>
      <div class="event-list">${eventList()}</div>
    </section>
  `;
}

function eventsPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">SİSTEM KAYITLARI</span>
      <h1>Olay Geçmişi</h1>
      <p>Yaşam alanına ait olay ve bilgilendirme kayıtları.</p>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <h2>Son olaylar</h2>
        <span class="demo-label">ÖRNEK VERİ</span>
      </div>
      <div class="event-list">${eventList()}</div>
    </section>
  `;
}

function assistantPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">GÜNLÜK YAŞAM DESTEĞİ</span>
      <h1>Günlük Asistan</h1>
      <p>Gününüzü düzenlemenize yardımcı olacak hatırlatmalar.</p>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <h2>Hatırlatmalarınız</h2>
        <span class="demo-label">ÖRNEK VERİ</span>
      </div>
      <div class="reminder-list">${reminderList()}</div>
      <button class="primary-button" id="add-reminder">+ Yeni hatırlatma</button>
    </section>
  `;
}

function devicesPage() {
  const devices = [
    ["⌁", "Hareket sensörü", "Hareket verisi", "Bağlı"],
    ["⌂", "Kapı sensörü", "Giriş kontrolü", "Bağlı"],
    ["☼", "Çevresel sensör", "Ortam takibi", "Bağlı"]
  ];

  return `
    <section class="page-intro">
      <span class="eyebrow">AKILLI YAŞAM SİSTEMİ</span>
      <h1>Cihazlarım</h1>
      <p>Yaşam alanındaki cihazların bağlantı durumları.</p>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <h2>Cihaz listesi</h2>
        <span class="demo-label">SİMÜLASYON</span>
      </div>
      <div class="device-list">
        ${devices.map(device => `
          <article class="device-row">
            <div class="device-icon">${device[0]}</div>
            <div class="device-info">
              <strong>${device[1]}</strong>
              <span>${device[2]}</span>
            </div>
            <span class="device-status">${device[3]}</span>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function settingsPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">KİŞİSELLEŞTİRME</span>
      <h1>Ayarlar</h1>
      <p>Kullanım tercihlerinizi düzenleyin.</p>
    </section>
    <section class="panel settings-panel">
      <h2>Görünüm ve erişilebilirlik</h2>
      <label class="setting-row">
        <span>
          <strong>Büyük yazı görünümü</strong>
          <small>Metinleri daha rahat okunabilir hâle getirir.</small>
        </span>
        <input type="checkbox" id="large-text">
      </label>
      <label class="setting-row">
        <span>
          <strong>Yüksek kontrast</strong>
          <small>Arayüzdeki renk farklarını artırır.</small>
        </span>
        <input type="checkbox" id="high-contrast">
      </label>
    </section>
  `;
}

function pageContent() {
  if (currentPage === "home") return dashboardPage();
  if (currentPage === "events") return eventsPage();
  if (currentPage === "assistant") return assistantPage();
  if (currentPage === "devices") return devicesPage();
  return settingsPage();
}

function render() {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <a href="#" class="brand" data-page="home">
          <span class="brand-symbol">y.</span>
          <span>yuva<span class="brand-dot">.</span>
            <small>AKILLI YAŞAM</small>
          </span>
        </a>

        <div class="role-switch">
          <span class="eyebrow">GÖRÜNÜMÜNÜZ</span>
          <select id="role-select" aria-label="Kullanıcı görünümü">
            <option value="resident" ${currentRole === "resident" ? "selected" : ""}>Yaşam Alanı</option>
            <option value="family" ${currentRole === "family" ? "selected" : ""}>Yakın Takip</option>
          </select>
        </div>

        <span class="nav-heading">MENÜ</span>
        <nav class="main-nav" aria-label="Ana menü">
          ${navItems.map(item => `
            <button class="nav-item ${currentPage === item.id ? "active" : ""}"
              data-page="${item.id}" ${currentPage === item.id ? 'aria-current="page"' : ""}>
              <span class="nav-icon">${item.icon}</span>
              ${item.label}
            </button>
          `).join("")}
        </nav>

        <div class="sidebar-bottom">
          <div class="sidebar-message">
            <span>♡</span>
            <p>İyi yaşam,<br>küçük detaylarda saklı.</p>
          </div>
          <span class="sidebar-version">YUVA · PROTOTİP 1.0</span>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div>
            <span class="eyebrow">YUVA / ${pageTitle().toLocaleUpperCase("tr-TR")}</span>
            <div class="topbar-title">${pageTitle()}</div>
          </div>
          <div class="topbar-right">
            <span class="demo-label">DEMO MODU</span>
            <div class="profile-avatar">${currentRole === "resident" ? "Y" : "A"}</div>
          </div>
        </header>

        <div class="page-content">${pageContent()}</div>

        <footer class="footer">
          <span>yuva. · Engelsiz ve Güvenli Akıllı Yaşam Ekosistemi</span>
          <span>Prototip arayüz · Örnek veriler</span>
        </footer>
      </main>
    </div>
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelectorAll<HTMLElement>("[data-page]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      const page = button.dataset.page as Page;
      if (!page) return;
      currentPage = page;
      render();
    });
  });

  document.querySelector<HTMLSelectElement>("#role-select")
    ?.addEventListener("change", event => {
      currentRole = (event.target as HTMLSelectElement).value as Role;
      currentPage = "home";
      render();
    });

  document.querySelectorAll<HTMLButtonElement>("[data-reminder]")
    .forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.reminder);
        reminders[index].done = !reminders[index].done;
        render();
      });
    });

  document.querySelector("#help-button")?.addEventListener("click", () => {
    alert("Bu özellik prototip aşamasındadır. Henüz gerçek bir yardım bildirimi gönderilmemiştir.");
  });

  document.querySelector("#add-reminder")?.addEventListener("click", () => {
    const title = prompt("Hatırlatma başlığını yazın:");
    if (!title?.trim()) return;
    reminders.push({
      time: "Yeni",
      title: title.trim(),
      detail: "Kullanıcı hatırlatması",
      done: false
    });
    render();
  });

  document.querySelector<HTMLInputElement>("#large-text")
    ?.addEventListener("change", event => {
      document.body.classList.toggle(
        "large-text",
        (event.target as HTMLInputElement).checked
      );
    });

  document.querySelector<HTMLInputElement>("#high-contrast")
    ?.addEventListener("change", event => {
      document.body.classList.toggle(
        "high-contrast",
        (event.target as HTMLInputElement).checked
      );
    });
}

render();
