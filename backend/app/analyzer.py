def normalize_text(text: str) -> str:
    return text.lower().strip()


def requirement_keywords(requirement: str):
    req = normalize_text(requirement)

    keyword_map = {
        "password": ["password", "passwd", "credential"],
        "hashed": ["hash", "hashed", "hashing", "bcrypt", "argon2", "sha"],
        "admin": ["admin", "administrator", "role", "permission", "authorized"],
        "delete": ["delete", "remove", "destroy"],
        "duplicate": ["duplicate", "unique", "already exists", "exists"],
        "email": ["email", "mail"],
        "rejected": ["reject", "validation", "invalid", "error", "prevent", "blocked"],
        "login": ["login", "sign in", "signin", "authentication", "auth"],
        "registration": ["register", "registration", "sign up", "signup", "create account"],
    }

    words = req.replace("-", " ").split()
    expanded_keywords = []

    for word in words:
        if word in keyword_map:
            expanded_keywords.extend(keyword_map[word])
        else:
            expanded_keywords.append(word)

    return list(dict.fromkeys(expanded_keywords))


def is_requirement_covered(requirement: str, submission_text: str) -> bool:
    req = normalize_text(requirement)
    submission = normalize_text(submission_text)
    keywords = requirement_keywords(req)

    score = 0
    for keyword in keywords:
        if keyword in submission:
            score += 1

    if "password" in req and "hashed" in req:
        return any(k in submission for k in ["hash", "hashed", "hashing", "bcrypt", "argon2", "sha"])

    if "admin" in req and "delete" in req:
        has_admin = any(k in submission for k in ["admin", "administrator", "role", "permission"])
        has_delete = any(k in submission for k in ["delete", "remove", "destroy"])
        return has_admin and has_delete

    if "duplicate" in req and "email" in req:
        has_email = any(k in submission for k in ["email", "mail"])
        has_validation = any(
            k in submission
            for k in ["duplicate", "unique", "already exists", "validation", "invalid", "error", "prevent"]
        )
        return has_email and has_validation

    return score >= max(1, min(2, len(keywords) // 2))


def detect_ambiguities(requirements):
    ambiguities = []

    vague_terms = [
        "secure",
        "fast",
        "efficient",
        "appropriate",
        "proper",
        "good",
        "better",
        "quick",
        "easy",
        "user-friendly",
        "optimized",
    ]

    for req in requirements:
        req_lower = normalize_text(req)

        matched_vague_terms = [term for term in vague_terms if term in req_lower]
        if matched_vague_terms:
            ambiguities.append(
                {
                    "requirement": req,
                    "message": f"Requirement may be vague because it uses subjective wording: {', '.join(matched_vague_terms)}.",
                }
            )

        if "password" in req_lower and "hashed" not in req_lower and "length" not in req_lower:
            ambiguities.append(
                {
                    "requirement": req,
                    "message": "Password-related requirement exists, but it does not clearly specify strength, length, or hashing expectations.",
                }
            )

        if "admin" in req_lower and "delete" not in req_lower and "permission" not in req_lower:
            ambiguities.append(
                {
                    "requirement": req,
                    "message": "Admin-related requirement exists, but expected admin actions or permission boundaries are not clearly defined.",
                }
            )

        if "email" in req_lower and "duplicate" not in req_lower and "unique" not in req_lower:
            ambiguities.append(
                {
                    "requirement": req,
                    "message": "Email-related requirement exists, but uniqueness or validation behavior is not clearly specified.",
                }
            )

    return ambiguities


def calculate_scores(covered, missing, risks, ambiguities):
    total_requirements = len(covered) + len(missing)

    if total_requirements == 0:
        coverage_score = 0
    else:
        coverage_score = round((len(covered) / total_requirements) * 100)

    has_high_risk = any(risk["level"].lower() == "high" for risk in risks)

    if has_high_risk:
        risk_level = "High"
    elif len(risks) >= 2:
        risk_level = "Medium"
    elif len(risks) == 1:
        risk_level = "Low"
    else:
        risk_level = "Minimal"

    if len(ambiguities) == 0:
        clarity_score = "High"
    elif len(ambiguities) <= 2:
        clarity_score = "Medium"
    else:
        clarity_score = "Low"

    return {
        "coverage_score": coverage_score,
        "risk_level": risk_level,
        "clarity_score": clarity_score,
    }


def build_priority_fixes(missing, risks, ambiguities):
    top_priority_fix = "No urgent fixes detected."
    next_recommended_action = "Review results and refine requirements or implementation."
    why_it_matters = "Clearer requirements and implementation alignment improve delivery quality."

    high_risks = [r for r in risks if r["level"].lower() == "high"]
    medium_risks = [r for r in risks if r["level"].lower() == "medium"]

    missing_lower = [m.lower() for m in missing]

    if any("password" in m and "hash" in m for m in missing_lower):
        top_priority_fix = "Implement password hashing."
        next_recommended_action = "Use bcrypt, Argon2, or another secure password hashing approach."
        why_it_matters = "Plain or weak password handling is a major security risk."
    elif high_risks:
        top_priority_fix = high_risks[0]["message"]
        next_recommended_action = "Resolve the highest-severity security or validation issue first."
        why_it_matters = "High-severity issues can create direct security or integrity problems."
    elif any("admin" in m and "delete" in m for m in missing_lower):
        top_priority_fix = "Restrict delete actions to authorized admin users."
        next_recommended_action = "Add role checks and enforce authorization before delete operations."
        why_it_matters = "Missing authorization controls can lead to unsafe or unauthorized actions."
    elif any("duplicate" in m and "email" in m for m in missing_lower):
        top_priority_fix = "Add duplicate email validation."
        next_recommended_action = "Enforce uniqueness checks and return clear validation errors."
        why_it_matters = "Duplicate records can break integrity and user account flows."
    elif medium_risks:
        top_priority_fix = medium_risks[0]["message"]
        next_recommended_action = "Clarify and implement the requirement that caused the medium-risk finding."
        why_it_matters = "Medium-risk issues often lead to incomplete or misleading functionality."
    elif ambiguities:
        top_priority_fix = f"Clarify ambiguous requirement: {ambiguities[0]['requirement']}"
        next_recommended_action = "Rewrite vague requirements using measurable, testable wording."
        why_it_matters = "Ambiguous requirements lead to inconsistent implementation and testing."

    return {
        "top_priority_fix": top_priority_fix,
        "next_recommended_action": next_recommended_action,
        "why_it_matters": why_it_matters,
    }


def analyze_text(requirements_text: str, submission_text: str):
    covered = []
    missing = []
    risks = []
    ambiguities = []
    suggested_tests = []

    requirements = [
        line.strip("-• ").strip()
        for line in requirements_text.splitlines()
        if line.strip()
    ]

    submission_lower = normalize_text(submission_text)

    for req in requirements:
        if is_requirement_covered(req, submission_lower):
            covered.append(req)
        else:
            missing.append(req)

    ambiguities = detect_ambiguities(requirements)

    if "password" in requirements_text.lower() and not any(
        k in submission_lower for k in ["hash", "hashed", "hashing", "bcrypt", "argon2", "sha"]
    ):
        risks.append(
            {
                "level": "High",
                "message": "Password requirement detected but hashing was not found in submission.",
            }
        )

    if "admin" in requirements_text.lower() and "delete" in requirements_text.lower():
        has_admin = any(k in submission_lower for k in ["admin", "administrator", "role", "permission"])
        has_delete = any(k in submission_lower for k in ["delete", "remove", "destroy"])
        if has_admin and not has_delete:
            risks.append(
                {
                    "level": "Medium",
                    "message": "Admin capabilities are mentioned, but delete control is not clearly implemented.",
                }
            )

    if "email" in requirements_text.lower():
        has_email = "email" in submission_lower or "mail" in submission_lower
        has_duplicate_check = any(
            k in submission_lower for k in ["duplicate", "unique", "already exists", "validation", "invalid"]
        )
        if has_email and not has_duplicate_check:
            risks.append(
                {
                    "level": "Medium",
                    "message": "Email handling is mentioned, but duplicate/unique validation is unclear.",
                }
            )

    for req in missing:
        suggested_tests.append(f"Test case: verify requirement '{req}' is handled correctly.")

    scores = calculate_scores(covered, missing, risks, ambiguities)
    priority_fixes = build_priority_fixes(missing, risks, ambiguities)

    return {
        "covered": covered,
        "missing": missing,
        "risks": risks,
        "ambiguities": ambiguities,
        "suggested_tests": suggested_tests,
        "summary": f"{len(covered)} covered, {len(missing)} missing requirements detected.",
        "scores": scores,
        "priority_fixes": priority_fixes,
    }