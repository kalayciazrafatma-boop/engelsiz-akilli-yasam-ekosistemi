import "./style.css";

type Role = "resident" | "family";
type Page = "home" | "safety" | "events" | "assistant" | "devices" | "settings";
type Reminder = { time: string; title: string; detail: string; done: boolean };

let currentRole: Role = "resident";
let currentPage: Page = "home";

// Erişilebilirlik tercihlerini tarayıcıda sakla.
function readSavedPreference(key: string): boolean {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}

function savePreference(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Tarayıcı depolaması kullanılamıyorsa uygulama çalışmaya devam eder.
  }
}

let largeTextEnabled = readSavedPreference("yuva-large-text");
let highContrastEnabled = readSavedPreference("yuva-high-contrast");
let yuvaFontScale = (() => {
  try {
    const value = Number(localStorage.getItem("yuva-font-scale") || "1");
    return Number.isFinite(value) ? Math.min(1.2, Math.max(0.9, value)) : 1;
  } catch { return 1; }
})();


type YuvaSettings = {
  profileName: string;
  emergencyContact: string;
  emergencyRelation: string;
  emergencyPhone: string;
  notifyMovement: boolean;
  notifyDoor: boolean;
  notifyDevice: boolean;
  notifyReminders: boolean;
  soundEnabled: boolean;
  voiceGuidance: boolean;
  reducedMotion: boolean;
  cameraPreference: boolean;
  familyDataSharing: boolean;
  language: string;
  assistantVoice: "female" | "male";
  timeFormat: string;
};

const defaultSettings: YuvaSettings = {
  profileName: "",
  emergencyContact: "",
  emergencyRelation: "Yakını",
  emergencyPhone: "",
  notifyMovement: true,
  notifyDoor: true,
  notifyDevice: true,
  notifyReminders: true,
  soundEnabled: true,
  voiceGuidance: false,
  reducedMotion: false,
  cameraPreference: false,
  familyDataSharing: false,
  language: "tr",
  assistantVoice: "female",
  timeFormat: "24"
};

function readYuvaSettings(): YuvaSettings {
  try {
    const saved = localStorage.getItem("yuva-settings");
    if (!saved) return { ...defaultSettings };
    const parsed = JSON.parse(saved) as Partial<YuvaSettings>;
    return { ...defaultSettings, ...parsed };
  } catch {
    return { ...defaultSettings };
  }
}


let yuvaSettings = readYuvaSettings();

const safetyChecks = [
  { id: "entry", label: "Giriş alanı" },
  { id: "walkway", label: "Geçiş yolları" },
  { id: "lighting", label: "Aydınlatma" }
];

function readSafetyChecks(): Record<string, boolean> {
  try {
    const value = JSON.parse(localStorage.getItem("yuva-safety-checks") ?? "{}");
    return value && typeof value === "object" ? value as Record<string, boolean> : {};
  } catch {
    return {};
  }
}

let completedSafetyChecks = readSafetyChecks();

function saveSafetyChecks(): void {
  try {
    localStorage.setItem("yuva-safety-checks", JSON.stringify(completedSafetyChecks));
  } catch {
    showToast("Kontrol durumu kaydedilemedi. Tarayıcı depolama alanını kontrol edin.", true);
  }
}

function showToast(message: string, isError = false): void {
  document.querySelector("#yuva-toast")?.remove();
  const toast = document.createElement("div");
  toast.id = "yuva-toast";
  toast.className = `yuva-toast${isError ? " is-error" : ""}`;
  toast.setAttribute("role", isError ? "alert" : "status");
  toast.setAttribute("aria-live", isError ? "assertive" : "polite");
  toast.textContent = t(message);
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 3600);
}


