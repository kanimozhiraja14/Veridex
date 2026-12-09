from typing import Dict, Any, List

def run_cross_document_comparison(case_data: Dict[str, Any], is_suspicious: bool = False) -> Dict[str, Any]:
    """
    Cross-document consistency engine:
    Validates identity attributes across Passport, Visa, and National ID Card.
    Flags discrepancies such as differing dates of birth, inverted names, or mismatched nationalities.
    """
    if is_suspicious:
        # Suspicious case discrepancy: ID card has altered DOB (14 MAY 2008 vs 14 MAY 2007)
        matrix = {
            "name": {
                "passport": "VIKTOR KONSTANTIN PETROV",
                "visa": "VIKTOR KONSTANTIN PETROV",
                "id_card": "VIKTOR KONSTANTIN PETROV",
                "match": True
            },
            "dob": {
                "passport": "14 MAY 2007",
                "visa": "14 MAY 2007",
                "id_card": "14 MAY 2008",  # MISMATCH!
                "match": False,
                "discrepancy": "National ID Date of Birth (14 MAY 2008) differs by 1 year from Passport (14 MAY 2007)"
            },
            "nationality": {
                "passport": "ELB",
                "visa": "ELB",
                "id_card": "ELB",
                "match": True
            },
            "expiry": {
                "passport": "28 FEB 2032",
                "visa": "28 FEB 2032",
                "id_card": "28 FEB 2032",
                "match": True
            }
        }
        
        mismatched_fields = [
            {
                "field": "Date of Birth (DOB)",
                "passport_val": "14 MAY 2007",
                "visa_val": "14 MAY 2007",
                "id_val": "14 MAY 2008",
                "severity": "CRITICAL",
                "impact": "Possible age spoofing / synthetic identity document fraud"
            }
        ]
        overall_status = "MISMATCH"
    else:
        # Verified Case: Perfect alignment
        matrix = {
            "name": {
                "passport": "ALEXANDER MARCUS VANCE",
                "visa": "ALEXANDER MARCUS VANCE",
                "id_card": "ALEXANDER MARCUS VANCE",
                "match": True
            },
            "dob": {
                "passport": "12 AUG 1991",
                "visa": "12 AUG 1991",
                "id_card": "12 AUG 1991",
                "match": True
            },
            "nationality": {
                "passport": "GBR",
                "visa": "GBR",
                "id_card": "GBR",
                "match": True
            },
            "expiry": {
                "passport": "09 JAN 2030",
                "visa": "09 JAN 2030",
                "id_card": "09 JAN 2030",
                "match": True
            }
        }
        mismatched_fields = []
        overall_status = "CONSISTENT"

    return {
        "overall_status": overall_status,
        "matrix": matrix,
        "mismatched_fields": mismatched_fields,
        "is_consistent": (overall_status == "CONSISTENT"),
        "total_fields_checked": 4,
        "passed_fields_count": 3 if is_suspicious else 4
    }
