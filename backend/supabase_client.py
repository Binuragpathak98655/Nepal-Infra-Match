import os
from typing import Optional
from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

_client: Optional[Client] = None
_auth_client: Optional[Client] = None


def get_supabase() -> Optional[Client]:
    global _client
    if _client is not None:
        return _client

    url = os.getenv("SUPABASE_URL", "").strip()
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not key:
        return None

    _client = create_client(url, key)
    return _client


def get_auth_supabase() -> Optional[Client]:
    """Client for validating bearer tokens; this key is publishable, never privileged."""
    global _auth_client
    if _auth_client is not None:
        return _auth_client
    url = os.getenv("SUPABASE_URL", "").strip()
    key = (os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or "").strip()
    if not url or not key:
        return None
    _auth_client = create_client(url, key)
    return _auth_client
