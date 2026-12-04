"""Check the contract that binds the two quotation review components."""
import unittest

from compose_quotation_review import link_models


class QuotationLinkTests(unittest.TestCase):
    def setUp(self):
        self.flow = {"nodes": [
            {"id": "S02", "label": "核验原料价", "primaryData": "D03",
             "data": [{"table": "valuation", "id": "旧编号", "access": "write"}]},
            {"id": "S04", "label": "归集成本", "data": [
                {"table": "valuation", "access": "read", "condition": "按采购计价估算"}]},
        ]}
        self.table = {"name": "valuation", "id": "D03", "label": "采购计价",
                      "usage": [{"id": "old"}], "steps": ["old"]}
        self.foundation = {"tables": [self.table]}

    def test_reverse_usage_is_derived_from_the_same_step_references(self):
        link_models(self.flow, self.foundation)
        link_models(self.flow, self.foundation)
        self.assertEqual(self.table["steps"], ["S02", "S04"])
        self.assertEqual(self.table["usage"], [
            {"id": "S02", "label": "核验原料价", "access": "write"},
            {"id": "S04", "label": "归集成本", "access": "read", "condition": "按采购计价估算"},
        ])
        self.assertEqual(self.flow["nodes"][0]["data"][0]["id"], "D03")
        self.assertEqual(self.flow["nodes"][1]["data"][0]["label"], "采购计价")

    def test_unresolved_object_or_primary_fails_before_html_is_written(self):
        step = self.flow["nodes"][0]
        step["primaryData"] = "missing"
        with self.assertRaisesRegex(ValueError, "S02: primary object"):
            link_models(self.flow, self.foundation)
        step["data"][0]["table"] = "missing"
        with self.assertRaisesRegex(ValueError, "S02: unknown or duplicate object"):
            link_models(self.flow, self.foundation)

    def test_duplicate_object_id_and_invalid_trial_field_are_rejected(self):
        self.foundation["tables"].append({"name": "other", "id": "D03"})
        with self.assertRaisesRegex(ValueError, "Duplicate object ID"):
            link_models(self.flow, self.foundation)
        self.foundation["tables"].pop()
        self.table.update(fields=[{"name": "unit_cost"}], trialFields={"old_cost": "unitCost"})
        with self.assertRaisesRegex(ValueError, "valuation: trial value bound to unknown field old_cost"):
            link_models(self.flow, self.foundation)