const englishText: Record<string, string> = {
   "Menüyü aç": "Open menu", "Menüyü kapat": "Close menu",
  "Hatırlatma kaydedildi.": "Reminder saved.",
  "Hatırlatma güncellendi.": "Reminder updated.",
  "Hatırlatma silindi.": "Reminder deleted.",
  "Hatırlatma durumu güncellendi.": "Reminder status updated.",
  "Kontrol listeniz bu cihazda kaydedildi.": "Your checklist was saved on this device.",
  "Kontrol durumu kaydedilemedi. Tarayıcı depolama alanını kontrol edin.": "Checklist status could not be saved. Check your browser storage.",
  "Ayarlarınız bu tarayıcıya kaydedildi.": "Your settings have been saved in this browser.",
  "Ayarlar kaydedilemedi. Tarayıcı depolama alanını kontrol edin.": "Settings could not be saved. Please check your browser storage.",
  "Hatırlatmalar bu tarayıcıda kaydedilemedi. Depolama alanı kapalı olabilir.": "Reminders could not be saved in this browser. Storage may be disabled.",
  "Güvenlik Merkezi": "Safety Center", "Ev güvenliğini tek bir yerden inceleyin.": "Review home safety in one place.", "SENSÖR DURUMLARI": "SENSOR STATUS", "Örnek durum": "Sample status", "Duman ve gaz sensörü": "Smoke and Gas Sensor", "Hazır değil": "Not Ready", "Örnek veri · canlı bağlantı yok": "Sample data · no live connection", "Yardım isteği oluştur": "Create a Help Request", "Yardım talebiniz gerçek bir kişiye iletilmez.": "Your help request will not be sent to a real person.", "Güvenlik kontrol listesi": "Safety Checklist", "Giriş alanı": "Entry Area", "Geçiş yolları": "Walkways", "Aydınlatma": "Lighting", "Bu kontrol listesi bilgilendirme amaçlıdır; sensör veya acil durum doğrulaması yapmaz.": "This checklist is for information only; it does not verify sensors or emergencies.",
  "Görünümünüz": "YOUR VIEW", "GÖRÜNÜMÜNÜZ": "YOUR VIEW", "MENÜ": "MENU", "Bireysel Takip": "Personal View", "Yaşam Alanı": "Living Space", "Yakın Takip": "Family View",
  "AKILLI YAŞAM": "SMART LIVING", "Her an yanınızda,<br>her zaman güvende.": "By your side every moment,<br>safe at all times.",  "DEMO MODU": "DEMO MODE",
  "YAŞAM ALANINIZ": "YOUR LIVING SPACE", "Güzel bir gün,<br>küçük adımlarla başlar.": "A good day<br>starts with small steps.", "Bugün yaşam alanınızda her şey yolunda mı, birlikte bakalım.": "Let's see if everything is all right in your living space today.",
  "EV GÜVENLİĞİ": "HOME SAFETY", "Yaşam alanı kontrolü": "Living Space Overview", "ÖRNEK VERİ": "SAMPLE DATA", "Aşağıdaki durumlar arayüz prototipini göstermek için hazırlanmıştır. Gerçek sensör bağlantısı henüz yapılmamıştır.": "The statuses below are sample data for this interface prototype. Real sensor connections have not been set up yet.",
  "Hareket takibi": "Motion Monitoring", "Hareket sensörü": "Motion Sensor", "Kapı kontrolü": "Door Monitoring", "Giriş sensörü": "Entry Sensor", "Ortam güvenliği": "Environmental Safety", "Duman / gaz sensörü": "Smoke / Gas Sensor", "Görüntü işleme": "Image Processing", "Kamera destekli algılama": "Camera-assisted Detection", "Örnek": "Sample", "Hazırlanıyor": "Coming Soon", "Tüm cihazları görüntüle →": "View all devices →",
  "GÜVENLİK": "SAFETY", "Yaşam alanınız<br>takipte.": "Your living space<br>is being monitored.", "Sensör ve güvenlik modüllerinin örnek durumlarını inceleyin.": "View sample statuses for sensors and safety modules.", "Cihazları incele →": "View devices →", "GÜNLÜK ASİSTAN": "DAILY ASSISTANT", "Bugün kendinize<br>zaman ayırın.": "Take some time<br>for yourself today.", "Günlük hatırlatmalarınız sizi bekliyor.": "Your daily reminders are waiting for you.", "Hatırlatmaları gör →": "View reminders →",
  "GÜNLÜK PLAN": "DAILY PLAN", "Bugün sizi neler bekliyor?": "What's on your schedule today?", "Tümünü gör →": "View all →", "HER ZAMAN YANINIZDA": "HERE FOR YOU", "Yardıma mı<br>ihtiyacınız var?": "Do you<br>need help?", "Yakınlarınıza yardım isteği göndermek için aşağıdaki butonu kullanabilirsiniz.": "Use the button below to create a help request for your contacts.", "Yardım iste": "Request Help", "Bu işlem şu an demo modundadır.": "This action is currently in demo mode.", "GÜVENLİK VE HAREKET KAYITLARI": "SAFETY AND MOTION LOGS", "Son sistem olayları": "Recent System Events", "Olay geçmişi →": "Event history →", "ÖRNEK VERİ · GERÇEK ZAMANLI DEĞİL": "SAMPLE DATA · NOT REAL-TIME",
  "TAKİP EDİLEN KİŞİ": "PERSON BEING MONITORED", "ÖRNEK PROFİL": "SAMPLE PROFILE", "SON ÖRNEK AKTİVİTE": "LATEST SAMPLE ACTIVITY", "Profili düzenle": "Edit profile", "BUGÜNÜN ÖZETİ": "TODAY'S SUMMARY", "Günlük yaşam": "Daily life", "Hareket kaydı": "Movement records", "Tamamlanan hatırlatma": "Completed reminders", "Bekleyen hatırlatma": "Pending reminders", "Hatırlatma özeti bu tarayıcıdaki günlük asistan kayıtlarından oluşturulur; sağlık veya güvenlik durumu göstermez.": "The reminder summary is based on Daily Assistant records in this browser; it does not indicate health or safety status.", "Hatırlatmaları görüntüle →": "View reminders →", "İLETİŞİM": "CONTACT", "Yakın bilgileri": "Contact details", "Henüz kişi eklenmedi": "No contact added yet", "Ayarlar bölümünde kayıtlı iletişim bilgisi.": "Contact information saved in Settings.", "İletişim bilgisi eklemek için profil ayarlarını düzenleyin.": "Edit profile settings to add contact information.", "İletişim bilgilerini düzenle": "Edit contact details", "Bu prototipte gerçek arama veya bildirim gönderimi yapılmaz.": "No real calls or notifications are sent in this prototype.", "Örnek uyarı": "Sample alert", "Gösterilecek örnek uyarı yok": "No sample alerts to show", "Yeni senaryo kayıtları bu alanda listelenir.": "New scenario records will appear here.", "Bu uyarılar senaryo verisidir; gerçek bir risk veya sensör arızası tespit edildiği anlamına gelmez.": "These are scenario examples; they do not indicate a real risk or sensor fault.", "GÜNLÜK AKIŞ": "DAILY ACTIVITY", "Bugünkü aktiviteler": "Today's activities", "Tüm kayıtlar →": "All records →", "Zaman çizelgesi yalnızca ekranda tanımlı örnek olay kayıtlarını gösterir.": "The timeline only shows sample event records defined in this interface.",
  "YAKIN TAKİP ALANI": "FAMILY VIEW", "Sevdiklerinizin<br>yanında, her an.": "By your loved ones,<br>every step of the way.", "Evdeki güvenlik sisteminin örnek durumlarını ve son kayıtları buradan takip edebilirsiniz.": "You can view sample home safety statuses and recent logs here.", "Prototip görünümü": "Prototype View", "Canlı bağlantı henüz yapılmadı · Örnek veriler": "Live connection is not available yet · Sample data", "SİSTEM DURUMU": "SYSTEM STATUS", "Gerçek bağlantı bekleniyor": "Awaiting live connection", "ÖRNEK OLAY KAYDI": "SAMPLE EVENT LOG", "Listelenen prototip kaydı": "Prototype records listed", "CİHAZ MODÜLLERİ": "DEVICE MODULES", "Arayüzde tanımlı modül": "Modules defined in the interface", "BİLGİLENDİRME": "INFORMATION", "Önemli durumlar": "Important Updates", "SENARYO ÖRNEKLERİ": "SCENARIO EXAMPLES", "Kapı ve giriş kontrolü": "Door and Entry Monitoring", "Kapı sensöründen gelen durum değişiklikleri burada listelenecek.": "Status changes from the door sensor will appear here.", "Çevresel risk takibi": "Environmental Risk Monitoring", "Duman veya gaz sensörü uyarıları backend bağlantısından sonra gösterilecek.": "Smoke or gas sensor alerts will appear after the backend is connected.", "Bilgi": "Info", "SİSTEM KAYITLARI": "SYSTEM LOGS", "Son olay geçmişi": "Recent Event History", "Tüm olaylar →": "All events →",
  "Yaşam alanına ait olay ve bilgilendirme kayıtları.": "Events and information logs from your living space.", "Son olaylar": "Recent Events", "Bu kayıtlar arayüz prototipi için hazırlanmıştır; gerçek sensör verisi değildir.": "These logs are sample data for the interface prototype, not real sensor data.", "Tümü": "All", "Normal": "Normal", "Bu filtrede gösterilecek kayıt bulunmuyor.": "There are no records to show for this filter.", "GÜNLÜK YAŞAM DESTEĞİ": "DAILY LIVING SUPPORT", "Gününüzü düzenlemenize, hatırlatmalarınızı takip etmenize ve temel yönlendirmeleri dinlemenize yardımcı olur.": "Helps you organize your day, keep track of reminders, and listen to helpful guidance.", "YUVA YANINIZDA": "YUVA IS HERE FOR YOU", "Günlük yaşamınızda size eşlik edelim.": "Let us support you in your daily life.", "İsterseniz aşağıdaki kısa yönlendirmeyi sesli dinleyebilirsiniz.": "You can listen to the short guidance below.", "▷ Sesli yönlendirmeyi dinle": "▷ Listen to voice guidance", "Seslendirmeyi durdur": "Stop playback", "Sesli özellik tarayıcınız destekliyorsa çalışır.": "Voice guidance works if your browser supports it.", "Günlük destek alanları": "Daily Support", "Günlük plan": "Daily Plan", "Hatırlatmalarınızı saatlerine göre takip edin.": "Keep track of your reminders by time.", "Güvenli yaşam": "Safe Living", "Evde desteğe ihtiyaç duyduğunuzda yardım isteği alanını kullanabilirsiniz.": "Use the help request feature whenever you need assistance at home.", "Yakın desteği": "Family Support", "Gerçek bildirim ve yakınlara ulaşma özellikleri backend bağlantısıyla etkinleşecektir.": "Real notifications and contact features will be enabled after backend integration.",
  "KİŞİSEL GÜNLÜK PLAN": "YOUR DAILY PLAN", "Hatırlatmalarınız": "Your Reminders", "BU CİHAZDA KAYITLI": "SAVED ON THIS DEVICE", "Hatırlatmalar bu tarayıcıda saklanır; henüz başka cihazlarla senkronize edilmez.": "Reminders are stored in this browser and are not synced with other devices yet.", "+ Yeni hatırlatma": "+ New Reminder", "Henüz hatırlatma eklemediniz.": "You haven't added any reminders yet.", "Tamamlandı olarak işaretle": "Mark as completed", "Tamamlandı olarak işaretini kaldır": "Mark as incomplete", "Düzenle": "Edit", "Sil": "Delete", "Tamamlandı": "Completed", "Hareket algılandı": "Motion Detected", "Oturma odası · Normal hareket": "Living room · Normal motion", "Kapı sensörü": "Door Sensor", "Giriş kapısı · Kontrol kaydı": "Front door · Status log", "Günlük hatırlatma": "Daily Reminder", "Hatırlatma görüntülendi": "Reminder viewed",
  "AKILLI YAŞAM SİSTEMİ": "SMART LIVING SYSTEM", "Cihazlarım": "My Devices", "Yaşam alanındaki cihazların bağlantı durumları.": "Connection status of devices in your living space.", "Cihaz listesi": "Device List", "SİMÜLASYON": "SIMULATION", "Hareket verisi": "Motion data", "Bağlı": "Connected", "Giriş kontrolü": "Entry monitoring", "Duman ve gaz takibi · Demo": "Smoke and gas monitoring · Demo", "Güvenli hareket analizi · Entegrasyon bekliyor": "Safe motion analysis · Awaiting integration",
  "Cihazın görevini ve prototip durumunu görmek için bir satıra dokunun.": "Select a device to view its purpose and prototype status.", "detaylarını görüntüle": "view details", "Kapı ve giriş takibi": "Door and Entry Monitoring", "Durum": "Status", "Ne işe yarar?": "What does it do?", "Prototip bilgisi": "Prototype Information", "Yaşam alanındaki hareket değişimlerini algılayarak günlük güvenlik takibine yardımcı olur.": "Designed to detect changes in movement in the living space and support everyday safety monitoring.", "Gerçek sensör bağlantısı henüz yapılmadı. Bu ekran arayüz prototipini göstermek için örnek durum kullanır.": "A real sensor is not connected yet. This screen uses sample status data to demonstrate the interface prototype.", "Giriş kapısının açık veya kapalı olma durumunun izlenmesi için tasarlanmıştır.": "Designed to monitor whether the entrance door is open or closed.", "Gösterilen bağlantı durumu örnektir; gerçek kapı sensöründen veri alınmamaktadır.": "The connection status shown is illustrative; no data is being received from a real door sensor.", "Duman ve gaz gibi çevresel risklerin izlenmesine yönelik modüldür.": "A module designed to monitor environmental risks such as smoke and gas.", "Bu modül şu anda demo olarak gösterilir. Gerçek ölçüm veya alarm üretmez.": "This module is currently shown as a demo. It does not take real measurements or generate alerts.", "Güvenli hareket analizi için planlanan görüntü işleme modülüdür.": "An image-processing module planned for safe movement analysis.", "Entegrasyon bekliyor. Kamera açılmaz, görüntü kaydedilmez veya analiz yapılmaz.": "Awaiting integration. The camera does not turn on, record images, or perform analysis.", "Kapat": "Close",
  "YUVA'YI KİŞİSELLEŞTİRİN": "PERSONALIZE YUVA", "YUVA'nın size nasıl eşlik edeceğini ve hangi bilgileri göstereceğini düzenleyin.": "Choose how YUVA supports you and what information it displays.", "Kullanıcı ve profil": "User and Profile", "Profil ve acil durumda ulaşılacak kişi bilgileri.": "Profile and emergency contact information.", "Görünen ad": "Display Name", "Adınızı girin": "Enter your name", "Acil durumda aranacak kişi": "Emergency Contact", "Yakınınızın adı veya telefon bilgisi": "Contact name or phone number", "Bu bilgi şu an yalnızca bu tarayıcıda saklanır; kimseye otomatik olarak gönderilmez.": "This information is stored only in this browser and is not sent to anyone automatically.",
  "Bildirim tercihleri": "Notification Preferences", "Hangi olaylar için bildirim tercih ettiğinizi belirleyin.": "Choose which events you would like to receive notifications about.", "Hareket algılama": "Motion Detection", "Hareket sensörü olayları.": "Motion sensor events.", "Kapı ve giriş durumu": "Door and Entry Status", "Kapı sensöründeki değişiklikler.": "Changes detected by the door sensor.", "Cihaz bağlantı durumu": "Device Connection Status", "Bir cihaz çevrim dışı kaldığında.": "When a device goes offline.", "Günlük hatırlatmalar": "Daily Reminders", "Oluşturduğunuz hatırlatmalar.": "Reminders you have created.", "Sesli bildirim tercihi": "Audio Feedback Preference", "Arayüzde desteklenen sesli geri bildirimleri kullan.": "Use audio feedback supported by the interface.", "Bildirim tercihleri kaydedilir. Gerçek telefon bildirimi ve sensör uyarıları backend entegrasyonundan sonra etkinleşir.": "Notification preferences are saved. Real phone notifications and sensor alerts will be enabled after backend integration.",
  "Erişilebilirlik": "Accessibility", "Arayüzü ihtiyaçlarınıza göre uyarlayın.": "Adjust the interface to your needs.", "Büyük yazı görünümü": "Large Text", "Metinleri daha rahat okunabilir hâle getirir.": "Makes text easier to read.", "Yüksek kontrast": "High Contrast", "Metin ve arka plan arasındaki farkı artırır.": "Increases contrast between text and background.", "Sesli yönlendirme tercihi": "Voice Guidance Preference", "Günlük asistanın sesli yönlendirmesini tercih et.": "Prefer voice guidance from the daily assistant.", "Hareketleri azalt": "Reduce Motion", "Arayüz animasyonlarını azaltır.": "Reduces interface animations.",
  "Yaşam alanı ve cihazlar": "Living Space and Devices", "Mevcut prototipte tanımlı modüller hakkında bilgi.": "Information about modules defined in this prototype.", "Arayüzde tanımlı · Gerçek bağlantı bekleniyor": "Defined in interface · Awaiting live connection", "Çevresel sensör": "Environmental Sensor", "Duman / gaz takibi · Entegrasyon bekleniyor": "Smoke / gas monitoring · Awaiting integration", "Kamera ve görüntü işleme": "Camera and Image Processing", "Görüntü işleme modülü · Entegrasyon bekleniyor": "Image processing module · Awaiting integration",
  "Gizlilik ve güvenlik": "Privacy and Security", "Veri paylaşımı ve kamera destekli özellikler için tercihlerinizi yönetin.": "Manage your preferences for data sharing and camera-assisted features.", "Kamera destekli analiz tercihi": "Camera-assisted Analysis Preference", "Bu tercih yalnızca prototipte saklanır; kamera açılmaz ve görüntü alınmaz.": "This preference is stored only in the prototype; the camera will not turn on and no images will be captured.", "Yakın takip ile bilgi paylaşımı tercihi": "Family View Data Sharing Preference", "Bu tercih gerçek veri paylaşımı başlatmaz; bağlantı ve izin yönetimi backend aşamasında yapılacaktır.": "This preference does not start real data sharing; connection and permissions will be managed during backend integration.", "Gizlilik notu: Prototip verileri bu tarayıcıda tutulur. Gerçek hesap, erişim yetkisi ve veri silme işlemleri backend entegrasyonuyla uygulanmalıdır.": "Privacy note: Prototype data is stored in this browser. Real accounts, access permissions, and data deletion must be implemented during backend integration.",
  "Uygulama tercihleri": "App Preferences", "Görüntüleme biçimini seçin.": "Choose your display preferences.", "Dil": "Language", "Saat biçimi": "Time Format", "24 saat": "24-hour", "12 saat": "12-hour", "Engelsiz ve Güvenli Akıllı Yaşam Ekosistemi": "Accessible and Safe Smart Living Ecosystem", "Değişikliklerinizi kaydetmeyi unutmayın.": "Remember to save your changes.", "Ayarları kaydet": "Save Settings", "YUVA / ": "YUVA / ", "Prototip arayüz · Örnek veriler": "Prototype interface · Sample data", "YUVA DESTEK": "YUVA SUPPORT", "Nasıl yardımcı olabiliriz?": "How can we help?", "Yardım isteğinizle ilgili kısa bir açıklama yazabilirsiniz.": "You can add a short description of your help request.", "Yardım konusu": "Help Topic", "Genel yardım": "General Help", "Günlük ihtiyaç": "Daily Needs", "Ev güvenliği": "Home Safety", "Cihaz desteği": "Device Support", "Açıklama": "Description", "(isteğe bağlı)": "(optional)", "Nasıl bir desteğe ihtiyacınız olduğunu yazın...": "Describe the support you need...", "Bu özellik şu anda prototip aşamasındadır. Gönderim gerçek bir kişiye iletilmez.": "This feature is currently a prototype. Submissions are not sent to a real person.", "Vazgeç": "Cancel", "Demo isteği oluştur": "Create Demo Request", "Pencereyi kapat": "Close dialog",  "Onayla": "Confirm", "Hatırlatmayı düzenle": "Edit Reminder", "Yeni hatırlatma": "New Reminder", "Hatırlatma bilgilerinizi güncelleyebilirsiniz.": "You can update your reminder details.", "Kendiniz için yeni bir hatırlatma oluşturun.": "Create a new reminder for yourself.", "Hatırlatma başlığı": "Reminder Title", "Örn. İlaç saatim": "e.g. Medication time", "Saat": "Time", "Kaydet": "Save", "Kullanıcı hatırlatması": "User reminder", "Demo isteği görüntülendi. Gerçek bir yardım bildirimi gönderilmedi.": "Demo request displayed. No real help notification was sent.", "Emin misiniz?": "Are you sure?", " hatırlatmasını silmek istiyor musunuz?": " — do you want to delete this reminder?", " konulu demo yardım isteği oluşturulsun mu? Gerçek bildirim gönderilmeyecek.": " — create a demo help request? No real notification will be sent.",
  "Tarayıcınız sesli yönlendirme özelliğini desteklemiyor.": "Your browser does not support voice guidance.", "Sesli yönlendirme oynatılıyor.": "Voice guidance is playing.", "Sesli yönlendirme tamamlandı.": "Voice guidance completed.", "Seslendirme başlatılamadı. Tarayıcı izinlerini kontrol edin.": "Playback could not start. Check your browser permissions.", "Sesli yönlendirme durduruldu.": "Voice guidance stopped.",
  "Hareket sensörü kayıtları bu alanda görüntülenecek.": "Motion sensor logs will appear here.",
  "Olay türü filtresi": "Event type filter",
  "Günlük rutin": "Daily routine",
  "Öğle hatırlatması": "Midday reminder",
  "Akşam rutini": "Evening routine",
  "Güne başlama": "Start of the day",
  "Önemli": "Important",
  "Dikkat": "Attention",
  "Cihaz bağlantısı kontrol edilmeli": "Device connection needs checking",
  "Çevresel sensör · Örnek uyarı": "Environmental sensor · Sample alert",
  "Olay detayları": "Event Details",
  "Olay zamanı": "Event Time",
  "Konum / cihaz": "Location / Device",
  "Olay açıklaması": "Event Description",
  "Bu kayıt örnek veridir; gerçek zamanlı sensör kaydı değildir.": "This is sample data, not a real-time sensor log.",
  "Bu filtrede kayıt bulunmuyor.": "No records match this filter.",
  "Yeni bir olay oluştuğunda burada görüntülenecek.": "New events will appear here when available."
};

function t(value: string): string {
  return yuvaSettings.language === "en" ? (englishText[value] ?? value) : value;
}

function translateMarkup(markup: string): string {
  if (yuvaSettings.language !== "en") return markup;
  return Object.entries(englishText)
    .sort(([a], [b]) => b.length - a.length)
    .reduce((result, [turkish, english]) => result.split(turkish).join(english), markup);
}


function saveYuvaSettings(
  nextSettings: YuvaSettings,
  nextLargeText: boolean,
  nextHighContrast: boolean
): boolean {
  try {
    // Tüm tercihler yalnızca Kaydet'e basıldığında kalıcı hâle getirilir.
    localStorage.setItem("yuva-settings", JSON.stringify(nextSettings));
    localStorage.setItem("yuva-large-text", String(nextLargeText));
    localStorage.setItem("yuva-high-contrast", String(nextHighContrast));

    yuvaSettings = nextSettings;
    largeTextEnabled = nextLargeText;
    highContrastEnabled = nextHighContrast;
    return true;
  } catch {
    return false;
  }
}

