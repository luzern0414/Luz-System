"""Refresh the embedded components and data in the offline review template."""
import argparse
import json
from pathlib import Path
import re


TEMPLATE = Path(__file__).resolve().parents[1] / "template"
START = "<!-- review-components:start -->"
END = "<!-- review-components:end -->"
MODEL_TAG = re.compile(r'<meta name="review-model" content="([a-z0-9-]+\.json)">')
SCRIPTS = {"popover": "review_popover.js", "spatial": "review_spatial.js"}


def shared_block(text, name):
    start, end = (f"<!-- review-{name}:{bound} -->" for bound in ("start", "end"))
    if text.count(start) != 1 or text.count(end) != 1:
        raise ValueError(f"Expected one {name} block")
    return text[text.index(start):text.index(end) + len(end)]


def script_block(name):
    body = Path(__file__).with_name(SCRIPTS[name]).read_text(encoding="utf-8").rstrip()
    return f"<!-- review-{name}:start -->\n<script>\n{body}\n</script>\n<!-- review-{name}:end -->"


def component(filename, template_id, model_id):
    source = (TEMPLATE / filename).read_text(encoding="utf-8")
    start = source.index(f'<template id="{template_id}">')
    fragment = source[start:source.rindex("</body>")].rstrip()
    pattern = rf'(<script type="application/json" id="{model_id}">)(.*?)(</script>)'
    match = re.search(pattern, fragment, re.S)
    if not match:
        raise ValueError(f"Missing {model_id} in {filename}")
    return fragment[:match.start(2)], json.loads(match[2]), fragment[match.end(2):]


def link_models(flow, foundation):
    """Steps own read/write decisions. The catalog owns object IDs and labels."""
    tables = {table["name"]: table for table in foundation["tables"]}
    if len(tables) != len(foundation["tables"]):
        raise ValueError("Duplicate table name in foundation-data")
    object_ids = [table["id"] for table in tables.values() if table.get("id")]
    if len(set(object_ids)) != len(object_ids):
        raise ValueError("Duplicate object ID in foundation-data")
    fields_by_table = {name: {field["name"] for field in table.get("fields", [])}
                       for name, table in tables.items()}
    for link in foundation.get("links", []):
        for endpoint in (link["from"], link["to"]):
            if endpoint["field"] not in fields_by_table.get(endpoint["table"], ()):
                raise ValueError(f"{link['label']}: unknown endpoint {endpoint['table']}.{endpoint['field']}")
    steps = {}
    for table in tables.values():
        field_names = fields_by_table[table["name"]]
        for field in table.get("trialFields", {}):
            if field not in field_names:
                raise ValueError(f"{table['name']}: trial value bound to unknown field {field}")
        table["steps"], table["usage"] = [], []
    for step in flow["nodes"]:
        step_id = step["id"]
        if step_id in steps:
            raise ValueError(f"Duplicate process step {step_id}")
        steps[step_id] = step
        refs = step.get("data", [])
        names = set()
        for ref in refs:
            name = ref.get("table")
            if name not in tables or name in names:
                raise ValueError(f"{step_id}: unknown or duplicate object {name}")
            names.add(name)
            table = tables[name]
            ref.update(label=table["label"])
            if table.get("id"):
                ref["id"] = table["id"]
            usage = {"id": step_id, "label": step["label"]}
            for key in ("access", "condition"):
                if ref.get(key):
                    usage[key] = ref[key]
            if usage.get("access") not in (None, "read", "write", "update"):
                raise ValueError(f"{step_id}: invalid access for {name}")
            table["steps"].append(step_id)
            table["usage"].append(usage)
        primary = step.get("primaryData")
        if primary and not any(primary in (ref.get("id"), ref["table"]) for ref in refs):
            raise ValueError(f"{step_id}: primary object {primary} is not among the step's data")
    for path in foundation.get("schemaRoutes", []):
        if len(path["cells"]) != 3:
            raise ValueError(f"{path['id']}: expected source, storage, and verification objects")
        for cell in path["cells"]:
            step = steps.get(cell["step"], {})
            if step.get("lane") != path["id"] or not any(ref["table"] == cell["table"] for ref in step.get("data", [])):
                raise ValueError(f"{path['id']}: {cell['table']} is not referenced by {cell['step']} in this lane")


def embed(parts):
    before, model, after = parts
    payload = json.dumps(model, ensure_ascii=False, indent=2).replace("<", r"\u003c")
    return before + "\n" + payload + "\n" + after


def compose(shell):
    if shell.count(START) != 1 or shell.count(END) != 1:
        raise ValueError("The review shell needs one pair of component markers")
    header, rest = shell.split(START, 1)
    _, footer = rest.split(END, 1)
    graph = component("data-foundation.html", "foundation-ui", "foundation-data")
    flow = component("business-process.html", "process-ui", "process-data")
    model_source = MODEL_TAG.search(header)
    if model_source:
        preset = json.loads((TEMPLATE / model_source.group(1)).read_text(encoding="utf-8"))
        graph = graph[0], preset["foundation"], graph[2]
        flow = flow[0], preset["process"], flow[2]
    graph[1]["peer"] = {"href": "#flow", "label": "业务流程"}
    flow[1]["peer"] = {"href": "#data", "label": "数据结构"}
    link_models(flow[1], graph[1])
    rendered_flow = embed(flow)
    rendered_flow = rendered_flow.replace(shared_block(rendered_flow, "popover"), "", 1)
    return header + START + "\n" + embed(graph) + "\n" + rendered_flow + "\n" + END + footer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the checked-in review against its sources")
    args = parser.parse_args()
    for filename, scripts in (("business-process.html", ("popover",)), ("data-foundation.html", ("popover", "spatial"))):
        source = TEMPLATE / filename
        original = source.read_text(encoding="utf-8")
        updated = original
        for name in scripts:
            updated = updated.replace(shared_block(updated, name), script_block(name), 1)
        if updated != original:
            if args.check:
                parser.exit(1, f"The shared scripts in {filename} are out of date.\n")
            source.write_text(updated, encoding="utf-8", newline="\n")
    path = TEMPLATE / "quotation-review.html"
    original = path.read_text(encoding="utf-8")
    updated = compose(original)
    if args.check and updated != original:
        parser.exit(1, "The embedded components are out of date. Run compose_quotation_review.py.\n")
    if updated != original:
        path.write_text(updated, encoding="utf-8", newline="\n")
    print(f"{path} OK")


if __name__ == "__main__":
    main()
