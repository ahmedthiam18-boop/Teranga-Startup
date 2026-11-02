# Live access checks for Lot A. Needs an admin session (lovable auth-session --json). Creates and deletes "[TEST LOT A]" rows.
import json, os, requests, uuid
env = dict(l.strip().split('=',1) for l in open('/dev-server/.env') if '=' in l)
URL = env['VITE_SUPABASE_URL'].strip('"'); KEY = env['VITE_SUPABASE_PUBLISHABLE_KEY'].strip('"')
tok = json.load(open(os.path.expanduser('~/.cache/lovable-auth/session.json')))['session']['access_token']
anon = {'apikey': KEY, 'Content-Type':'application/json'}
adm = {**anon, 'Authorization': f'Bearer {tok}', 'Prefer':'return=representation'}
R = f'{URL}/rest/v1'; res = []
def t(name, ok): res.append((name, ok)); print('OK ' if ok else 'ÉCHEC', name)
pub, dra = str(uuid.uuid4()), str(uuid.uuid4())
r = requests.post(f'{R}/opportunities', headers=adm, json=[
 {'id':pub,'title':'[TEST LOT A] publié','organization':'Test','type':'Financement','status':'published'},
 {'id':dra,'title':'[TEST LOT A] brouillon','organization':'Test','type':'Formation','status':'draft'}])
t('admin crée des opportunités', r.status_code == 201)
r = requests.get(f'{R}/opportunities?title=like.*TEST LOT A*&select=id', headers=anon).json()
t('visiteur voit seulement la publiée', [x['id'] for x in r] == [pub])
r = requests.post(f'{R}/opportunities', headers=anon, json={'title':'Pirate','organization':'X','type':'Financement'})
t('visiteur ne crée pas d’opportunité', r.status_code in (401,403))
t('visiteur ne lit pas les favoris', requests.get(f'{R}/favorites', headers=anon).status_code in (401,403))
t('visiteur ne lit pas les candidatures', requests.get(f'{R}/applications', headers=anon).status_code in (401,403))
t('favori sur brouillon refusé', requests.post(f'{R}/favorites', headers=adm, json={'opportunity_id':dra}).status_code == 403)
t('favori sur fiche démo refusé', requests.post(f'{R}/favorites', headers=adm, json={'opportunity_id':'demo-fonds-agritech'}).status_code == 400)
t('favori sur publiée accepté', requests.post(f'{R}/favorites', headers=adm, json={'opportunity_id':pub}).status_code == 201)
t('candidature directe "acceptée" refusée', requests.post(f'{R}/applications', headers=adm, json={'opportunity_id':pub,'status':'accepted'}).status_code >= 400)
t('candidature sur brouillon refusée', requests.post(f'{R}/applications', headers=adm, json={'opportunity_id':dra}).status_code >= 400)
r = requests.post(f'{R}/applications', headers=adm, json={'opportunity_id':pub,'pitch':'test'})
t('brouillon de candidature créé', r.status_code == 201); app = r.json()[0]['id'] if r.ok else None
r = requests.patch(f'{R}/applications?id=eq.{app}', headers=adm, json={'status':'accepted'})
t('candidat ne s’auto-approuve pas', r.status_code >= 400)
r = requests.post(f'{R}/rpc/review_application', headers=adm, json={'p_application_id':app,'p_decision':'accepted','p_note':''})
t('décision impossible sur un brouillon', r.status_code >= 400)
t('historique sans écriture directe', requests.post(f'{R}/application_events', headers=adm, json={'application_id':app,'to_status':'accepted'}).status_code == 403)
ev = requests.get(f'{R}/application_events?application_id=eq.{app}', headers=adm).json()
t('création tracée dans l’historique', len(ev) == 1)
# Cleanup
requests.delete(f'{R}/applications?id=eq.{app}', headers=adm)
requests.delete(f'{R}/favorites?opportunity_id=eq.{pub}', headers=adm)
requests.delete(f'{R}/opportunities?id=in.({pub},{dra})', headers=adm)
left = requests.get(f'{R}/opportunities?title=like.*TEST LOT A*&select=id', headers=adm).json()
t('données de test supprimées', left == [])
print('échecs:', sum(1 for _,o in res if not o))