function showSettingsStatus(message: string, isError = false): void {
  const status = document.querySelector<HTMLElement>("#settings-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}


function readSavedReminders(): Reminder[] {
  const defaults: Reminder[] = [
    { time: "09:00", title: "Güne başlama", detail: "Günlük rutin", done: true },
    { time: "12:30", title: "Öğle hatırlatması", detail: "Günlük hatırlatma", done: false },
    { time: "18:00", title: "Akşam rutini", detail: "Günlük rutin", done: false }
  ];

  try {
    const saved = localStorage.getItem("yuva-reminders");
    if (!saved) return defaults;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return defaults;

    return parsed.filter((item): item is Reminder =>
      item !== null &&
      typeof item === "object" &&
      typeof item.time === "string" &&
      typeof item.title === "string" &&
      typeof item.detail === "string" &&
      typeof item.done === "boolean"
    );
  } catch {
    return defaults;
  }
}

let reminders: Reminder[] = readSavedReminders();

function saveReminders(): void {
  try {
    localStorage.setItem("yuva-reminders", JSON.stringify(reminders));
  } catch {
    alert(t("Hatırlatmalar bu tarayıcıda kaydedilemedi. Depolama alanı kapalı olabilir."));
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

const events = [
  {
    icon: "↗",
    title: "Hareket algılandı",
    detail: "Oturma odası · Normal hareket",
    description: "Oturma odasındaki hareket sensörü örnek bir hareket kaydı oluşturdu. Bu kayıt prototip amaçlıdır ve gerçek sensör verisi değildir.",
    location: "Oturma odası",
    date: "12 Aralık 2026",
    time: "10:42",
    status: "Normal",
    type: "normal"
  },
  {
    icon: "⌂",
    title: "Kapı sensörü",
    detail: "Giriş kapısı · Kontrol kaydı",
    description: "Giriş kapısı sensörü için örnek bir durum kaydı oluşturuldu. Gerçek kapı durumu bu prototipten doğrulanamaz.",
    location: "Giriş kapısı",
    date: "12 Aralık 2026",
    time: "09:18",
    status: "Bilgi",
    type: "info"
  },
  {
    icon: "!",
    title: "Cihaz bağlantısı kontrol edilmeli",
    detail: "Çevresel sensör · Örnek uyarı",
    description: "Bu örnek senaryoda çevresel sensörün bağlantısının kontrol edilmesi gerektiği gösterilir. Gerçek bir arıza tespiti yapılmamıştır.",
    location: "Çevresel sensör",
    date: "12 Aralık 2026",
    time: "08:55",
    status: "Dikkat",
    type: "important"
  },
  {
    icon: "◷",
    title: "Günlük hatırlatma",
    detail: "Hatırlatma görüntülendi",
    description: "Günlük asistan tarafından oluşturulan örnek hatırlatma görüntülendi.",
    location: "Günlük Asistan",
    date: "12 Aralık 2026",
    time: "08:30",
    status: "Tamamlandı",
    type: "normal"
  }
];

const navItems: { id: Page; icon: string; resident: string; family: string }[] = [
  { id: "home", icon: "⌂", resident: "Yaşam Alanım", family: "Yakınımın Durumu" },
  { id: "safety", icon: "✳", resident: "Ev Güvenliğim", family: "Güvenlik Takibi" },
  { id: "events", icon: "◷", resident: "Olay Kayıtlarım", family: "Yakınımın Olay Kayıtları" },
  { id: "assistant", icon: "✳", resident: "Günlük Asistanım", family: "Yakınımın Günlük Planı" },
  { id: "devices", icon: "⌁", resident: "Evimdeki Cihazlar", family: "Takip Edilen Evin Cihazları" },
  { id: "settings", icon: "⚙", resident: "Kişisel Ayarlarım", family: "Takip ve Bildirim Ayarları" }
];

function pageTitle(): string {
  const item = navItems.find(entry => entry.id === currentPage);
  return item ? (currentRole === "family" ? item.family : item.resident) : "YUVA";
}

function eventList() {
  return events.map((event, index) => `
    <article class="event-row event-row-interactive" data-event-detail="${index}"
      role="button" tabindex="0" aria-label="${event.title} detaylarını görüntüle">
      <div class="event-icon ${event.type}">${event.icon}</div>
      <div class="event-info">
        <strong>${event.title}</strong>
        <span>${event.detail}</span>
      </div>
      <time>${event.time}</time>
      <span class="status-pill ${event.type}">${event.status}</span>
      <span class="event-row-arrow" aria-hidden="true">›</span>
    </article>
  `).join("");
}

function openEventDetail(index: number) {
  const event = events[index];
  if (!event) return;
  document.querySelector("#event-detail-modal")?.remove();
  const modal = document.createElement("div");
  modal.id = "event-detail-modal";
  modal.className = "yuva-modal-backdrop";
  modal.innerHTML = translateMarkup(`
    <section class="yuva-modal event-detail-modal" role="dialog" aria-modal="true" aria-labelledby="event-detail-title">
      <div class="yuva-modal-heading">
        <span class="yuva-modal-icon ${event.type}">${event.icon}</span>
        <button type="button" class="yuva-modal-close" data-event-close aria-label="Pencereyi kapat">×</button>
      </div>
      <span class="eyebrow">OLAY DETAYI</span>
      <h2 id="event-detail-title">${escapeHtml(event.title)}</h2>
      <span class="status-pill ${event.type}">${escapeHtml(event.status)}</span>
      <div class="event-detail-grid">
        <div><span>Olay zamanı</span><strong>${escapeHtml(event.date)} · ${escapeHtml(event.time)}</strong></div>
        <div><span>Konum / cihaz</span><strong>${escapeHtml(event.location)}</strong></div>
      </div>
      <div class="event-detail-description"><span>Olay açıklaması</span><p>${escapeHtml(event.description)}</p></div>
      <p class="events-note">Bu kayıt örnek veridir; gerçek zamanlı sensör kaydı değildir.</p>
      <div class="yuva-modal-actions"><button type="button" class="yuva-button-primary" data-event-close>Kapat</button></div>
    </section>
  `);
  document.body.appendChild(modal);
  modal.querySelectorAll<HTMLElement>("[data-event-close]").forEach(button => button.addEventListener("click", () => modal.remove()));
  modal.addEventListener("click", e => { if (e.target === modal) modal.remove(); });
  modal.querySelector<HTMLElement>("[data-event-close]")?.focus();
}

function reminderList() {
  if (reminders.length === 0) {
    return `<p class="empty-reminders">Henüz hatırlatma eklemediniz.</p>`;
  }

  return reminders.map((item, index) => `
    <article class="reminder-row">
      <button class="reminder-check ${item.done ? "checked" : ""}"
        data-reminder="${index}"
        aria-label="${item.done ? "Tamamlandı olarak işaretini kaldır" : "Tamamlandı olarak işaretle"}">
        ${item.done ? "✓" : ""}
      </button>
      <div class="reminder-info">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.detail)}</span>
      </div>
      <time>${escapeHtml(item.time)}</time>
      <div class="reminder-actions">
        <button class="text-button" data-edit-reminder="${index}" aria-label="${escapeHtml(item.title)} hatırlatmasını düzenle">Düzenle</button>
        <button class="text-button" data-delete-reminder="${index}" aria-label="${escapeHtml(item.title)} hatırlatmasını sil">Sil</button>
      </div>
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

      <section class="panel sensor-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">EV GÜVENLİĞİ</span>
            <h2>Yaşam alanı kontrolü</h2>
          </div>
          <span class="demo-label">ÖRNEK VERİ</span>
        </div>
        <p class="sensor-intro">Aşağıdaki durumlar arayüz prototipini göstermek için hazırlanmıştır. Gerçek sensör bağlantısı henüz yapılmamıştır.</p>
        <div class="sensor-grid">
          <article class="sensor-card">
            <span class="sensor-card-icon">⌁</span>
            <div><strong>Hareket takibi</strong><span>Hareket sensörü</span></div>
            <span class="sensor-state">Örnek</span>
          </article>
          <article class="sensor-card">
            <span class="sensor-card-icon">⌂</span>
            <div><strong>Kapı kontrolü</strong><span>Giriş sensörü</span></div>
            <span class="sensor-state">Örnek</span>
          </article>
          <article class="sensor-card">
            <span class="sensor-card-icon">☼</span>
            <div><strong>Ortam güvenliği</strong><span>Duman / gaz sensörü</span></div>
            <span class="sensor-state">Örnek</span>
          </article>
          <article class="sensor-card">
            <span class="sensor-card-icon">◉</span>
            <div><strong>Görüntü işleme</strong><span>Kamera destekli algılama</span></div>
            <span class="sensor-state">Hazırlanıyor</span>
          </article>
        </div>
        <button class="text-button sensor-link" data-page="devices">Tüm cihazları görüntüle →</button>
      </section>

      <section class="overview-grid">
        <article class="feature-card security-card">
          <div class="card-top">
            <span class="card-icon">✳</span>
            <span class="mini-label">GÜVENLİK</span>
          </div>
          <h2>Yaşam alanınız<br>takipte.</h2>
          <p>Sensör ve güvenlik modüllerinin örnek durumlarını inceleyin.</p>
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

      <section class="panel recent-events-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">GÜVENLİK VE HAREKET KAYITLARI</span>
            <h2>Son sistem olayları</h2>
          </div>
          <button class="text-button" data-page="events">Olay geçmişi →</button>
        </div>
        <span class="demo-label">ÖRNEK VERİ · GERÇEK ZAMANLI DEĞİL</span>
        <div class="event-list">${eventList()}</div>
      </section>
    `;
  }

  const profileName = yuvaSettings.profileName.trim() || "Takip edilen kişi";
  const emergencyContact = yuvaSettings.emergencyContact.trim();
  const initials = profileName.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toLocaleUpperCase("tr-TR")).join("");
  const completedReminders = reminders.filter(item => item.done).length;
  const pendingReminders = reminders.length - completedReminders;
  const importantEvents = events.filter(event => event.type === "important");
  const latestEvent = events[0];

  return `
    <section class="welcome-section family-welcome">
      <div>
        <span class="eyebrow">YAKIN TAKİP ALANI</span>
        <h1>Sevdiklerinizin<br>yanında, her an.</h1>
        <p>Evdeki güvenlik sisteminin örnek durumlarını ve son kayıtları buradan takip edebilirsiniz.</p>
      </div>
      <div class="welcome-art" aria-hidden="true">
        <div class="art-circle"></div>
        <span>♡</span>
      </div>
    </section>

    <section class="family-status-strip" aria-label="Prototip bağlantı durumu">
      <div><span class="status-dot status-dot-demo"></span><strong>Prototip görünümü</strong></div>
      <span>Canlı bağlantı henüz yapılmadı · Örnek veriler</span>
    </section>

    <section class="family-profile-panel panel">
      <div class="family-avatar" aria-hidden="true">${escapeHtml(initials || "Y")}</div>
      <div class="family-profile-copy">
        <span class="eyebrow">TAKİP EDİLEN KİŞİ</span>
        <h2>${escapeHtml(profileName)}</h2>
        <p><span class="family-inline-dot"></span> Örnek profil · Gerçek zamanlı takip aktif değil</p>
      </div>
      <div class="family-profile-meta">
        <span>SON ÖRNEK AKTİVİTE</span>
        <strong>${latestEvent.time}</strong>
        <small>${escapeHtml(latestEvent.title)}</small>
      </div>
      <button class="secondary-button family-edit-button" data-page="settings">Profili düzenle</button>
    </section>

    <section class="overview-grid family-metrics">
      <article class="metric-card">
        <span class="eyebrow">SİSTEM DURUMU</span>
        <strong class="metric-value">Demo</strong>
        <span class="metric-caption">Gerçek bağlantı bekleniyor</span>
      </article>
      <article class="metric-card">
        <span class="eyebrow">ÖRNEK OLAY KAYDI</span>
        <strong class="metric-value">${events.length}</strong>
        <span class="metric-caption">Listelenen prototip kaydı</span>
      </article>
      <article class="metric-card">
        <span class="eyebrow">CİHAZ MODÜLLERİ</span>
        <strong class="metric-value">4</strong>
        <span class="metric-caption">Arayüzde tanımlı modül</span>
      </article>
    </section>

    <section class="family-daily-grid">
      <article class="panel family-daily-summary">
        <div class="panel-heading">
          <div><span class="eyebrow">BUGÜNÜN ÖZETİ</span><h2>Günlük yaşam</h2></div>
          <span class="demo-label">ÖRNEK</span>
        </div>
        <div class="family-summary-stats">
          <div><strong>${events.filter(event => event.title === "Hareket algılandı").length}</strong><span>Hareket kaydı</span></div>
          <div><strong>${completedReminders}</strong><span>Tamamlanan hatırlatma</span></div>
          <div><strong>${pendingReminders}</strong><span>Bekleyen hatırlatma</span></div>
        </div>
        <div class="family-progress-track" role="progressbar" aria-label="Tamamlanan hatırlatmalar" aria-valuemin="0" aria-valuemax="${Math.max(reminders.length, 1)}" aria-valuenow="${completedReminders}">
          <span style="width:${reminders.length ? Math.round(completedReminders / reminders.length * 100) : 0}%"></span>
        </div>
        <p class="family-summary-note">Hatırlatma özeti bu tarayıcıdaki günlük asistan kayıtlarından oluşturulur; sağlık veya güvenlik durumu göstermez.</p>
        <button class="text-button" data-page="assistant">Hatırlatmaları görüntüle →</button>
      </article>
      <article class="panel family-contact-panel">
        <div class="panel-heading">
          <div><span class="eyebrow">İLETİŞİM</span><h2>Yakın bilgileri</h2></div>
          <span class="family-contact-icon">♡</span>
        </div>
        <strong class="family-contact-name">${emergencyContact ? escapeHtml(emergencyContact) : "Henüz kişi eklenmedi"}</strong>
        <p>${emergencyContact ? "Ayarlar bölümünde kayıtlı iletişim bilgisi." : "İletişim bilgisi eklemek için profil ayarlarını düzenleyin."}</p>
        <button class="secondary-button" data-page="settings">İletişim bilgilerini düzenle</button>
        <small>Bu prototipte gerçek arama veya bildirim gönderimi yapılmaz.</small>
      </article>
    </section>

    <section class="panel family-alert-panel">
      <div class="panel-heading">
        <div><span class="eyebrow">BİLGİLENDİRME</span><h2>Önemli durumlar</h2></div>
        <span class="demo-label">SENARYO ÖRNEKLERİ</span>
      </div>
      <div class="family-alert-list">
        ${importantEvents.length ? importantEvents.map(event => `
          <article class="family-alert-item family-alert-important">
            <span class="family-alert-icon alert-warning">!</span>
            <div><strong>${escapeHtml(event.title)}</strong><p>${escapeHtml(event.detail)} · ${event.time}</p></div>
            <span class="family-alert-tag">Örnek uyarı</span>
          </article>
        `).join("") : `
          <article class="family-alert-item">
            <span class="family-alert-icon alert-neutral">✓</span>
            <div><strong>Gösterilecek örnek uyarı yok</strong><p>Yeni senaryo kayıtları bu alanda listelenir.</p></div>
            <span class="family-alert-tag">Bilgi</span>
          </article>
        `}
      </div>
      <p class="family-alert-disclaimer">Bu uyarılar senaryo verisidir; gerçek bir risk veya sensör arızası tespit edildiği anlamına gelmez.</p>
    </section>

    <section class="panel family-activity-panel">
      <div class="panel-heading">
        <div><span class="eyebrow">GÜNLÜK AKIŞ</span><h2>Bugünkü aktiviteler</h2></div>
        <button class="text-button" data-page="events">Tüm kayıtlar →</button>
      </div>
      <div class="family-timeline">
        ${events.map(event => `
          <article class="family-timeline-item">
            <span class="family-timeline-marker ${event.type === "important" ? "is-warning" : ""}">${event.icon}</span>
            <div><strong>${escapeHtml(event.title)}</strong><p>${escapeHtml(event.detail)}</p></div>
            <time>${event.time}</time>
          </article>
        `).join("")}
      </div>
      <p class="family-summary-note">Zaman çizelgesi yalnızca ekranda tanımlı örnek olay kayıtlarını gösterir.</p>
    </section>

    <section class="panel family-events-panel">
      <div class="panel-heading">
        <div><span class="eyebrow">SİSTEM KAYITLARI</span><h2>Son olay geçmişi</h2></div>
        <button class="text-button" data-page="events">Tüm olaylar →</button>
      </div>
      <div class="event-list">${eventList()}</div>
    </section>
  `;
}


function safetyPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">${currentRole === "family" ? "YAKININIZIN GÜVENLİĞİ" : "YUVA · EV GÜVENLİĞİ"}</span>
      <h1>${currentRole === "family" ? "Yakınımın Güvenlik Takibi" : "Ev Güvenliğim"}</h1>
      <p>${currentRole === "family" ? "Yakınınızın yaşam alanına ait örnek güvenlik durumlarını ve önemli uyarıları inceleyin. Gerekli olduğunda destek için iletişime geçin." : "Ev güvenliğiyle ilgili modülleri ve temel kontrol noktalarını tek bir yerden inceleyin."}</p>
    </section>

    <section class="safety-status-banner">
      <div class="safety-status-mark">✓</div>
      <div>
        <span class="eyebrow">PROTOTİP DURUMU</span>
        <h2>Örnek görünüm hazır</h2>
        <p>Bu ekrandaki durumlar örnek veridir. Gerçek sensör bağlantısı veya acil durum doğrulaması yapılmamaktadır.</p>
      </div>
      <span class="demo-label">CANLI DEĞİL</span>
    </section>

    <section class="panel safety-sensors-panel">
      <div class="panel-heading">
        <div><span class="eyebrow">SENSÖR DURUMLARI</span><h2>${currentRole === "family" ? "Takip edilen evin sensörleri" : "Evdeki güvenlik modülleri"}</h2></div>
        <span class="demo-label">ÖRNEK VERİ</span>
      </div>
      <div class="safety-sensor-grid">
        <article class="safety-sensor-card">
          <span class="safety-sensor-icon">⌁</span>
          <div><strong>Hareket sensörü</strong><span>Hareket takibi</span></div>
          <span class="safety-state safety-state-demo">Örnek</span>
          <p>Oda içindeki hareket değişimlerini izlemek için tasarlanmıştır.</p>
        </article>
        <article class="safety-sensor-card">
          <span class="safety-sensor-icon">⌂</span>
          <div><strong>Kapı sensörü</strong><span>Giriş kontrolü</span></div>
          <span class="safety-state safety-state-demo">Örnek</span>
          <p>Giriş kapısının durumunu takip etmek için planlanmıştır.</p>
        </article>
        <article class="safety-sensor-card">
          <span class="safety-sensor-icon">☼</span>
          <div><strong>Duman ve gaz sensörü</strong><span>Ortam güvenliği</span></div>
          <span class="safety-state safety-state-pending">Hazır değil</span>
          <p>Çevresel risklerin izlenmesine yönelik modül.</p>
        </article>
        <article class="safety-sensor-card">
          <span class="safety-sensor-icon">◉</span>
          <div><strong>Görüntü işleme</strong><span>Güvenli hareket analizi</span></div>
          <span class="safety-state safety-state-pending">Hazırlanıyor</span>
          <p>Görüntü işleme entegrasyonu beklenmektedir.</p>
        </article>
      </div>
      <button class="text-button safety-device-link" data-page="devices">Cihaz ayrıntılarını görüntüle →</button>
    </section>

    <section class="safety-lower-grid">
      <article class="panel safety-help-panel">
        <span class="eyebrow">YUVA HER ZAMAN YANINIZDA</span>
        <div class="safety-help-icon">♡</div>
        <h2>${currentRole === "family" ? "Yakınım için destek" : "Desteğe mi ihtiyacınız var?"}</h2>
        <p>${currentRole === "family" ? "Yakınınızın yardım taleplerini takip edin. Bu prototipte gerçek bir bildirim alınmaz." : "İhtiyaç duyduğunuzda yardım talebi oluşturabilirsiniz. Bu prototip gerçek bir kişiye bildirim göndermez."}</p>
        <button class="primary-button" id="security-help-button" type="button">${currentRole === "family" ? "Yardım taleplerini görüntüle" : "Yardım isteği oluştur"}</button>
        <span class="small-note">Gerçek bildirim için backend entegrasyonu gerekir.</span>
      </article>

      <article class="panel safety-check-panel">
        <span class="eyebrow">${currentRole === "family" ? "YAKIN TAKİP NOTU" : "GÜNLÜK KONTROL"}</span>
        <h2>${currentRole === "family" ? "Yakınınız için kontrol notları" : "Güvenlik kontrol listesi"}</h2>
        <p>${currentRole === "family" ? "Yakınınızla görüşürken veya destek olurken kontrol edebileceğiniz temel noktalar." : "Günlük yaşam alanınızı gözden geçirirken kullanabileceğiniz basit hatırlatmalar."}</p>
        <div class="safety-check-progress" aria-live="polite">
          <span>${safetyChecks.filter(item => completedSafetyChecks[item.id]).length} / ${safetyChecks.length} tamamlandı</span>
          <div class="safety-check-progress-track"><span style="width:${safetyChecks.filter(item => completedSafetyChecks[item.id]).length / safetyChecks.length * 100}%"></span></div>
        </div>
        <label class="safety-check-row"><input type="checkbox" data-safety-check="entry" ${completedSafetyChecks.entry ? "checked" : ""}><span><strong>Giriş alanı</strong><small>Kapı çevresinin düzenli olduğundan emin olun.</small></span></label>
        <label class="safety-check-row"><input type="checkbox" data-safety-check="walkway" ${completedSafetyChecks.walkway ? "checked" : ""}><span><strong>Geçiş yolları</strong><small>Yürüme yollarında engel bulunmadığını kontrol edin.</small></span></label>
        <label class="safety-check-row"><input type="checkbox" data-safety-check="lighting" ${completedSafetyChecks.lighting ? "checked" : ""}><span><strong>Aydınlatma</strong><small>Gerekli alanların yeterince aydınlık olduğunu kontrol edin.</small></span></label>
        <span class="small-note">Bu liste yalnızca kişisel kontrol içindir; sensör veya acil durum doğrulaması yapmaz.</span>
      </article>
    </section>
  `;
}

function eventsPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">${currentRole === "family" ? "TAKİP EDİLEN KİŞİNİN KAYITLARI" : "SİSTEM KAYITLARI"}</span>
      <h1>${currentRole === "family" ? "Yakınımın Olay Kayıtları" : "Yaşam Alanı Olay Kayıtlarım"}</h1>
      <p>${currentRole === "family" ? "Takip ettiğiniz kişinin yaşam alanında oluşan olay ve bilgilendirme kayıtlarını inceleyin." : "Yaşam alanınıza ait olay ve bilgilendirme kayıtlarını inceleyin."}</p>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <div>
          <h2>${currentRole === "family" ? "Takip edilen kişinin son olayları" : "Evdeki son olaylar"}</h2>
          <p class="events-note">Bu kayıtlar arayüz prototipi için hazırlanmıştır; gerçek sensör verisi değildir.</p>
        </div>
        <span class="demo-label">ÖRNEK VERİ</span>
      </div>
      <div class="event-filter-row" role="group" aria-label="Olay türü filtresi">
        <button class="event-filter active" data-event-filter="all" aria-pressed="true">Tümü</button>
        <button class="event-filter" data-event-filter="important" aria-pressed="false">Önemli</button>
        <button class="event-filter" data-event-filter="info" aria-pressed="false">Bilgi</button>
        <button class="event-filter" data-event-filter="normal" aria-pressed="false">Normal</button>
      </div>
      <div class="event-list" id="filtered-event-list">${eventList()}</div>
      <div class="filter-empty" id="filter-empty" hidden>
        <span class="empty-events-icon">◷</span>
        <strong>Bu filtrede kayıt bulunmuyor.</strong>
        <span>Yeni bir olay oluştuğunda burada görüntülenecek.</span>
      </div>
    </section>
  `;
}

function assistantPage() {
  return `
    <section class="page-intro">
      <span class="eyebrow">${currentRole === "family" ? "YAKININIZA GÜNLÜK DESTEK" : "GÜNLÜK YAŞAM DESTEĞİ"}</span>
      <h1>${currentRole === "family" ? "Yakınımın Günlük Planı" : "Günlük Asistanım"}</h1>
      <p>${currentRole === "family" ? "Takip ettiğiniz kişinin günlük hatırlatmalarını yönetin, yeni hatırlatmalar oluşturun ve tamamlanma durumlarını takip edin." : "YUVA ile yazarak veya konuşarak iletişim kurun; günlük planınızı düzenleyin, hatırlatmalarınızı takip edin ve ihtiyaç duyduğunuzda destek isteyin."}</p>
    </section>

    ${currentRole === "family" ? `<section class="panel assistant-welcome-panel"><div class="assistant-welcome-copy"><span class="eyebrow">YAKININIZA DESTEK</span><h2>Günlük planı birlikte takip edin.</h2><p>Yakınınız için hatırlatıcı ekleyebilir, mevcut planı düzenleyebilir ve tamamlanma durumlarını işaretleyebilirsiniz. İşaretlemeler bu prototipte yalnızca bu tarayıcıda saklanır.</p></div><div class="assistant-welcome-mark" aria-hidden="true">♡</div></section>` : ""}

    ${currentRole === "resident" ? `<section class="yuva-chat-panel panel" aria-labelledby="yuva-chat-title">
      <div class="yuva-chat-heading">
        <div><span class="eyebrow">YUVA İLE KONUŞUN</span><h2 id="yuva-chat-title">Size nasıl yardımcı olabilirim?</h2>
        <p>İsterseniz yazın, isterseniz mikrofonla konuşun. Mikrofonla sorduğunuzda YUVA yanıtını hem ekranda gösterecek hem de sesli okuyacaktır. Günlük planınız, hatırlatmalarınız ve yardım ihtiyacınız için buradayız.</p></div>
        <span class="yuva-chat-mark" aria-hidden="true">♡</span>
      </div>
      <div class="yuva-chat-quick-actions" aria-label="Hızlı işlemler">
        <button type="button" class="yuva-quick-action" data-assistant-prompt="Bugünkü planımı söyle">Bugünkü planım</button>
        <button type="button" class="yuva-quick-action" data-assistant-prompt="Hatırlatma eklemek istiyorum">Hatırlatma ekle</button>
        <button type="button" class="yuva-quick-action" data-assistant-prompt="Yardım istiyorum">Yardım iste</button>
        <button type="button" class="yuva-quick-action" data-assistant-prompt="Bugün kendimi nasıl daha iyi organize edebilirim?">Günümü planla</button>
        <button type="button" class="yuva-quick-action" data-assistant-prompt="Bugünkü hatırlatmalarımı sesli olarak sırayla oku">Hatırlatmalarımı oku</button>
      </div>
      <div class="yuva-chat-messages" id="yuva-chat-messages" role="log" aria-live="polite" aria-relevant="additions">
        <div class="yuva-chat-message assistant"><strong>YUVA Asistanı</strong><p>Merhaba! Bugünkü planını öğrenebilir, hatırlatma oluşturabilir veya yardım isteyebilirsin. Sana nasıl yardımcı olayım?</p></div>
      </div>
      <form class="yuva-chat-form" id="yuva-chat-form">
        <label class="sr-only" for="yuva-chat-input">Mesajınızı yazın</label>
        <input id="yuva-chat-input" name="message" type="text" autocomplete="off" placeholder="Buraya yazabilir veya konuşabilirsiniz..." />
        <button type="button" class="yuva-mic-button" id="yuva-mic-button" aria-label="Sürekli sesli sohbeti başlat" aria-pressed="false">🎙 <span>Konuşmayı başlat</span></button>
        <button type="submit" class="primary-button">Gönder</button>
      </form>
      <div class="yuva-chat-tools">
        <button type="button" class="text-button" id="yuva-read-last">Son yanıtı seslendir</button>
        <button type="button" class="text-button" id="yuva-stop-speech">Seslendirmeyi durdur</button>
        <span id="yuva-chat-status" class="assistant-voice-status" aria-live="polite">Bir kez başlatın; konuşma bitince YUVA yeniden dinler. Kapatmak için düğmeye tekrar basın.</span>
      </div>
    </section>` : ""}

    ${currentRole === "resident" ? `<section class="assistant-tips-grid" aria-label="Günlük destek alanları">
      <article class="assistant-tip-card">
        <span class="assistant-tip-icon">◷</span>
        <h3>Günlük plan</h3>
        <p>Hatırlatmalarınızı saatlerine göre takip edin.</p>
      </article>
      <article class="assistant-tip-card">
        <span class="assistant-tip-icon">⌂</span>
        <h3>Güvenli yaşam</h3>
        <p>Evde desteğe ihtiyaç duyduğunuzda yardım isteği alanını kullanabilirsiniz.</p>
      </article>
      <article class="assistant-tip-card">
        <span class="assistant-tip-icon">♡</span>
        <h3>Yakın desteği</h3>
        <p>Gerçek bildirim ve yakınlara ulaşma özellikleri backend bağlantısıyla etkinleşecektir.</p>
      </article>
    </section>` : ""}

    <section class="panel assistant-reminders-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">${currentRole === "family" ? "YAKININIZIN GÜNLÜK PLANI" : "KİŞİSEL GÜNLÜK PLAN"}</span>
          <h2>${currentRole === "family" ? "Hatırlatmaları yönetin" : "Hatırlatmalarınız"}</h2>
        </div>
        <span class="demo-label">BU CİHAZDA KAYITLI</span>
      </div>
      <p class="assistant-reminder-note">${currentRole === "family" ? "Bu prototipte hatırlatmaları yakınınız adına ekleyebilir, düzenleyebilir ve tamamlandı olarak işaretleyebilirsiniz. Değişiklikler yalnızca bu tarayıcıda saklanır." : "Hatırlatmalar bu tarayıcıda saklanır; henüz başka cihazlarla senkronize edilmez."}</p>
      <div class="reminder-list">${reminderList()}</div>
      <button class="primary-button" id="add-reminder">${currentRole === "family" ? "+ Yakınım için hatırlatma ekle" : "+ Yeni hatırlatma"}</button>
    </section>
  `;
}

let lastAssistantReply = "Merhaba! Bugünkü planını öğrenebilir, hatırlatma oluşturabilir veya yardım isteyebilirsin.";
let speakNextAssistantReply = false;

function addAssistantMessage(message: string, sender: "user" | "assistant"): void {
  const list = document.querySelector<HTMLElement>("#yuva-chat-messages");
  if (!list) return;
  const bubble = document.createElement("div");
  bubble.className = `yuva-chat-message ${sender}`;
  const heading = document.createElement("strong");
  heading.textContent = sender === "user" ? "Siz" : "YUVA Asistanı";
  const body = document.createElement("p");
  body.textContent = message;
  bubble.append(heading, body);
  list.appendChild(bubble);
  list.scrollTop = list.scrollHeight;
}

type AssistantChatMessage = { role: "user" | "assistant"; content: string };
const assistantConversation: AssistantChatMessage[] = [];

function localAssistantReply(message: string): string {
  const text = message.toLocaleLowerCase("tr-TR").replace(/[.,!?;:]/g, " ");
  const has = (...words: string[]) => words.some(word => text.includes(word));

  if (has("merhaba", "selam", "günaydın", "iyi akşamlar", "iyi geceler")) {
    return "Merhaba! Bugün nasıl hissediyorsun? İstersen günlük planına bakabilir, bir hatırlatma oluşturabilir ya da benimle sohbet edebilirsin.";
  }
  if (has("teşekkür", "sağ ol", "sağol")) {
    return "Rica ederim. Yardımcı olabildiysem ne mutlu. Başka bir konuda desteğe ihtiyacın var mı?";
  }
  if (has("bugün", "plan", "program", "hatırlatıcı", "hatırlatma", "yapmam gereken")) {
    if (has("ekle", "oluştur", "kur", "yeni")) {
      openReminderModal();
      return "Elbette. Hatırlatma oluşturma penceresini açtım. Başlık ve saat bilgilerini girerek kaydedebilirsin.";
    }
    if (!reminders.length) return "Şu anda kayıtlı bir hatırlatman görünmüyor. İstersen senin için yeni bir hatırlatma oluşturalım.";
    const pending = reminders.filter(item => !item.done);
    const completed = reminders.filter(item => item.done);
    const details = pending.slice(0, 5).map(item => `${item.time} — ${item.title}`).join(". ");
    return `Bugün toplam ${reminders.length} hatırlatıcın var. ${completed.length} tanesi tamamlanmış, ${pending.length} tanesi bekliyor.${details ? ` Bekleyen hatırlatmaların: ${details}.` : " Bekleyen hatırlatman kalmamış."}`;
  }
  if (has("yardım", "yardim", "destek", "yakınıma haber", "yakınımı ara", "yardım et", "ara")) {
    openHelpModal();
    return yuvaSettings.emergencyPhone.trim()
      ? `${yuvaSettings.emergencyContact || "Kayıtlı yakınınız"} için arama onayını açtım. Onay verdiğinizde telefonunuzun arama ekranı açılacak.`
      : "Önce Ayarlar bölümünden yakınının adını ve telefon numarasını kaydetmeliyiz. Ardından buradan arayabilirsin.";
  }
  if (has("anlamadım", "anlamadim", "tekrar", "daha basit", "yavaş anlat", "yavas anlat")) {
    return "Tabii. Daha sade anlatayım. Bana günlük planını sorabilir, hatırlatma oluşturabilir veya yardım talebi hazırlayabilirsin. İstersen söylediklerimi sesli de dinleyebilirsin.";
  }
  if (has("nasılsın", "nasilsin", "ne yapıyorsun", "ne yapiyorsun")) {
    return "Ben YUVA Asistanı. Günlük işlerini düzenlemene, hatırlatmalarını takip etmene ve ihtiyaç duyduğunda yardım talebi hazırlamana destek olmak için buradayım.";
  }
  if (has("güvende miyim", "guvende miyim", "güvenlik", "guvenlik", "sensör", "sensor", "kapı", "kapi")) {
    return "Güvenlik Merkezi'nden cihaz ve olay durumlarını inceleyebilirsin. Şu an gösterilen sensör bilgileri demo verisidir; gerçek bir güvenlik doğrulaması değildir. Acil bir tehlike varsa uygulamayı beklemeden yakındaki güvendiğin birinden veya yerel acil destek hizmetlerinden yardım al.";
  }
  if (has("cihaz", "bağlantı", "baglanti", "çalışıyor", "calisiyor")) {
    return "Cihazlarının listesine Cihazlarım sayfasından ulaşabilirsin. Bu prototipte bağlantı durumları örnek olarak gösterilir; gerçek sensör bağlantısı henüz yapılmadı.";
  }
  if (has("sıkıldım", "sikildim", "sohbet", "konuşalım", "konusalim")) {
    return "Tabii, biraz sohbet edebiliriz. Bugün seni mutlu eden küçük bir şey oldu mu?";
  }
  return "Seni dinliyorum. Bunu biraz daha anlatabilir misin? Günlük planın, hatırlatmaların, ev güvenliği veya yardım talebi konusunda hemen destek olabilirim. Yapay zekâ servisi bağlandığında daha geniş kapsamlı ve bağlama duyarlı sohbet de etkinleşecek.";
}

async function requestAssistantReply(message: string): Promise<string> {
  // API adresi Vite ortam değişkeninden gelir. Gizli anahtarlar hiçbir zaman tarayıcıya konulmamalıdır.
  const apiUrl = (import.meta as any).env?.VITE_YUVA_ASSISTANT_API_URL as string | undefined;
  if (!apiUrl) return localAssistantReply(message);

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      conversation: assistantConversation.slice(-12),
      role: currentRole,
      language: yuvaSettings.language,
      context: {
        reminders: reminders.map(item => ({ time: item.time, title: item.title, done: item.done }))
      }
    })
  });
  if (!response.ok) throw new Error(`Asistan servisi yanıt vermedi (${response.status}).`);
  const data = await response.json() as { reply?: string; message?: string };
  const reply = data.reply ?? data.message;
  if (typeof reply !== "string" || !reply.trim()) throw new Error("Asistan servisinden geçerli bir yanıt alınamadı.");
  return reply.trim();
}

