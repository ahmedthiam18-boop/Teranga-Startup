"""Check RPC rollback and public reads without retaining any opportunity or creating an account."""
import json
import os
import requests

env = dict(line.strip().split("=", 1) for line in open("/dev-server/.env") if "=" in line)
url = env["VITE_SUPABASE_URL"].strip('"') + "/rest/v1"
key = env["VITE_SUPABASE_PUBLISHABLE_KEY"].strip('"')
with open(os.path.expanduser("~/.cache/lovable-auth/session.json")) as file:
    token = json.load(file)["session"]["access_token"]
anon = {"apikey": key, "Content-Type": "application/json"}
admin = {**anon, "Authorization": "Bearer " + token}
def read(table, headers):
    result = requests.get(url + "/" + table + "?select=*", headers=headers)
    result.raise_for_status()
    return result.json()

before = read("opportunities", admin)
before_criteria = read("opportunity_criteria", admin)
form = {"title": "Contrôle annulé", "organization": "Contrôle", "type": "Formation",
        "region": "Sénégal", "summary": "Contrôle transactionnel annulé par un critère invalide.",
        "source": "Contrôle interne", "criteria": ["Critère valide", "x"]}
result = requests.post(url + "/rpc/save_admin_opportunity", headers=admin,
                       json={"p_id": None, "p_form": form})
assert result.status_code == 400 and result.json().get("code") == "23514", "Criteria check must abort transaction"
assert read("opportunities", admin) == before, "Opportunity insert must roll back"
assert read("opportunity_criteria", admin) == before_criteria, "Criteria insert must roll back"
print("PASS: admin RPC reaches database; invalid criterion rolls back entire creation; no rows retained")
result = requests.post(url + "/rpc/save_admin_opportunity", headers=anon, json={"p_id": None, "p_form": form})
assert result.status_code in (401, 403), "Anonymous RPC must be denied"
print("PASS: anonymous save denied")
published = read("opportunities", anon)
assert all(row["status"] == "published" for row in published)
ids = {row["id"] for row in published}
assert all(row["opportunity_id"] in ids for row in read("opportunity_criteria", anon))
print("PASS: public reads contain only published opportunities and their criteria (currently empty)")