"""Catégorie « déchets électroniques » (DEEE) : signalement, modération et bases existantes."""

from app.extensions import db


def test_electronic_report_goes_through_moderation(api):
    report = api.create_report(citizen_category="electronic").get_json()["report"]
    assert report["category"] == "electronic"
    approved = api.moderate(report["id"], action="approve").get_json()
    assert approved["mission"]["waste_type"] == "electronic"
    by_category = {row["category"]: row for row in api.stats()["reports_by_category"]}
    assert by_category["electronic"] == {
        "category": "electronic", "label": "Déchets électroniques", "count": 1,
    }


def test_old_database_accepts_electronic_after_upgrade(app, api):
    """Une base créée avant la catégorie (contrainte à 5 valeurs) est mise à niveau."""
    from app.schema import upgrade_schema

    with app.app_context(), db.engine.connect() as connection:
        stored = connection.exec_driver_sql(
            "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'tariffs'"
        ).scalar()
        old = stored.replace(", 'electronic'", "").replace("CREATE TABLE tariffs", "CREATE TABLE t_old")
        connection.exec_driver_sql("PRAGMA foreign_keys=OFF")
        connection.exec_driver_sql(old)
        connection.exec_driver_sql("INSERT INTO t_old SELECT * FROM tariffs")
        connection.exec_driver_sql("DROP TABLE tariffs")
        connection.exec_driver_sql("ALTER TABLE t_old RENAME TO tariffs")
        connection.commit()
        connection.exec_driver_sql("PRAGMA foreign_keys=ON")

    with app.app_context():
        assert upgrade_schema() == ["tariffs (reconstruite)"]
        assert upgrade_schema() == []  # idempotent
        rebuilt = db.session.execute(
            db.text("SELECT sql FROM sqlite_master WHERE name = 'tariffs'")
        ).scalar()
        assert "'electronic'" in rebuilt