async function handleAssistantPrompt(message: string): Promise<void> {
  const clean = message.trim();
  if (!clean) return;
  assistantProcessing = true;
  addAssistantMessage(clean, "user");
  assistantConversation.push({ role: "user", content: clean });

  const status = document.querySelector<HTMLElement>("#yuva-chat-status");
  const submit = document.querySelector<HTMLButtonElement>("#yuva-chat-form button[type='submit']");
  if (status) status.textContent = "YUVA düşünüyor...";
  if (submit) submit.disabled = true;

  try {
    lastAssistantReply = await requestAssistantReply(clean);
  } catch {
    lastAssistantReply = localAssistantReply(clean);
    if (status) status.textContent = "Bağlantı kurulamadı; yerel yardımcı yanıtı gösteriliyor.";
  }

  assistantConversation.push({ role: "assistant", content: lastAssistantReply });
  addAssistantMessage(lastAssistantReply, "assistant");
  assistantProcessing = false;
  if (speakNextAssistantReply) {
    speakNextAssistantReply = false;
    speakAssistantReply();
  } else if (status && status.textContent === "YUVA düşünüyor...") {
    status.textContent = "Yanıt hazır.";
  }
  if (submit) submit.disabled = false;
  if (continuousVoiceActive && !assistantSpeaking && !speakNextAssistantReply) beginContinuousRecognition();
}

