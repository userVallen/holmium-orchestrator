import uuid
from functools import lru_cache

import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from starlette.status import HTTP_401_UNAUTHORIZED

from app.config import settings

security = HTTPBearer(auto_error=False)  # Allow requests without tokens (guests)


@lru_cache(maxsize=1)
def get_jwks() -> dict:
    response = httpx.get(settings.jwks_url, timeout=10.0)
    response.raise_for_status()
    return response.json()


def get_jwk_for_token(token: str) -> dict:
    header = jwt.get_unverified_header(token)
    kid = header.get("kid")
    keys = get_jwks().get("keys", [])

    for key in keys:
        if kid and key.get("kid") == kid:
            return key

    if keys:
        return keys[0]

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Unable to find matching signing key",
    )


def get_current_user_optional(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),  # noqa: B008
) -> uuid.UUID | None:
    """
    Optional auth dependency.
    Returns the user's UUID if a valid Supabase JWT is provided,
    otherwise returns None for anonymous guest trials.
    """

    if not credentials:
        return None

    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )

        user_id_str: str = payload.get("sub")
        if not user_id_str:
            return None

        return uuid.UUID(user_id_str)
    except (JWTError, ValueError):
        return None


def decode_supabase_jwt(token: str) -> uuid.UUID | None:
    jwk = get_jwk_for_token(token)
    try:
        payload = jwt.decode(
            token,
            jwk,
            algorithms=["ES256"],
            audience="authenticated",
        )
        sub = payload.get("sub")

        if not sub:
            raise HTTPException(
                status_code=HTTP_401_UNAUTHORIZED,
                detail="Invalid token subject",
            )
        return uuid.UUID(str(sub))
    except (JWTError, ValueError) as exc:
        raise HTTPException(
            status_code=HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from exc


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),  # noqa: B008
) -> uuid.UUID:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return decode_supabase_jwt(credentials.credentials)
