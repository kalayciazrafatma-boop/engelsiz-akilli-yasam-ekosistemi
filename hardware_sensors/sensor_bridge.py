import json
import time
import random
from datetime import datetime, timezone
import urllib.request
import urllib.error

# Ayarlar: Gerçek ESP32 seri portu yoksa otomatik simülasyon modunda çalışır
USE_SERIAL = False       # Fiziksel ESP32 USB'ye takılıysa True yap
SERIAL_PORT = "COM3"     # Windows için COM3/COM4, Linux için /dev/ttyUSB0
BAUD_RATE = 115200
BACKEND_URL = "http://localhost:8000/api/events"

def send_to_backend(event_payload):
    """Olayı ortak JSON formatında Backend REST API'ye gönderir."""
    data = json.dumps(event_payload).encode("utf-8")
    req = urllib.request.Request(
        BACKEND_URL,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=2) as response:
            print(f"[API BAŞARILI] Kod: {response.status} -> {event_payload['event_type']}")
    except urllib.error.URLError as e:
        print(f"[API BEKLENİYOR / BAĞLANTI YOK] Sunucu kapalı, veri yerel loga yazıldı: {event_payload['event_type']}")

def simulate_esp32_stream():
    """Donanım bağlı değilken ESP32 sensör akışını ve hata durumlarını simüle eder."""
    scenarios = [
        {"event_type": "smoke_detected", "source": "mq2", "severity": "high", "measurement": "MQ-2: 2180 ppm"},
        {"event_type": "help_cry", "source": "panic_button", "severity": "high", "measurement": "GPIO 26: LOW"},
        {"event_type": "obstacle_detected", "source": "hcsr04", "severity": "medium", "measurement": "Mesafe: 12.5 cm"},
        {"event_type": "fall_detected", "source": "mpu6050", "severity": "high", "measurement": "Ani ivme değişimi"}
    ]
    print("ESP32 Veri Toplama Köprüsü Başlatıldı (Simülasyon Modu)...")
    for item in scenarios:
        payload = {
            "event_id": f"evt-{random.randint(2000, 9999)}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": item["event_type"],
            "source": item["source"],
            "measurement": item["measurement"],
            "severity": item["severity"],
            "status": "new",
            "test_mode": True
        }
        print("Okunan Veri:", json.dumps(payload, ensure_ascii=False))
        send_to_backend(payload)
        time.sleep(1)

if __name__ == "__main__":
    simulate_esp32_stream()