let continuousVoiceActive = false;
let assistantSpeaking = false;
let assistantProcessing = false;
let voiceRecognition: any = null;
let restartingRecognition = false;

function updateVoiceButton(): void {
  const mic = document.querySelector<HTMLButtonElement>("#yuva-mic-button");
  if (!mic) return;
  mic.setAttribute("aria-pressed", String(continuousVoiceActive));
  mic.setAttribute("aria-label", continuousVoiceActive ? "Sürekli sesli sohbeti kapat" : "Sürekli sesli sohbeti başlat");
  const label = mic.querySelector("span");
  if (label) label.textContent = continuousVoiceActive ? "Konuşmayı kapat" : "Konuşmayı başlat";
  mic.classList.toggle("is-listening", continuousVoiceActive);
}

function chooseAssistantVoice(utterance: SpeechSynthesisUtterance): void {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  const languagePrefix = yuvaSettings.language === "en" ? "en" : "tr";
  const languageVoices = voices.filter(voice => voice.lang.toLowerCase().startsWith(languagePrefix));
  const pool = languageVoices.length ? languageVoices : voices;
  const femaleHints = /female|woman| kadın|seda|yelda|filiz|female|zira|samantha|victoria|karen|susan|eva|anna/i;
  const maleHints = /male|man| erkek|ahmet|mehmet|ali|burak|david|mark|daniel|alex|tom/i;
  const matcher = yuvaSettings.assistantVoice === "male" ? maleHints : femaleHints;
  const selected = pool.find(voice => matcher.test(`${voice.name} ${voice.voiceURI}`));
  if (selected) utterance.voice = selected;
}

function speakAssistantReply(): void {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    showToast("Tarayıcınız sesli yanıt özelliğini desteklemiyor.", true);
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(lastAssistantReply);
  utterance.lang = yuvaSettings.language === "en" ? "en-US" : "tr-TR";
  utterance.rate = 0.9;
  chooseAssistantVoice(utterance);
  const status = document.querySelector<HTMLElement>("#yuva-chat-status");
  utterance.onstart = () => {
    assistantSpeaking = true;
    // Doğal sohbet modunda mikrofon açık kalır; kullanıcı araya girebilir.
    if (continuousVoiceActive) beginContinuousRecognition();
    if (status) status.textContent = continuousVoiceActive
      ? "YUVA konuşuyor. Araya girip yeni bir şey söyleyebilirsiniz."
      : "YUVA yanıtını sesli okuyor...";
  };
  utterance.onend = () => {
    assistantSpeaking = false;
    if (status) status.textContent = continuousVoiceActive ? "Dinliyorum... Konuşabilirsiniz." : "Sesli yanıt tamamlandı.";
    if (continuousVoiceActive) beginContinuousRecognition();
  };
  utterance.onerror = () => {
    assistantSpeaking = false;
    if (status) status.textContent = "Sesli yanıt verilemedi. Metni ekrandan okuyabilirsiniz.";
    if (continuousVoiceActive) beginContinuousRecognition();
  };
  window.speechSynthesis.speak(utterance);
}

