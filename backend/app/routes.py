from fastapi import APIRouter
from pydantic import BaseModel

from app.analyzer import analyze_text
from app.database import save_analysis, get_analyses, delete_analysis

router = APIRouter()


class AnalyzeRequest(BaseModel):
    requirements_text: str
    submission_text: str


@router.post("/analyze")
def analyze(request: AnalyzeRequest):
    result = analyze_text(request.requirements_text, request.submission_text)

    save_analysis(
        requirements_text=request.requirements_text,
        submission_text=request.submission_text,
        covered_count=len(result["covered"]),
        missing_count=len(result["missing"]),
        risks_count=len(result["risks"]),
        suggested_tests_count=len(result["suggested_tests"]),
        summary=result["summary"],
    )

    return result


@router.get("/history")
def history():
    return get_analyses()


@router.delete("/history/{analysis_id}")
def delete_history_item(analysis_id: int):
    delete_analysis(analysis_id)
    return {"message": f"Analysis {analysis_id} deleted successfully."}