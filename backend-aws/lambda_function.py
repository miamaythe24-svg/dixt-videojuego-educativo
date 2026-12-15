"""
Función AWS Lambda para procesar y almacenar el progreso de jugadores de DIXT
en Amazon DynamoDB.
"""

import json
import os
from datetime import datetime, timezone
import boto3
from botocore.exceptions import ClientError

TABLE_NAME = os.environ.get("DYNAMODB_TABLE", "DixtScores")
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)


def build_response(status_code: int, payload: dict) -> dict:
    """Construye una respuesta HTTP estandarizada con cabeceras CORS."""
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        },
        "body": json.dumps(payload),
    }


def lambda_handler(event: dict, context) -> dict:
    """Punto de entrada principal de AWS Lambda."""
    http_method = event.get("requestContext", {}).get("http", {}).get("method", "POST")

    if http_method == "OPTIONS":
        return build_response(200, {"status": "ok"})

    try:
        body = json.loads(event.get("body") or "{}")
        timestamp = datetime.now(timezone.utc).isoformat()

        item = {
            "playerId": str(body.get("playerId", f"player_{int(datetime.now(timezone.utc).timestamp())}")),
            "playerName": str(body.get("playerName", "Explorador"))[:30],
            "role": str(body.get("role", "data")),
            "mode": str(body.get("mode", "guided")),
            "score": int(body.get("score", 0)),
            "avgTimeSeconds": int(body.get("avgTimeSeconds", 0)),
            "focusArea": str(body.get("focusArea", "General")),
            "accessories": list(body.get("accessories", [])),
            "createdAt": timestamp,
        }

        table.put_item(Item=item)
        return build_response(200, {"message": "Registro almacenado en DynamoDB", "item": item})

    except (ValueError, TypeError) as err:
        return build_response(400, {"error": f"Datos de entrada inválidos: {str(err)}"})
    except ClientError as err:
        return build_response(500, {"error": f"Error de base de datos AWS: {err.response['Error']['Message']}"})