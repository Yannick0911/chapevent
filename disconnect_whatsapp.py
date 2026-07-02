import httpx
import sys

def main():
    url = "http://localhost:8080/instance/delete/chapevent"
    headers = {
        "apikey": "secret_key"
    }
    
    try:
        response = httpx.delete(url, headers=headers, timeout=10.0)
        print("Statut de suppression :", response.status_code)
    except Exception as e:
        print(f"Erreur lors de la suppression de l'instance: {e}")

if __name__ == "__main__":
    main()
