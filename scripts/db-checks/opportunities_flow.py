# Live access checks for Lot A. Needs an admin session (lovable auth-session --json). Creates and deletes "[TEST LOT A]" rows.
exec(open(__file__.replace("opportunities_flow.py","opportunities_access.py")).read().split("pub, dra")[0])
pub = str(uuid.uuid4())
requests.post(f'{R}/opportunities', headers=adm, json={'id':pub,'title':'[TEST LOT A] flux','organization':'Test','type':'Concours','status':'published'})
app = requests.post(f'{R}/applications', headers=adm, json={'opportunity_id':pub,'pitch':'x'}).json()[0]['id']
t('soumission', requests.patch(f'{R}/applications?id=eq.{app}', headers=adm, json={'status':'submitted'}).status_code == 200)
t('soumise non modifiable', requests.patch(f'{R}/applications?id=eq.{app}', headers=adm, json={'pitch':'y'}).status_code >= 400)
rv = lambda d,n: requests.post(f'{R}/rpc/review_application', headers=adm, json={'p_application_id':app,'p_decision':d,'p_note':n}).status_code
t('refus sans motif bloqué', rv('rejected','') >= 400)
t('statut "withdrawn" interdit à l’admin', rv('withdrawn','x') >= 400)
t('mise à l’étude', rv('under_review','') < 300)
t('acceptation', rv('accepted','Dossier complet') < 300)
a = requests.get(f'{R}/applications?id=eq.{app}', headers=adm).json()[0]
t('statut final accepté + note', a['status']=='accepted' and a['review_note']=='Dossier complet' and a['submitted_at'])
t('historique 4 étapes', len(requests.get(f'{R}/application_events?application_id=eq.{app}', headers=adm).json()) == 4)
t('candidature acceptée non supprimable', requests.delete(f'{R}/applications?id=eq.{app}', headers={**adm,'Prefer':'return=representation'}).json() == [])
print('échecs:', sum(1 for _,o in res if not o))
