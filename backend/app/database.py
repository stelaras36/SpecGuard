import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "specguard.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            requirements_text TEXT NOT NULL,
            submission_text TEXT NOT NULL,
            covered_count INTEGER NOT NULL,
            missing_count INTEGER NOT NULL,
            risks_count INTEGER NOT NULL,
            suggested_tests_count INTEGER NOT NULL,
            summary TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    conn.commit()
    conn.close()


def save_analysis(
    requirements_text: str,
    submission_text: str,
    covered_count: int,
    missing_count: int,
    risks_count: int,
    suggested_tests_count: int,
    summary: str,
):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO analyses (
            requirements_text,
            submission_text,
            covered_count,
            missing_count,
            risks_count,
            suggested_tests_count,
            summary
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            requirements_text,
            submission_text,
            covered_count,
            missing_count,
            risks_count,
            suggested_tests_count,
            summary,
        ),
    )

    conn.commit()
    conn.close()


def get_analyses():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT
            id,
            requirements_text,
            submission_text,
            covered_count,
            missing_count,
            risks_count,
            suggested_tests_count,
            summary,
            created_at
        FROM analyses
        ORDER BY id DESC
        """
    )

    rows = cursor.fetchall()
    conn.close()

    return [dict(row) for row in rows]


def delete_analysis(analysis_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "DELETE FROM analyses WHERE id = ?",
        (analysis_id,),
    )

    conn.commit()
    conn.close()