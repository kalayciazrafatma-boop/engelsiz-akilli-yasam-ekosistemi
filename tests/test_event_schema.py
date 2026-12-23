import json
import unittest
from pathlib import Path


class SampleEventTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        sample_path = Path(__file__).resolve().parents[1] / "docs" / "event_schema.json"
        cls.event = json.loads(sample_path.read_text(encoding="utf-8"))

    def test_sample_contains_shared_event_fields(self):
        expected_fields = {
            "event_id",
            "timestamp",
            "event_type",
            "source",
            "confidence",
            "measurement",
            "severity",
            "status",
            "test_mode",
        }
        missing_fields = expected_fields.difference(self.event)
        self.assertFalse(missing_fields, f"Eksik olay alanları: {sorted(missing_fields)}")

    def test_sample_represents_a_fall_event(self):
        self.assertEqual(self.event["event_type"], "fall_detected")

    def test_sample_is_marked_as_simulation(self):
        self.assertIs(self.event["test_mode"], True)