function beginContinuousRecognition(): void {
  if (!continuousVoiceActive || assistantProcessing || restartingRecognition) return;
  const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) return;
  if (!voiceRecognition) {
    voiceRecognition = new SpeechRecognitionCtor();
    voiceRecognition.lang = yuvaSettings.language === "en" ? "en-US" : "tr-TR";
    voiceRecognition.interimResults = true;
    voiceRecognition.maxAlternatives = 1;
    voiceRecognition.continuous = false;
    voiceRecognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex ?? 0; i < (event.results?.length ?? 0); i++) {
        const result = event.results[i];
        const part = result?.[0]?.transcript ?? "";
        if (result?.isFinal) finalTranscript += part;
        else interimTranscript += part;
      }
      // İlk anlamlı ara sonuçta konuşmayı kes; son sonucu beklerken mikrofon dinlemeyi sürdürür.
      if (assistantSpeaking && interimTranscript.trim().length >= 2) {
        window.speechSynthesis.cancel();
        assistantSpeaking = false;
        const status = document.querySelector<HTMLElement>("#yuva-chat-status");
        if (status) status.textContent = "Sizi dinliyorum...";
      }
      if (finalTranscript.trim()) {
        const transcript = finalTranscript.trim();
        const input = document.querySelector<HTMLInputElement>("#yuva-chat-input");
        if (input) input.value = transcript;
        speakNextAssistantReply = true;
        assistantProcessing = true;
        handleAssistantPrompt(transcript);
      }
    };
    voiceRecognition.onerror = (event: any) => {
      const status = document.querySelector<HTMLElement>("#yuva-chat-status");
      if (event?.error === "not-allowed" || event?.error === "service-not-allowed") {
        continuousVoiceActive = false;
        updateVoiceButton();
        if (status) status.textContent = "Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofon iznini açabilirsiniz.";
      } else if (status && continuousVoiceActive) {
        status.textContent = "Ses algılanamadı; yeniden dinlemeye hazırlanıyorum.";
      }
    };
    voiceRecognition.onend = () => {
      restartingRecognition = false;
      if (continuousVoiceActive && !assistantProcessing) {
        window.setTimeout(() => beginContinuousRecognition(), 250);
      }
    };
  }
  try {
    restartingRecognition = true;
    voiceRecognition.lang = yuvaSettings.language === "en" ? "en-US" : "tr-TR";
    voiceRecognition.start();
    const status = document.querySelector<HTMLElement>("#yuva-chat-status");
    if (status) status.textContent = assistantSpeaking
      ? "YUVA konuşuyor. Araya girip yeni bir şey söyleyebilirsiniz."
      : "Dinliyorum... Konuşabilirsiniz.";
  } catch {
    restartingRecognition = false;
    // Recognition zaten çalışıyorsa ikinci kez başlatma girişimini yok say.
  }
}

function startAssistantVoiceInput(): void {
  const status = document.querySelector<HTMLElement>("#yuva-chat-status");
  const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) {
    if (status) status.textContent = "Tarayıcınız sürekli sesli sohbeti desteklemiyor. Mesajınızı yazarak devam edebilirsiniz.";
    return;
  }
  continuousVoiceActive = !continuousVoiceActive;
  updateVoiceButton();
  if (continuousVoiceActive) {
    beginContinuousRecognition();
  } else {
    try { voiceRecognition?.abort(); } catch { /* Dinleme zaten durmuş olabilir. */ }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    assistantSpeaking = false;
    assistantProcessing = false;
    if (status) status.textContent = "Sesli sohbet kapatıldı. İsterseniz yazarak devam edebilirsiniz.";
  }
}

function devicesPage() {
  const devices = [
    { id: "motion", icon: "⌁", name: "Hareket sensörü", summary: "Hareket verisi", status: "Bağlı", detail: "Hareket algılama", purpose: "Yaşam alanındaki hareket değişimlerini algılayarak günlük güvenlik takibine yardımcı olur.", note: "Gerçek sensör bağlantısı henüz yapılmadı. Bu satır arayüz prototipini göstermek için örnek durum kullanır." },
    { id: "door", icon: "⌂", name: "Kapı sensörü", summary: "Giriş kontrolü", status: "Bağlı", detail: "Kapı ve giriş takibi", purpose: "Giriş kapısının açık veya kapalı olma durumunun izlenmesi için tasarlanmıştır.", note: "Gösterilen bağlantı durumu örnektir; gerçek kapı sensöründen veri alınmamaktadır." },
    { id: "environment", icon: "☼", name: "Çevresel sensör", summary: "Duman ve gaz takibi · Demo", status: "Örnek", detail: "Ortam güvenliği", purpose: "Duman ve gaz gibi çevresel risklerin izlenmesine yönelik modüldür.", note: "Bu modül şu anda demo olarak gösterilir. Gerçek ölçüm veya alarm üretmez." },
    { id: "camera", icon: "◉", name: "Kamera / görüntü işleme", summary: "Güvenli hareket analizi · Entegrasyon bekliyor", status: "Hazırlanıyor", detail: "Görüntü işleme", purpose: "Güvenli hareket analizi için planlanan görüntü işleme modülüdür.", note: "Entegrasyon bekliyor. Kamera açılmaz, görüntü kaydedilmez veya analiz yapılmaz." }
  ];

  return `
    <section class="page-intro">
      <span class="eyebrow">${currentRole === "family" ? "TAKİP EDİLEN YAŞAM ALANI" : "AKILLI YAŞAM SİSTEMİ"}</span>
      <h1>${currentRole === "family" ? "Takip Edilen Cihazlar" : "Cihazlarım"}</h1>
      <p>${currentRole === "family" ? "Yakınınızın yaşam alanındaki cihazların örnek bağlantı durumlarını görüntüleyin." : "Yaşam alanınızdaki cihazların bağlantı durumlarını görüntüleyin."}</p>
    </section>
    <section class="panel">
      <div class="panel-heading">
        <h2>${currentRole === "family" ? "Takip edilen evin cihazları" : "Evde kullandığınız cihazlar"}</h2>
        <span class="demo-label">SİMÜLASYON</span>
      </div>
      <div class="device-list">
        ${devices.map(device => `
          <button type="button" class="device-row device-row-button" data-device-details="${device.id}" aria-label="${device.name} detaylarını görüntüle">
            <span class="device-icon" aria-hidden="true">${device.icon}</span>
            <span class="device-info">
              <strong>${device.name}</strong>
              <span>${device.summary}</span>
            </span>
            <span class="device-status ${device.status === "Örnek" ? "device-status-demo" : device.status === "Hazırlanıyor" ? "device-status-pending" : ""}">${device.status}</span>
            <span class="device-row-arrow" aria-hidden="true">›</span>
          </button>
        `).join("")}
      </div>
      <p class="device-list-hint">Cihazın görevini ve prototip durumunu görmek için bir satıra dokunun.</p>
    </section>
  `;
}

function openDeviceDetails(deviceId: string): void {
  const devices: Record<string, { name: string; icon: string; status: string; detail: string; purpose: string; note: string }> = {
    motion: { name: "Hareket sensörü", icon: "⌁", status: "Bağlı", detail: "Hareket algılama", purpose: "Yaşam alanındaki hareket değişimlerini algılayarak günlük güvenlik takibine yardımcı olur.", note: "Gerçek sensör bağlantısı henüz yapılmadı. Bu ekran arayüz prototipini göstermek için örnek durum kullanır." },
    door: { name: "Kapı sensörü", icon: "⌂", status: "Bağlı", detail: "Kapı ve giriş takibi", purpose: "Giriş kapısının açık veya kapalı olma durumunun izlenmesi için tasarlanmıştır.", note: "Gösterilen bağlantı durumu örnektir; gerçek kapı sensöründen veri alınmamaktadır." },
    environment: { name: "Çevresel sensör", icon: "☼", status: "Örnek", detail: "Ortam güvenliği", purpose: "Duman ve gaz gibi çevresel risklerin izlenmesine yönelik modüldür.", note: "Bu modül şu anda demo olarak gösterilir. Gerçek ölçüm veya alarm üretmez." },
    camera: { name: "Kamera / görüntü işleme", icon: "◉", status: "Hazırlanıyor", detail: "Görüntü işleme", purpose: "Güvenli hareket analizi için planlanan görüntü işleme modülüdür.", note: "Entegrasyon bekliyor. Kamera açılmaz, görüntü kaydedilmez veya analiz yapılmaz." }
  };
  const device = devices[deviceId];
  if (!device) return;
  closeReminderModal();
  const modal = document.createElement("div");
  modal.id = "reminder-modal";
  modal.className = "yuva-modal-backdrop";
  modal.innerHTML = translateMarkup(`
    <section class="yuva-modal device-detail-modal" role="dialog" aria-modal="true" aria-labelledby="device-detail-title">
      <div class="yuva-modal-heading">
        <span class="yuva-modal-icon">${device.icon}</span>
        <button type="button" class="yuva-modal-close" data-device-close aria-label="Pencereyi kapat">×</button>
      </div>
      <h2 id="device-detail-title">${device.name}</h2>
      <p class="yuva-modal-description">${device.detail}</p>
      <div class="device-detail-status"><span>Durum</span><strong>${device.status}</strong></div>
      <div class="device-detail-block"><span>Ne işe yarar?</span><p>${device.purpose}</p></div>
      <div class="device-detail-note"><strong>Prototip bilgisi</strong><p>${device.note}</p></div>
      <div class="yuva-modal-actions"><button type="button" class="yuva-button-primary" data-device-close>Kapat</button></div>
    </section>
  `);
  document.body.appendChild(modal);
  modal.querySelectorAll<HTMLElement>("[data-device-close]").forEach(button => button.addEventListener("click", closeReminderModal));
  modal.addEventListener("click", event => { if (event.target === modal) closeReminderModal(); });
  const onEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") { closeReminderModal(); document.removeEventListener("keydown", onEscape); }
  };
  document.addEventListener("keydown", onEscape);
  modal.querySelector<HTMLElement>("[data-device-close]")?.focus();
}

