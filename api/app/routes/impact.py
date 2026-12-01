from flask import Blueprint, g

from app.services.auth import auth_required
from app.services.gamification import citizen_impact, neighbourhood_challenge
from app.utils.responses import ok

bp = Blueprint("impact", __name__, url_prefix="/api/impact")


@bp.get("/me")
@auth_required()
def my_impact():
    """Points et badges de l'utilisateur connecté (gagnés seulement après validation)."""
    return ok(impact=citizen_impact(g.user))


@bp.get("/challenge")
def challenge():
    """Défi des quartiers du mois : public, aucune donnée personnelle."""
    return ok(challenge=neighbourhood_challenge())
