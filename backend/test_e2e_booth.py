import requests
import json
import sys

BASE_URL = "http://127.0.0.1:8000"

def log_test(step: str, detail: str, passed: bool):
    status_icon = "PASS" if passed else "FAIL"
    print(f"[{status_icon}] {step}: {detail}")
    if not passed:
        print("CRITICAL FAILURE DETECTED!")
        sys.exit(1)

def run_tests():
    print("=" * 60)
    print("STARTING FULL VERIDEX BOOTH DEMO END-TO-END VALIDATION")
    print("=" * 60)

    # 1. Test Server Root Diagnostics
    res = requests.get(f"{BASE_URL}/")
    log_test("Server Root", f"Status: {res.json().get('status')} | DB: {res.json().get('database')}", res.status_code == 200)

    # 2. Test Login Authentication
    login_res = requests.post(f"{BASE_URL}/api/auth/login", json={"username": "demo_officer", "password": "demo123"})
    log_test("Officer Login", f"Token received for: {login_res.json().get('user', {}).get('full_name')}", login_res.status_code == 200)
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # ================================================================
    # TEST CASE 1: VERIFIED CASE (Alexander M. Vance)
    # ================================================================
    print("\n--- RUNNING DEMO CASE 1: VERIFIED CASE (Alexander M. Vance) ---")
    
    # 1. Create Case
    c1_res = requests.post(f"{BASE_URL}/api/cases", json={
        "traveller_name": "ALEXANDER MARCUS VANCE",
        "nationality": "GBR",
        "passport_number": "982736412",
        "demo_mode": "verified"
    }, headers=headers)
    c1 = c1_res.json()
    c1_id = c1["id"]
    log_test("C1: Create Case", f"Case ID: {c1['case_number']}", c1_res.status_code == 201)

    # 2. Upload Passport
    p1_res = requests.post(f"{BASE_URL}/api/documents/upload", data={
        "case_id": c1_id,
        "doc_type": "Passport",
        "use_preset": "case1_passport"
    }, headers=headers)
    p1_id = p1_res.json()["id"]
    log_test("C1: Upload Passport", f"Doc ID: {p1_id}", p1_res.status_code == 200)

    # 3. OCR extracts info
    ocr1_res = requests.post(f"{BASE_URL}/api/documents/{p1_id}/ocr", headers=headers)
    ocr1 = ocr1_res.json()
    log_test("C1: OCR Pipeline", f"Name: {ocr1['extracted_fields']['name']} | Conf: {ocr1['ocr_confidence']}%", ocr1_res.status_code == 200)

    # 4. Document Validation
    val1_res = requests.post(f"{BASE_URL}/api/documents/{p1_id}/validate", headers=headers)
    val1 = val1_res.json()
    log_test("C1: Doc Validation", f"Status: {val1['status']} | Checks: {len(val1['checks'])} passed", val1["status"] == "PASS")

    # 5. Document Forensics
    for1_res = requests.post(f"{BASE_URL}/api/documents/{p1_id}/forensics", headers=headers)
    for1 = for1_res.json()
    log_test("C1: Forensics Analysis", f"Status: {for1['overall_status']} | ELA Score: {for1['ela_score']}%", for1["overall_status"] == "CLEAR")

    # 6. Biometric Face Verification
    face1_res = requests.post(f"{BASE_URL}/api/face/verify", data={
        "case_id": c1_id,
        "use_preset": "case1_live_face"
    }, headers=headers)
    face1 = face1_res.json()
    log_test("C1: Face Biometrics", f"Similarity: {face1['similarity_score']}% | Match: {face1['match_status']}", face1["match_status"] == "MATCH")

    # 7. Upload Visa & ID
    requests.post(f"{BASE_URL}/api/documents/upload", data={"case_id": c1_id, "doc_type": "Visa", "use_preset": "case1_visa"}, headers=headers)
    requests.post(f"{BASE_URL}/api/documents/upload", data={"case_id": c1_id, "doc_type": "ID", "use_preset": "case1_id"}, headers=headers)
    
    # 8. Cross-Document Consistency Check
    cross1_res = requests.post(f"{BASE_URL}/api/verification/cross-check", json={"case_id": c1_id}, headers=headers)
    cross1 = cross1_res.json()
    log_test("C1: Cross-Doc Check", f"Status: {cross1['overall_status']} | Consistent: {cross1['is_consistent']}", cross1["overall_status"] == "CONSISTENT")

    # 9. Identity Graph
    graph1_res = requests.get(f"{BASE_URL}/api/identity/{c1_id}/graph", headers=headers)
    graph1 = graph1_res.json()
    log_test("C1: Identity Graph", f"Nodes: {graph1['node_count']} | Links: {graph1['relationship_count']}", graph1["node_count"] >= 6)

    # 10. Explainable Risk Intelligence
    risk1_res = requests.post(f"{BASE_URL}/api/risk/analyze", json={"case_id": c1_id}, headers=headers)
    risk1 = risk1_res.json()
    log_test("C1: Risk Assessment", f"Score: {risk1['overall_score']}/100 | Level: {risk1['risk_level']}", risk1["risk_level"] == "LOW")

    # 11. Officer Decision
    dec1_res = requests.post(f"{BASE_URL}/api/cases/{c1_id}/decision", json={
        "decision": "APPROVE",
        "comments": "All biometric, forensic, and physical parameters verified genuine."
    }, headers=headers)
    log_test("C1: Officer Decision", f"Decision: {dec1_res.json()['decision']}", dec1_res.json()["decision"] == "APPROVE")

    # 12. Audit Trail
    audit1_res = requests.get(f"{BASE_URL}/api/audit/{c1_id}", headers=headers)
    log_test("C1: Audit Trail", f"Entries recorded: {len(audit1_res.json())}", len(audit1_res.json()) >= 7)

    # ================================================================
    # TEST CASE 2: SUSPICIOUS CASE (Viktor K. Petrov)
    # ================================================================
    print("\n--- RUNNING DEMO CASE 2: SUSPICIOUS CASE (Viktor K. Petrov) ---")
    
    # 1. Create Case
    c2_res = requests.post(f"{BASE_URL}/api/cases", json={
        "traveller_name": "VIKTOR KONSTANTIN PETROV",
        "nationality": "ELB",
        "passport_number": "774192834",
        "demo_mode": "suspicious"
    }, headers=headers)
    c2 = c2_res.json()
    c2_id = c2["id"]
    log_test("C2: Create Case", f"Case ID: {c2['case_number']}", c2_res.status_code == 201)

    # 2. Upload Passport
    p2_res = requests.post(f"{BASE_URL}/api/documents/upload", data={
        "case_id": c2_id,
        "doc_type": "Passport",
        "use_preset": "case2_passport"
    }, headers=headers)
    p2_id = p2_res.json()["id"]
    log_test("C2: Upload Passport", f"Doc ID: {p2_id}", p2_res.status_code == 200)

    # 3. OCR extracts info
    ocr2_res = requests.post(f"{BASE_URL}/api/documents/{p2_id}/ocr", headers=headers)
    ocr2 = ocr2_res.json()
    log_test("C2: OCR Pipeline", f"Name: {ocr2['extracted_fields']['name']}", ocr2_res.status_code == 200)

    # 4. Document Validation (Shows warning)
    val2_res = requests.post(f"{BASE_URL}/api/documents/{p2_id}/validate", headers=headers)
    val2 = val2_res.json()
    log_test("C2: Doc Validation", f"Status: {val2['status']}", val2["status"] == "WARNING")

    # 5. Document Forensics (Shows REVIEW REQUIRED)
    for2_res = requests.post(f"{BASE_URL}/api/documents/{p2_id}/forensics", headers=headers)
    for2 = for2_res.json()
    log_test("C2: Forensics Analysis", f"Status: {for2['overall_status']} | Anomaly Detected: {for2['tamper_detected']}", for2["overall_status"] == "REVIEW REQUIRED")

    # 6. Biometric Face Verification (Shows REVIEW)
    face2_res = requests.post(f"{BASE_URL}/api/face/verify", data={
        "case_id": c2_id,
        "use_preset": "case2_live_face"
    }, headers=headers)
    face2 = face2_res.json()
    log_test("C2: Face Biometrics", f"Similarity: {face2['similarity_score']}% | Match: {face2['match_status']}", face2["match_status"] == "REVIEW")

    # 7. Upload Visa & ID with altered DOB
    requests.post(f"{BASE_URL}/api/documents/upload", data={"case_id": c2_id, "doc_type": "Visa", "use_preset": "case2_visa"}, headers=headers)
    requests.post(f"{BASE_URL}/api/documents/upload", data={"case_id": c2_id, "doc_type": "ID", "use_preset": "case2_id"}, headers=headers)

    # 8. Cross-Document Consistency Check (Flags DOB Mismatch: 2007 vs 2008)
    cross2_res = requests.post(f"{BASE_URL}/api/verification/cross-check", json={"case_id": c2_id}, headers=headers)
    cross2 = cross2_res.json()
    log_test("C2: Cross-Doc Check", f"Status: {cross2['overall_status']} | Mismatches: {len(cross2['mismatched_fields'])}", cross2["overall_status"] == "MISMATCH")

    # 9. Identity Graph
    graph2_res = requests.get(f"{BASE_URL}/api/identity/{c2_id}/graph", headers=headers)
    graph2 = graph2_res.json()
    log_test("C2: Identity Graph", f"Nodes: {graph2['node_count']} | Links: {graph2['relationship_count']}", graph2["node_count"] >= 7)

    # 10. Explainable Risk Intelligence (Level: MEDIUM, Score >= 40, "WHY?" reasons)
    risk2_res = requests.post(f"{BASE_URL}/api/risk/analyze", json={"case_id": c2_id}, headers=headers)
    risk2 = risk2_res.json()
    log_test("C2: Risk Assessment", f"Score: {risk2['overall_score']}/100 | Level: {risk2['risk_level']} | Reasons: {len(risk2['factors'])}", risk2["risk_level"] == "MEDIUM")

    # 11. Officer Decision: FLAG FOR REVIEW
    dec2_res = requests.post(f"{BASE_URL}/api/cases/{c2_id}/decision", json={
        "decision": "FLAG FOR REVIEW",
        "comments": "DOB discrepancy on National ID (2008 vs 2007) and ELA photo compression anomaly detected."
    }, headers=headers)
    log_test("C2: Officer Decision", f"Decision: {dec2_res.json()['decision']}", dec2_res.json()["decision"] == "FLAG FOR REVIEW")

    # 12. Audit Trail
    audit2_res = requests.get(f"{BASE_URL}/api/audit/{c2_id}", headers=headers)
    log_test("C2: Audit Trail", f"Entries recorded: {len(audit2_res.json())}", len(audit2_res.json()) >= 7)

    print("\n" + "=" * 60)
    print("ALL 15 STEPS VERIFIED FOR BOTH DEMO MODES WITH 100% SUCCESS!")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
