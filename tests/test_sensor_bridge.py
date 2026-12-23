import importlib.util
import json
import unittest
from datetime import datetime
from pathlib import Path
from unittest.mock import patch
from urllib.error import URLError


class SensorBridgeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        path = Path(__file__).resolve().parents[1] / "hardware_sensors" / "sensor_bridge.py"
        if not path.is_file():
            raise unittest.SkipTest("Sensör köprüsü bu dalda yok. Ortak reponun main dalını kullanın.")

        spec = importlib.util.spec_from_file_location("sensor_bridge", path)
        cls.bridge = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.bridge)

    def test_simulator_marks_four_expected_events_as_test_data(self):
        with patch.object(self.bridge, "send_to_backend") as send:
            with patch.object(self.bridge.time, "sleep"), patch("builtins.print"):
                self.bridge.simulate_esp32_stream()

        expected_sources = {
            "smoke_detected": "mq2",
            "help_cry": "panic_button",
            "obstacle_detected": "hcsr04",
            "fall_detected": "mpu6050",
        }
        events = [call.args[0] for call in send.call_args_list]
        self.assertEqual(len(events), 4)
        self.assertEqual({event["event_type"] for event in events}, expected_sources.keys())
        for event in events:
            with self.subTest(event_type=event["event_type"]):
                self.assertEqual(event["source"], expected_sources[event["event_type"]])
                self.assertIs(event["test_mode"], True)
                self.assertEqual(event["status"], "new")
                self.assertIsNotNone(datetime.fromisoformat(event["timestamp"]).utcoffset())

    def test_sender_builds_a_json_post(self):
        event = {"event_type": "fall_detected", "test_mode": True}
        with patch.object(self.bridge.urllib.request, "urlopen") as urlopen, patch("builtins.print"):
            urlopen.return_value.__enter__.return_value.status = 201
            self.bridge.send_to_backend(event)

        request = urlopen.call_args.args[0]
        self.assertEqual(request.full_url, self.bridge.BACKEND_URL)
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(request.get_header("Content-type"), "application/json")
        self.assertEqual(json.loads(request.data), event)

    def test_sender_reports_unreachable_backend(self):
        event = {"event_type": "fall_detected", "test_mode": True}
        with patch.object(self.bridge.urllib.request, "urlopen", side_effect=URLError("QA bağlantı hatası")):
            with patch("builtins.print") as log:
                self.bridge.send_to_backend(event)

        log.assert_called_once()
        message = log.call_args.args[0]
        self.assertIn("BAĞLANTI YOK", message)
        self.assertIn("fall_detected", message)
