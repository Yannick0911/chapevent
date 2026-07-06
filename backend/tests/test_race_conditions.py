import pytest
import concurrent.futures
from models import Evenement, CategorieBillet, LienAcces

def test_race_condition_surreservation(client, db_session):
    # 1. Création d'un événement factice
    event = Evenement(nom="Test Race", lieu="Abidjan", telephone_organisateur="0707070707", numero_wave="0707000000")
    db_session.add(event)
    db_session.commit()

    # 2. Création d'une catégorie avec EXACTEMENT 1 place dispo
    cat = CategorieBillet(evenement_id=event.id, nom="Flash", prix=5000, quantite_max=1)
    db_session.add(cat)
    
    # 3. Création du lien d'accès
    lien = LienAcces(evenement_id=event.id, token_public="token_race_123", token_admin="admin_123", token_portier="port_123")
    db_session.add(lien)
    db_session.commit()

    # SAUVEGARDE DE L'ID AVANT LA FERMETURE DE LA SESSION (Évite le DetachedInstanceError)
    target_cat_id = cat.id

    # LIBÉRATION EXPLICITE DU VERROU SQLITE
    db_session.close()

    # 4. Fonction qui simule un achat client
    def faire_achat():
        try:
            return client.post(
                "/events/token_race_123/buy",
                json={
                    "nom_acheteur": "Test",
                    "prenom_acheteur": "Bot",
                    "telephone_acheteur": "0707070707",
                    "is_public": False,
                    "achats": [{"categorie_id": target_cat_id, "quantite": 1}]
                }
            )
        except Exception as e:
            # On affiche la vraie erreur dans la console au cas où
            print(f"\nBot bloqué par SQLite: {e}")
            class MockResponse:
                status_code = 500
            return MockResponse()

    # 5. Lancement de 5 acheteurs en simultané (Multithreading)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        futures = [executor.submit(faire_achat) for _ in range(5)]
        results = [f.result() for f in futures]

    status_codes = [r.status_code for r in results]
    
    # 6. Vérification stricte : 1 seul succès (200), les 4 autres échouent (400 ou 500)
    assert status_codes.count(200) == 1
    assert status_codes.count(200) + status_codes.count(400) + status_codes.count(500) == 5