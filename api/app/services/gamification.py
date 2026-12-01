"""Gamification citoyenne : points, badges et défi des quartiers.

Règle de base : on ne récompense jamais l'envoi d'un signalement (cela pousserait aux faux
signalements et aux doublons). Les points ne viennent que d'une décision humaine :
- 10 points quand un modérateur valide le signalement ;
- 20 points de plus quand le dépôt est collecté et que la preuve est vérifiée.
Un signalement rejeté ou en attente ne rapporte rien. Tout est recalculé depuis la base :
aucune table en plus, aucun compteur à tenir à jour.
"""

from dataclasses import dataclass
from datetime import timedelta

from sqlalchemy import case, func

from app.constants import VALIDATED_REPORT_STATUSES, ReportStatus
from app.extensions import db
from app.models import Organisation, Report, User
from app.utils.time import utcnow

POINTS_VALIDATED = 10
POINTS_COMPLETED = 20
CHALLENGE_SIZE = 5
CHALLENGE_DAYS = 30


@dataclass(frozen=True)
class Badge:
    code: str
    label: str
    description: str
    # Compteur suivi : « validated » (signalements validés) ou « completed » (terminés).
    counter: str
    target: int


BADGES = (
    Badge("first", "Premier pas", "Un premier signalement validé", "validated", 1),
    Badge("watch", "Vigie du quartier", "5 signalements validés", "validated", 5),
    Badge("clean", "Quartier plus propre", "3 dépôts collectés et vérifiés", "completed", 3),
    Badge("sentinel", "Sentinelle de la ville", "15 signalements validés", "validated", 15),
)


def citizen_impact(user: User) -> dict:
    """Points, compteurs et badges d'un utilisateur, d'après ses propres signalements."""
    rows = (
        db.session.query(Report.status, func.count(Report.id))
        .filter(Report.user_id == user.id)
        .group_by(Report.status)
        .all()
    )
    by_status = dict(rows)
    validated = sum(by_status.get(status, 0) for status in VALIDATED_REPORT_STATUSES)
    completed = by_status.get(ReportStatus.COMPLETED, 0)
    counters = {
        "submitted": sum(by_status.values()),
        "validated": validated,
        "completed": completed,
    }
    badges = []
    for badge in BADGES:
        current = counters[badge.counter]
        badges.append(
            {
                "code": badge.code,
                "label": badge.label,
                "description": badge.description,
                "earned": current >= badge.target,
                "progress": {"current": min(current, badge.target), "target": badge.target},
            }
        )
    return {
        "points": validated * POINTS_VALIDATED + completed * POINTS_COMPLETED,
        "counters": counters,
        "badges": badges,
        "rules": {"validated": POINTS_VALIDATED, "completed": POINTS_COMPLETED},
    }


def neighbourhood_challenge() -> dict:
    """Défi des quartiers : les zones qui ont le plus de dépôts collectés et vérifiés sur les
    30 derniers jours (une fenêtre glissante, jamais vide en début de mois).

    Aucune donnée personnelle : seulement des comptes par zone (organisation).
    """
    since = utcnow() - timedelta(days=CHALLENGE_DAYS)
    completed = func.sum(
        case((Report.status == ReportStatus.COMPLETED, 1), else_=0)
    ).label("completed")
    validated = func.sum(
        case((Report.status.in_(VALIDATED_REPORT_STATUSES), 1), else_=0)
    ).label("validated")
    rows = (
        db.session.query(Organisation.id, Organisation.name, completed, validated)
        .join(Report, Report.organisation_id == Organisation.id)
        .filter(Organisation.is_active.is_(True), Report.updated_at >= since)
        .group_by(Organisation.id, Organisation.name)
        .order_by(completed.desc(), validated.desc(), Organisation.name)
        .limit(CHALLENGE_SIZE)
        .all()
    )
    return {
        "days": CHALLENGE_DAYS,
        "ranking": [
            {
                "rank": index + 1,
                "organisation_id": row.id,
                "name": row.name,
                "completed": int(row.completed or 0),
                "validated": int(row.validated or 0),
            }
            for index, row in enumerate(rows)
        ],
    }
