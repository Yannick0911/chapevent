import httpx
import base64
import re
import sys

def main():
    url = "http://localhost:8080/instance/create"
    headers = {
        "apikey": "secret_key",
        "Content-Type": "application/json"
    }
    payload = {
        "instanceName": "chapevent",
        "integration": "WHATSAPP-BAILEYS",
        "qrcode": True
    }
    
    try:
        response = httpx.post(url, json=payload, headers=headers, timeout=30.0)
        response.raise_for_status()
        data = response.json()
        
        qr_data = None
        if "qrcode" in data:
            if isinstance(data["qrcode"], dict) and "base64" in data["qrcode"]:
                qr_data = data["qrcode"]["base64"]
            elif isinstance(data["qrcode"], str):
                qr_data = data["qrcode"]
        elif "hash" in data:
            if isinstance(data["hash"], dict) and "qrcode" in data["hash"]:
                qr_data = data["hash"]["qrcode"]
            elif isinstance(data["hash"], str):
                qr_data = data["hash"]
            
        if not qr_data:
            print("Aucun QR code trouve dans la reponse :", data)
            sys.exit(1)
            
        if qr_data.startswith("data:image"):
            qr_data = re.sub(r'^data:image/.+;base64,', '', qr_data)
            
        img_bytes = base64.b64decode(qr_data)
        
        with open("qr.png", "wb") as f:
            f.write(img_bytes)
            
        print("QR Code sauvegarde dans qr.png avec succes. Scannez-le avec WhatsApp.")
        
    except Exception as e:
        print(f"Erreur lors de la generation du QR Code: {e}")

if __name__ == "__main__":
    main()
