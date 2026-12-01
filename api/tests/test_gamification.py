"""Gamification : points et badges gagnés seulement après une décision humaine."""


def _impact(api, login="citoyen-demo"):
    response = api.client.get("/api/impact/me", headers=api.headers(login))
    assert response.status_code == 200
    return response.get_json()["impact"]


def _badge(impact, code):
    return next(badge for badge in impact["badges"] if badge["code"] == code)


def test_points_come_only_after_validation_and_verified_collection(api):
    before = _impact(api)

    report = api.create_report(login="citoyen-demo", citizen_category="plastic").get_json()["report"]
    after_send = _impact(api)
    assert after_send["points"] == before["points"]  # envoyer ne rapporte rien
    assert after_send["counters"]["submitted"] == before["counters"]["submitted"] + 1

    mission = api.moderate(report["id"], action="approve").get_json()["mission"]
    after_approval = _impact(api)
    assert after_approval["points"] == before["points"] + 10
    assert _badge(after_approval, "first")["earned"] is True

    api.accept(mission["id"])
    proof = api.proof(mission["id"]).get_json()["proof"]
    api.verify(proof["id"], "verified")
    after_collection = _impact(api)
    assert after_collection["points"] == before["points"] + 30
    assert after_collection["counters"]["completed"] == before["counters"]["completed"] + 1


def test_rejected_report_earns_nothing(api):
    before = _impact(api)
    report = api.create_report(login="citoyen-demo").get_json()["report"]
    api.moderate(report["id"], action="reject", rejection_reason="Photo floue")
    assert _impact(api)["points"] == before["points"]


def test_impact_requires_an_account(client):
    assert client.get("/api/impact/me").status_code == 401


def test_neighbourhood_challenge_is_public_and_counts_completed_deposits(api):
    report, mission = api.approved_mission()
    api.accept(mission["id"])
    proof = api.proof(mission["id"]).get_json()["proof"]
    api.verify(proof["id"], "verified")

    response = api.client.get("/api/impact/challenge")
    assert response.status_code == 200
    challenge = response.get_json()["challenge"]
    assert challenge["ranking"], challenge
    first = challenge["ranking"][0]
    assert first["rank"] == 1
    assert first["completed"] >= 1
    assert set(first) == {"rank", "organisation_id", "name", "completed", "validated"}
