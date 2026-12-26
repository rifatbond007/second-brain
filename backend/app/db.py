from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

engine = create_engine(get_settings().database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Iterator[Session]:
    with SessionLocal() as db:
        yield db


# "function" scope returns the connection before background agents start; the default
# would hold it, idle, until they finish.
DB = Annotated[Session, Depends(get_db, scope="function")]


def init_db() -> None:
    from . import models  # noqa: F401  (registers the tables)

    with engine.begin() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
    Base.metadata.create_all(engine)
    # create_all doesn't touch existing tables, so columns added later are listed here.
    with engine.begin() as conn:
        conn.execute(
            text(
                "ALTER TABLE cvs ADD COLUMN IF NOT EXISTS parent_id UUID UNIQUE"
                " REFERENCES cvs(id) ON DELETE CASCADE, ADD COLUMN IF NOT EXISTS changes JSONB"
            )
        )