function settingsPage() {
  if (currentRole === "family") {
    return `
      <section class="page-intro">
        <span class="eyebrow">YAKIN TAKİP TERCİHLERİ</span>
        <h1>Takip ve Bildirim Ayarları</h1>
        <p>Takip ettiğiniz kişiyle ilgili hangi prototip uyarılarını görmek istediğinizi ve iletişim bilgilerinizi düzenleyin.</p>
      </section>
      <div class="settings-layout">
        <section class="panel settings-section">
          <div class="settings-section-heading"><span class="settings-section-icon">♡</span><div><h2>Yakın iletişim bilgileri</h2><p>Takip sırasında kullanılacak iletişim bilgisi.</p></div></div>
          <div class="settings-fields">
            <label class="settings-field" for="settings-profile-name"><span>Takip edilen kişinin adı</span><input id="settings-profile-name" type="text" maxlength="60" placeholder="Kişinin adını girin" value="${escapeHtml(yuvaSettings.profileName)}"></label>
            <label class="settings-field" for="settings-emergency-contact"><span>Yakının adı</span><input id="settings-emergency-contact" type="text" maxlength="80" placeholder="Ad soyad" value="${escapeHtml(yuvaSettings.emergencyContact)}"></label>
            <label class="settings-field" for="settings-emergency-relation"><span>Yakınlık derecesi</span><input id="settings-emergency-relation" type="text" maxlength="40" placeholder="Örn. Kızı, oğlu, kardeşi" value="${escapeHtml(yuvaSettings.emergencyRelation)}"></label>
            <label class="settings-field" for="settings-emergency-phone"><span>Telefon numarası</span><input id="settings-emergency-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="05XX XXX XX XX" value="${escapeHtml(yuvaSettings.emergencyPhone)}"><small>Numara bu tarayıcıda saklanır. Arama yalnızca sizin onayınızla başlatılır.</small></label>
          </div>
        </section>
        <section class="panel settings-section">
          <div class="settings-section-heading"><span class="settings-section-icon">♧</span><div><h2>Takip bildirimleri</h2><p>Örnek olay türlerine ilişkin tercihlerinizi belirleyin.</p></div></div>
          <div class="settings-options">
            <label class="setting-row"><span><strong>Hareket kayıtları</strong><small>Hareket sensörü senaryoları.</small></span><input type="checkbox" data-setting="notifyMovement" ${yuvaSettings.notifyMovement ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Kapı ve giriş olayları</strong><small>Giriş sensörü senaryoları.</small></span><input type="checkbox" data-setting="notifyDoor" ${yuvaSettings.notifyDoor ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Cihaz bağlantı uyarıları</strong><small>Cihazların örnek bağlantı durumu.</small></span><input type="checkbox" data-setting="notifyDevice" ${yuvaSettings.notifyDevice ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Hatırlatma güncellemeleri</strong><small>Yakınınızın günlük planındaki değişiklikler.</small></span><input type="checkbox" data-setting="notifyReminders" ${yuvaSettings.notifyReminders ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Sesli geri bildirim</strong><small>Arayüzün desteklediği sesli geri bildirimler.</small></span><input type="checkbox" data-setting="soundEnabled" ${yuvaSettings.soundEnabled ? "checked" : ""}></label>
          </div>
          <p class="settings-footnote">Tercihler bu tarayıcıda saklanır. Gerçek telefon bildirimi backend entegrasyonundan sonra etkinleşir.</p>
        </section>
        <section class="panel settings-section">
          <div class="settings-section-heading"><span class="settings-section-icon">◇</span><div><h2>Gizlilik ve yetki bilgilendirmesi</h2><p>Takip erişimi ve veri paylaşımı hakkında.</p></div></div>
          <p class="settings-footnote">Bu prototip gerçek kullanıcı hesabı veya yetki kontrolü yapmaz. Yakınınız adına işlem yapma yetkisi, hesap bağlantısı ve veri paylaşımı backend aşamasında güvenli biçimde tanımlanmalıdır.</p>
        </section>
        <section class="panel settings-section">
          <div class="settings-section-heading"><span class="settings-section-icon">◉</span><div><h2>Erişilebilirlik</h2><p>Yakın Takip arayüzünü ihtiyaçlarınıza göre uyarlayın.</p></div></div>
          <div class="settings-options">
            <label class="setting-row"><span><strong>Büyük yazı görünümü</strong><small>Tüm ekranı daha rahat okunabilir hâle getirir.</small></span><input type="checkbox" id="large-text" ${largeTextEnabled ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Yüksek kontrast</strong><small>Metin ve arka plan arasındaki farkı artırır.</small></span><input type="checkbox" id="high-contrast" ${highContrastEnabled ? "checked" : ""}></label>
            <label class="setting-row"><span><strong>Hareketleri azalt</strong><small>Arayüz animasyonlarını azaltır.</small></span><input type="checkbox" data-setting="reducedMotion" ${yuvaSettings.reducedMotion ? "checked" : ""}></label>
          </div>
        </section>
        <section class="panel settings-section">
          <div class="settings-section-heading"><span class="settings-section-icon">⌘</span><div><h2>Uygulama tercihleri</h2><p>Görüntüleme biçimini seçin.</p></div></div>
          <div class="settings-fields settings-fields-inline">
            <label class="settings-field" for="settings-language"><span>Dil</span><select id="settings-language"><option value="tr" ${yuvaSettings.language === "tr" ? "selected" : ""}>Türkçe</option><option value="en" ${yuvaSettings.language === "en" ? "selected" : ""}>English</option></select></label>
            <label class="settings-field" for="settings-time-format"><span>Saat biçimi</span><select id="settings-time-format"><option value="24" ${yuvaSettings.timeFormat === "24" ? "selected" : ""}>24 saat</option><option value="12" ${yuvaSettings.timeFormat === "12" ? "selected" : ""}>12 saat</option></select></label>
            <label class="settings-field" for="settings-assistant-voice"><span>YUVA ses tercihi</span><select id="settings-assistant-voice"><option value="female" ${yuvaSettings.assistantVoice === "female" ? "selected" : ""}>Kadın sesi</option><option value="male" ${yuvaSettings.assistantVoice === "male" ? "selected" : ""}>Erkek sesi</option></select><small>Cihazınızda bulunan uygun seslerden biri kullanılır.</small></label>
          </div>
          <div class="settings-about"><strong>YUVA · Prototip 1.0</strong><span>Engelsiz ve Güvenli Akıllı Yaşam Ekosistemi</span></div>
        </section>
        <div class="settings-save-row"><p id="settings-status" role="status" aria-live="polite">Değişikliklerinizi kaydetmeyi unutmayın.</p><button type="button" class="primary-button" id="save-settings">Ayarları kaydet</button></div>
      </div>
    `;
  }
  return `
    <section class="page-intro"><span class="eyebrow">KİŞİSEL KULLANIM</span><h1>Kişisel Ayarlarım</h1><p>YUVA arayüzünü, erişilebilirlik seçeneklerini ve kişisel tercihlerinizi düzenleyin.</p></section>
    <div class="settings-layout">
      <section class="panel settings-section"><div class="settings-section-heading"><span class="settings-section-icon">♡</span><div><h2>Kullanıcı ve profil</h2><p>Profil ve acil durumda ulaşılacak kişi bilgileri.</p></div></div><div class="settings-fields">
        <label class="settings-field" for="settings-profile-name"><span>Görünen ad</span><input id="settings-profile-name" type="text" maxlength="60" placeholder="Adınızı girin" value="${escapeHtml(yuvaSettings.profileName)}"></label>
        <label class="settings-field" for="settings-emergency-contact"><span>Yakının adı</span><input id="settings-emergency-contact" type="text" maxlength="80" placeholder="Ad soyad" value="${escapeHtml(yuvaSettings.emergencyContact)}"></label>
        <label class="settings-field" for="settings-emergency-relation"><span>Yakınlık derecesi</span><input id="settings-emergency-relation" type="text" maxlength="40" placeholder="Örn. Kızı, oğlu, kardeşi" value="${escapeHtml(yuvaSettings.emergencyRelation)}"></label>
        <label class="settings-field" for="settings-emergency-phone"><span>Telefon numarası</span><input id="settings-emergency-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="05XX XXX XX XX" value="${escapeHtml(yuvaSettings.emergencyPhone)}"><small>Numara bu tarayıcıda saklanır. Arama yalnızca sizin onayınızla başlatılır.</small></label>
      </div></section>
      <section class="panel settings-section"><div class="settings-section-heading"><span class="settings-section-icon">◉</span><div><h2>Erişilebilirlik</h2><p>Arayüzü ihtiyaçlarınıza göre uyarlayın.</p></div></div><div class="settings-options">
        <label class="setting-row"><span><strong>Büyük yazı görünümü</strong><small>Metinleri daha rahat okunabilir hâle getirir.</small></span><input type="checkbox" id="large-text" ${largeTextEnabled ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Yüksek kontrast</strong><small>Metin ve arka plan arasındaki farkı artırır.</small></span><input type="checkbox" id="high-contrast" ${highContrastEnabled ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Sesli yönlendirme tercihi</strong><small>Günlük asistanın sesli yönlendirmesini tercih et.</small></span><input type="checkbox" data-setting="voiceGuidance" ${yuvaSettings.voiceGuidance ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Hareketleri azalt</strong><small>Arayüz animasyonlarını azaltır.</small></span><input type="checkbox" data-setting="reducedMotion" ${yuvaSettings.reducedMotion ? "checked" : ""}></label>
      </div></section>
      <section class="panel settings-section"><div class="settings-section-heading"><span class="settings-section-icon">♧</span><div><h2>Bildirim tercihleri</h2><p>Hangi olaylarla ilgili bilgilendirme istediğinizi belirleyin.</p></div></div><div class="settings-options">
        <label class="setting-row"><span><strong>Hareket algılama</strong><small>Hareket sensörü olayları.</small></span><input type="checkbox" data-setting="notifyMovement" ${yuvaSettings.notifyMovement ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Kapı ve giriş durumu</strong><small>Kapı sensöründeki değişiklikler.</small></span><input type="checkbox" data-setting="notifyDoor" ${yuvaSettings.notifyDoor ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Cihaz bağlantı durumu</strong><small>Bir cihaz çevrim dışı kaldığında.</small></span><input type="checkbox" data-setting="notifyDevice" ${yuvaSettings.notifyDevice ? "checked" : ""}></label>
        <label class="setting-row"><span><strong>Günlük hatırlatmalar</strong><small>Oluşturduğunuz hatırlatmalar.</small></span><input type="checkbox" data-setting="notifyReminders" ${yuvaSettings.notifyReminders ? "checked" : ""}></label>
      </div><p class="settings-footnote">Gerçek telefon bildirimi ve sensör uyarıları backend entegrasyonundan sonra etkinleşir.</p></section>
      <section class="panel settings-section"><div class="settings-section-heading"><span class="settings-section-icon">⌂</span><div><h2>Ev ve cihaz modülleri</h2><p>Prototipte tanımlı donanım modülleri.</p></div></div><div class="settings-info-list"><div><strong>Hareket sensörü</strong><span>Gerçek bağlantı bekleniyor</span></div><div><strong>Kapı sensörü</strong><span>Gerçek bağlantı bekleniyor</span></div><div><strong>Çevresel sensör</strong><span>Duman / gaz · Entegrasyon bekleniyor</span></div><div><strong>Kamera ve görüntü işleme</strong><span>Entegrasyon bekleniyor</span></div></div></section>
      <section class="panel settings-section"><div class="settings-section-heading"><span class="settings-section-icon">⌘</span><div><h2>Uygulama tercihleri</h2><p>Görüntüleme biçimini seçin.</p></div></div><div class="settings-fields settings-fields-inline">
        <label class="settings-field" for="settings-language"><span>Dil</span><select id="settings-language"><option value="tr" ${yuvaSettings.language === "tr" ? "selected" : ""}>Türkçe</option><option value="en" ${yuvaSettings.language === "en" ? "selected" : ""}>English</option></select></label>
        <label class="settings-field" for="settings-time-format"><span>Saat biçimi</span><select id="settings-time-format"><option value="24" ${yuvaSettings.timeFormat === "24" ? "selected" : ""}>24 saat</option><option value="12" ${yuvaSettings.timeFormat === "12" ? "selected" : ""}>12 saat</option></select></label>
            <label class="settings-field" for="settings-assistant-voice"><span>YUVA ses tercihi</span><select id="settings-assistant-voice"><option value="female" ${yuvaSettings.assistantVoice === "female" ? "selected" : ""}>Kadın sesi</option><option value="male" ${yuvaSettings.assistantVoice === "male" ? "selected" : ""}>Erkek sesi</option></select><small>Cihazınızda bulunan uygun seslerden biri kullanılır.</small></label>
      </div><div class="settings-about"><strong>YUVA · Prototip 1.0</strong><span>Engelsiz ve Güvenli Akıllı Yaşam Ekosistemi</span></div></section>
      <div class="settings-save-row"><p id="settings-status" role="status" aria-live="polite">Değişikliklerinizi kaydetmeyi unutmayın.</p><button type="button" class="primary-button" id="save-settings">Ayarları kaydet</button></div>
    </div>
  `;
}

function pageContent() {
  if (currentPage === "home") return dashboardPage();
  if (currentPage === "safety") return safetyPage();
  if (currentPage === "events") return eventsPage();
  if (currentPage === "assistant") return assistantPage();
  if (currentPage === "devices") return devicesPage();
  return settingsPage();
}

function render() {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  document.documentElement.lang = yuvaSettings.language === "en" ? "en" : "tr";
  document.body.classList.toggle("large-text", largeTextEnabled);
  document.body.classList.toggle("high-contrast", highContrastEnabled);
  document.body.classList.toggle("reduced-motion", yuvaSettings.reducedMotion);
  document.documentElement.style.setProperty("--yuva-font-scale", String(yuvaFontScale));


  app.innerHTML = translateMarkup(`
    <div class="app-shell">
      <aside class="sidebar">
        <a href="#" class="brand" data-page="home">
          <span class="brand-symbol">y.</span>
          <span>yuva<span class="brand-dot">.</span>
            <small>AKILLI YAŞAM</small>
          </span>
        </a>
        <button type="button" class="mobile-menu-toggle" id="mobile-menu-toggle"
          aria-expanded="false" aria-controls="mobile-navigation" aria-label="Menüyü aç">
          <span></span><span></span><span></span>
        </button>

        <div class="role-switch">
          <span class="eyebrow">GÖRÜNÜMÜNÜZ</span>
          <select id="role-select" aria-label="Kullanıcı görünümü">
            <option value="resident" ${currentRole === "resident" ? "selected" : ""}>Bireysel Takip</option>
            <option value="family" ${currentRole === "family" ? "selected" : ""}>Yakın Takip</option>
          </select>
          <p class="role-description">${currentRole === "resident" ? "Kendi yaşam alanınızı yönetin." : "Yakınınızın yaşamını takip edin ve destek olun."}</p>
        </div>

        <span class="nav-heading">MENÜ</span>
        <nav class="main-nav" id="mobile-navigation" aria-label="Ana menü">
          ${navItems.map(item => `
            <button class="nav-item ${currentPage === item.id ? "active" : ""}"
              data-page="${item.id}" ${currentPage === item.id ? 'aria-current="page"' : ""}>
              <span class="nav-icon">${item.icon}</span>
              ${currentRole === "family" ? item.family : item.resident}
            </button>
          `).join("")}
        </nav>

        <div class="sidebar-bottom">
          <div class="sidebar-message">
            <span>♡</span>
            <p>Her an yanınızda,<br>her zaman güvende.</p>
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
  `);

  bindEvents();
}

function closeReminderModal(): void {
  document.querySelector("#reminder-modal")?.remove();
}

function openYuvaConfirm(message: string, onConfirm: () => void): void {
  closeReminderModal();
  const modal = document.createElement("div");
  modal.id = "reminder-modal";
  modal.className = "yuva-modal-backdrop";
  modal.innerHTML = translateMarkup(`
    <section class="yuva-modal yuva-confirm-modal" role="alertdialog"
      aria-modal="true" aria-labelledby="yuva-confirm-title">
      <div class="yuva-modal-heading">
        <span class="yuva-modal-icon">♡</span>
        <button type="button" class="yuva-modal-close" data-modal-close
          aria-label="Pencereyi kapat">×</button>
      </div>
      <h2 id="yuva-confirm-title">Emin misiniz?</h2>
      <p class="yuva-modal-description">${escapeHtml(message)}</p>
      <div class="yuva-modal-actions">
        <button type="button" class="yuva-button-secondary" data-modal-close>Vazgeç</button>
        <button type="button" class="yuva-button-primary" id="yuva-confirm-action">Sil</button>
      </div>
    </section>
  `);
  document.body.appendChild(modal);
  modal.querySelectorAll<HTMLElement>("[data-modal-close]").forEach(button => {
    button.addEventListener("click", closeReminderModal);
  });
  modal.addEventListener("click", event => {
    if (event.target === modal) closeReminderModal();
  });
  modal.querySelector("#yuva-confirm-action")?.addEventListener("click", () => {
    onConfirm();
    closeReminderModal();
  });
}


