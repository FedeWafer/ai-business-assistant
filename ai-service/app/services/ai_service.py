
from app.schemas.request_analysis import (
    RequestAnalysisInput,
    RequestAnalysisOutput,
)
from app.core.config import settings

import json
import httpx

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

async def analyze_request(
    request: RequestAnalysisInput,
) -> RequestAnalysisOutput:

    if not settings.openrouter_api_key:
        raise RuntimeError("Key non configurata")

    system_prompt = """
        Sei un assistente AI specializzato nella gestione
        delle richieste commerciali delle piccole imprese.

        Analizza la richiesta e restituisci esclusivamente
        un oggetto JSON valido con questa struttura:

        {
        "category": "Preventivo | Assistenza | Informazioni | Altro",
        "priority": "low | medium | high | urgent",
        "intent": "Intento del cliente",
        "summary": "Breve riepilogo",
        "missing_information": ["Informazioni mancanti"],
        "suggested_reply": "Risposta commerciale suggerita"
        }

        Non inventare informazioni.
        La risposta suggerita deve essere professionale,
        cordiale e in italiano.
        Non inviare mai automaticamente la risposta al cliente.
        """

    user_prompt = f"""
        Nome cliente: {request.contact_name}
        Oggetto: {request.subject}
        Messaggio: {request.message}
        """

    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "Content-Type" : "application/json",
        "X-Title": "AI Business Assistant",
    }

    payload = {
        "model" : settings.openrouter_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature":0.3,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=45.0) as client:
        response = await client.post(
            OPENROUTER_URL,
            headers=headers,
            json=payload,
        )

        if response.status_code >= 400:
            print("ERRORE OPENROUTER:", response.status_code)
            print("DETTAGLIO:", response.text)

        response.raise_for_status()

    result = response.json()
    content = result["choices"][0]["message"]["content"]

    if isinstance(content, list):
        content = "".join(
            item.get("text", "")
            for item in content
            if item.get("type") == "text"
        )

    parsed_result = json.loads(content)

    return RequestAnalysisOutput.model_validate(parsed_result)
