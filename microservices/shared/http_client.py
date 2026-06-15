"""
HTTP client for inter-service communication
"""
import httpx
from typing import Optional, Dict, Any
import os
from dotenv import load_dotenv

load_dotenv()


class ServiceClient:
    """
    HTTP client for making requests to other microservices
    """
    
    def __init__(self, service_name: str):
        self.service_name = service_name
        self.base_url = os.getenv(f"{service_name.upper()}_SERVICE_URL", f"http://localhost:{self._get_default_port(service_name)}")
    
    def _get_default_port(self, service_name: str) -> int:
        """Get default port for each service"""
        ports = {
            "auth": 8001,
            "course": 8002,
            "order": 8003,
            "booking": 8004,
            "user": 8005,
            "notification": 8006,
            "payment": 8007,
            "analytics": 8008,
            "review": 8009
        }
        return ports.get(service_name, 8000)
    
    async def get(self, endpoint: str, token: Optional[str] = None, params: Optional[Dict] = None) -> Any:
        """Make GET request to service"""
        headers = {}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}{endpoint}",
                headers=headers,
                params=params,
                timeout=30.0
            )
            response.raise_for_status()
            return response.json()
    
    async def post(self, endpoint: str, data: Dict, token: Optional[str] = None) -> Any:
        """Make POST request to service"""
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}{endpoint}",
                json=data,
                headers=headers,
                timeout=30.0
            )
            response.raise_for_status()
            return response.json()
    
    async def put(self, endpoint: str, data: Dict, token: Optional[str] = None) -> Any:
        """Make PUT request to service"""
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        async with httpx.AsyncClient() as client:
            response = await client.put(
                f"{self.base_url}{endpoint}",
                json=data,
                headers=headers,
                timeout=30.0
            )
            response.raise_for_status()
            return response.json()
    
    async def delete(self, endpoint: str, token: Optional[str] = None) -> Any:
        """Make DELETE request to service"""
        headers = {}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        async with httpx.AsyncClient() as client:
            response = await client.delete(
                f"{self.base_url}{endpoint}",
                headers=headers,
                timeout=30.0
            )
            if response.status_code != 204:
                return response.json()
            return None