function openHelpModal(): void {
  closeReminderModal();
  const contactName = yuvaSettings.emergencyContact.trim();
  const contactPhone = yuvaSettings.emergencyPhone.trim();
  const phoneHref = contactPhone.replace(/[^+\d]/g, "");
  const modal = document.createElement("div");
  modal.id = "reminder-modal";
  modal.className = "yuva-modal-backdrop";
  modal.innerHTML = translateMarkup(`
    <section class="yuva-modal yuva-help-modal" role="dialog" aria-modal="true" aria-labelledby="help-modal-title">
      <div class="yuva-modal-heading">
        <span class="yuva-modal-icon">♡</span>
        <button type="button" class="yuva-modal-close" data-help-close aria-label="Pencereyi kapat">×</button>
      </div>
      <span class="eyebrow">YUVA DESTEK</span>
      <h2 id="help-modal-title">Yakınınızı aramak ister misiniz?</h2>
      ${contactPhone ? `
        <p class="yuva-modal-description">Kayıtlı yakınınız: <strong>${escapeHtml(contactName || "Yakınınız")}</strong>${yuvaSettings.emergencyRelation ? ` · ${escapeHtml(yuvaSettings.emergencyRelation)}` : ""}</p>
        <div class="yuva-call-contact"><span>Telefon numarası</span><strong>${escapeHtml(contactPhone)}</strong></div>
        <p class="help-demo-note">Onay verdiğinizde cihazınızın telefon arama ekranı açılır. Aramayı başlatmak için telefonunuzda tekrar onay vermeniz gerekebilir.</p>
        <div class="yuva-modal-actions">
          <button type="button" class="yuva-button-secondary" data-help-close>Vazgeç</button>
          <a class="yuva-button-primary yuva-call-button" href="tel:${escapeHtml(phoneHref)}">☎ Yakınımı ara</a>
        </div>
      ` : `
        <p class="yuva-modal-description">Henüz aranacak bir yakın bilgisi eklenmemiş.</p>
        <p class="help-demo-note">Ayarlar bölümünden yakınının adını ve telefon numarasını kaydet. Sonra buradan arama başlatabilirsin.</p>
        <div class="yuva-modal-actions">
          <button type="button" class="yuva-button-secondary" data-help-close>Kapat</button>
          <button type="button" class="yuva-button-primary" id="go-contact-settings">Yakın bilgilerini ekle</button>
        </div>
      `}
    </section>
  `);
  document.body.appendChild(modal);
  modal.querySelectorAll<HTMLElement>("[data-help-close]").forEach(button => button.addEventListener("click", closeReminderModal));
  modal.querySelector("#go-contact-settings")?.addEventListener("click", () => {
    closeReminderModal();
    currentPage = "settings";
    render();
    document.querySelector<HTMLInputElement>("#settings-emergency-phone")?.focus();
  });
  modal.addEventListener("click", event => { if (event.target === modal) closeReminderModal(); });
  const onEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") { closeReminderModal(); document.removeEventListener("keydown", onEscape); }
  };
  document.addEventListener("keydown", onEscape);
  modal.querySelector<HTMLElement>("[data-help-close]")?.focus();
}

function openReminderModal(index?: number): void {
  const isEditing = typeof index === "number";
  const reminder = isEditing ? reminders[index] : undefined;
  if (isEditing && !reminder) return;

  closeReminderModal();

  const modal = document.createElement("div");
  modal.id = "reminder-modal";
  modal.className = "yuva-modal-backdrop";
  modal.innerHTML = translateMarkup(`
    <section class="yuva-modal" role="dialog" aria-modal="true"
      aria-labelledby="reminder-modal-title">
      <div class="yuva-modal-heading">
        <span class="yuva-modal-icon">✳</span>
        <button type="button" class="yuva-modal-close" data-modal-close
          aria-label="Pencereyi kapat">×</button>
      </div>
      <h2 id="reminder-modal-title">${isEditing ? "Hatırlatmayı düzenle" : "Yeni hatırlatma"}</h2>
      <p class="yuva-modal-description">
        ${isEditing ? "Hatırlatma bilgilerinizi güncelleyebilirsiniz." : "Kendiniz için yeni bir hatırlatma oluşturun."}
      </p>
      <form id="reminder-form" class="yuva-modal-form">
        <label for="reminder-title">Hatırlatma başlığı</label>
        <input id="reminder-title" name="title" type="text" maxlength="80"
          placeholder="Örn. İlaç saatim" required
          value="${reminder ? escapeHtml(reminder.title) : ""}">
        <label for="reminder-time">Saat</label>
        <input id="reminder-time" name="time" type="time" required
          value="${reminder ? escapeHtml(reminder.time) : "09:00"}">
        <div class="yuva-modal-actions">
          <button type="button" class="yuva-button-secondary" data-modal-close>Vazgeç</button>
          <button type="submit" class="yuva-button-primary">Kaydet</button>
        </div>
      </form>
    </section>
  `);

  document.body.appendChild(modal);

  const titleInput = modal.querySelector<HTMLInputElement>("#reminder-title");
  titleInput?.focus();

  modal.querySelectorAll<HTMLElement>("[data-modal-close]").forEach(button => {
    button.addEventListener("click", closeReminderModal);
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) closeReminderModal();
  });

  const onEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeReminderModal();
      document.removeEventListener("keydown", onEscape);
    }
  };
  document.addEventListener("keydown", onEscape);

  modal.querySelector<HTMLFormElement>("#reminder-form")
    ?.addEventListener("submit", event => {
      event.preventDefault();
      const form = event.currentTarget as HTMLFormElement;
      const formData = new FormData(form);
      const title = String(formData.get("title") ?? "").trim();
      const time = String(formData.get("time") ?? "");

      if (!title || !time) return;

      if (isEditing && typeof index === "number") {
        reminders[index].title = title;
        reminders[index].time = time;
      } else {
        reminders.push({
          time,
          title,
          detail: "Kullanıcı hatırlatması",
          done: false
        });
      }

      reminders.sort((a, b) => a.time.localeCompare(b.time));
      saveReminders();
      closeReminderModal();
      document.removeEventListener("keydown", onEscape);
      render();
      showToast(isEditing ? "Hatırlatma güncellendi." : "Hatırlatma kaydedildi.");
    });
}

function bindEvents() {
  document.querySelectorAll<HTMLInputElement>("[data-safety-check]").forEach(input => {
    input.addEventListener("change", () => {
      const key = input.dataset.safetyCheck;
      if (!key) return;
      completedSafetyChecks[key] = input.checked;
      saveSafetyChecks();
      const progress = document.querySelector<HTMLElement>(".safety-check-progress");
      if (progress) {
        const count = safetyChecks.filter(item => completedSafetyChecks[item.id]).length;
        progress.querySelector("span")!.textContent = `${count} / ${safetyChecks.length} tamamlandı`;
        const bar = progress.querySelector<HTMLElement>(".safety-check-progress-track span");
        if (bar) bar.style.width = `${count / safetyChecks.length * 100}%`;
      }
      showToast("Kontrol listeniz bu cihazda kaydedildi.");
    });
  });
  const mobileMenuToggle = document.querySelector<HTMLButtonElement>("#mobile-menu-toggle");
  mobileMenuToggle?.addEventListener("click", () => {
    const sidebar = document.querySelector<HTMLElement>(".sidebar");
    if (!sidebar) return;
    const isOpen = sidebar.classList.toggle("mobile-menu-open");
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenuToggle.setAttribute("aria-label", isOpen ? t("Menüyü kapat") : t("Menüyü aç"));
  });

  document.querySelectorAll<HTMLButtonElement>("[data-device-details]").forEach(button => {
    button.addEventListener("click", () => {
      const deviceId = button.dataset.deviceDetails;
      if (deviceId) openDeviceDetails(deviceId);
    });
  });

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
        if (!reminders[index]) return;
        reminders[index].done = !reminders[index].done;
        saveReminders();
        render();
        showToast(currentRole === "family" ? "Hatırlatma yakın tarafından güncellendi (demo)." : "Hatırlatma durumu güncellendi.");
      });
    });

  document.querySelectorAll<HTMLButtonElement>("[data-edit-reminder]")
    .forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.editReminder);
        openReminderModal(index);
      });
    });

  document.querySelectorAll<HTMLButtonElement>("[data-delete-reminder]")
    .forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.deleteReminder);
        const reminder = reminders[index];
        if (!reminder) return;
        openYuvaConfirm(`“${reminder.title}” hatırlatmasını silmek istiyor musunuz?`, () => {
          reminders.splice(index, 1);
          saveReminders();
          render();
          showToast("Hatırlatma silindi.");
        });
      });
    });

  document.querySelectorAll<HTMLElement>("[data-event-detail]").forEach(row => {
    const open = () => openEventDetail(Number(row.dataset.eventDetail));
    row.addEventListener("click", open);
    row.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });

  // Olay filtreleri: doğrudan onclick kullanımı, yeniden render sonrasında
  // dinleyicilerin kaybolmasını önler. Satırları status sınıfına göre süzer.
  document.querySelectorAll<HTMLButtonElement>("[data-event-filter]").forEach(button => {
    button.onclick = () => {
      const filter = button.dataset.eventFilter ?? "all";
      document.querySelectorAll<HTMLButtonElement>("[data-event-filter]").forEach(item => {
        const active = item.dataset.eventFilter === filter;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const rows = document.querySelectorAll<HTMLElement>("#filtered-event-list .event-row");
      let visibleCount = 0;
      rows.forEach(row => {
        const matches = filter === "all" || row.querySelector<HTMLElement>(`.event-icon.${filter}`) !== null;
        row.hidden = !matches;
        row.style.display = matches ? "flex" : "none";
        if (matches) visibleCount += 1;
      });

      const empty = document.querySelector<HTMLElement>("#filter-empty");
      if (empty) empty.hidden = visibleCount !== 0;
    };
  });

  document.querySelectorAll<HTMLButtonElement>("#help-button, #security-help-button").forEach(button => button.addEventListener("click", openHelpModal));

  document.querySelector("#add-reminder")?.addEventListener("click", () => {
    openReminderModal();
  });

  document.querySelector<HTMLFormElement>("#yuva-chat-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const input = document.querySelector<HTMLInputElement>("#yuva-chat-input");
    if (!input) return;
    handleAssistantPrompt(input.value);
    input.value = "";
    input.focus();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-assistant-prompt]").forEach(button => {
    button.addEventListener("click", () => handleAssistantPrompt(button.dataset.assistantPrompt ?? ""));
  });
  document.querySelector("#yuva-mic-button")?.addEventListener("click", startAssistantVoiceInput);
  document.querySelector("#yuva-read-last")?.addEventListener("click", speakAssistantReply);
  document.querySelector("#yuva-stop-speech")?.addEventListener("click", () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    assistantSpeaking = false;
    const status = document.querySelector<HTMLElement>("#yuva-chat-status");
    if (status) status.textContent = continuousVoiceActive ? "Dinliyorum... Konuşabilirsiniz." : "Seslendirme durduruldu.";
    if (continuousVoiceActive) beginContinuousRecognition();
  });



  // Ayar alanları yalnızca taslak değer taşır. Uygulamaya Kaydet'e basınca yansır.
  document.querySelector("#save-settings")?.addEventListener("click", () => {
    const nextSettings: YuvaSettings = { ...yuvaSettings };
    nextSettings.profileName = document.querySelector<HTMLInputElement>("#settings-profile-name")?.value.trim() ?? "";
    nextSettings.emergencyContact = document.querySelector<HTMLInputElement>("#settings-emergency-contact")?.value.trim() ?? "";
    nextSettings.emergencyRelation = document.querySelector<HTMLInputElement>("#settings-emergency-relation")?.value.trim() ?? "Yakını";
    nextSettings.emergencyPhone = document.querySelector<HTMLInputElement>("#settings-emergency-phone")?.value.trim() ?? "";
    if (nextSettings.emergencyPhone && !/^[+\d][+\d\s().-]{6,22}$/.test(nextSettings.emergencyPhone)) {
      showSettingsStatus("Telefon numarasını kontrol edin.", true);
      document.querySelector<HTMLInputElement>("#settings-emergency-phone")?.focus();
      return;
    }

    const selectedLanguage = document.querySelector<HTMLSelectElement>("#settings-language")?.value ?? yuvaSettings.language;
    nextSettings.language = selectedLanguage === "en" ? "en" : "tr";
    nextSettings.timeFormat = document.querySelector<HTMLSelectElement>("#settings-time-format")?.value === "12" ? "12" : "24";
    nextSettings.assistantVoice = document.querySelector<HTMLSelectElement>("#settings-assistant-voice")?.value === "male" ? "male" : "female";

    document.querySelectorAll<HTMLInputElement>("[data-setting]").forEach(input => {
      const key = input.dataset.setting as keyof YuvaSettings;
      if (key in nextSettings && typeof nextSettings[key] === "boolean") {
        (nextSettings as any)[key] = input.checked;
      }
    });

    const nextLargeText = document.querySelector<HTMLInputElement>("#large-text")?.checked ?? largeTextEnabled;
    const nextHighContrast = document.querySelector<HTMLInputElement>("#high-contrast")?.checked ?? highContrastEnabled;

    if (!saveYuvaSettings(nextSettings, nextLargeText, nextHighContrast)) {
      showSettingsStatus(t("Ayarlar kaydedilemedi. Tarayıcı depolama alanını kontrol edin."), true);
      return;
    }

    render();
    showSettingsStatus(t("Ayarlarınız bu tarayıcıya kaydedildi."));
  });
}

render();
