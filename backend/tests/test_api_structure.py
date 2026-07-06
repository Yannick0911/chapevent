def test_events_router_exists(client):
    # Test intentionnellement simpliste pour verifier que FastAPI repond
    response = client.post("/events/", data={"invalid": "data"})
    # Doit renvoyer une erreur 422 (Unprocessable Entity) car le JSON est invalide, prouvant que Pydantic filtre bien.
    assert response.status_code == 422
