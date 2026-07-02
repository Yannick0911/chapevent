import httpx
import logging

logger = logging.getLogger(__name__)

async def send_whatsapp_message(phone: str, text: str):
    url = "http://evolution-api:8080/message/sendText/chapevent"
    headers = {
        "apikey": "secret_key",
        "Content-Type": "application/json"
    }
    payload = {
        "number": phone,
        "options": {
            "delay": 1200,
            "presence": "composing",
            "linkPreview": False
        },
        "textMessage": {
            "text": text
        }
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(url, json=payload, headers=headers, timeout=10.0)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as exc:
            logger.error(f"Erreur HTTP WhatsApp: {exc.response.status_code} - {exc.response.text}")
            return None
        except Exception as e:
            logger.error(f"Erreur lors de l'envoi du message WhatsApp: {str(e)}")
            return None
