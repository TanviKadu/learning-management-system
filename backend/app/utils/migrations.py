from sqlalchemy import inspect, text


def add_column_if_missing(engine, table_name: str, column_name: str, column_sql: str):
    inspector = inspect(engine)
    columns = [column["name"] for column in inspector.get_columns(table_name)]
    if column_name not in columns:
        with engine.begin() as connection:
            connection.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {column_sql}"))


def run_simple_migrations(engine):
    # These lightweight migrations keep an existing local SQLite database working.
    # New databases are still created normally from SQLAlchemy models.
    add_column_if_missing(engine, "quizzes", "description", "description TEXT")
    add_column_if_missing(engine, "quizzes", "duration_minutes", "duration_minutes INTEGER DEFAULT 10")
    add_column_if_missing(engine, "quizzes", "passing_score", "passing_score INTEGER DEFAULT 50")
    add_column_if_missing(engine, "quizzes", "is_active", "is_active BOOLEAN DEFAULT 1")
    add_column_if_missing(engine, "quizzes", "created_at", "created_at DATETIME")
    add_column_if_missing(engine, "quiz_attempts", "percentage", "percentage INTEGER DEFAULT 0 NOT NULL")
    add_column_if_missing(engine, "quiz_attempts", "passed", "passed BOOLEAN DEFAULT 0")
    add_column_if_missing(engine, "quiz_attempts", "time_taken_seconds", "time_taken_seconds INTEGER DEFAULT 0")
