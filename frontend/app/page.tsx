"use client";

import { useMemo, useState } from "react";

type RiskItem = {
  level: string;
  message: string;
};

type AmbiguityItem = {
  requirement: string;
  message: string;
};

type ScoreData = {
  coverage_score: number;
  risk_level: string;
  clarity_score: string;
};

type PriorityFixes = {
  top_priority_fix: string;
  next_recommended_action: string;
  why_it_matters: string;
};

type AnalyzeResponse = {
  covered: string[];
  missing: string[];
  risks: RiskItem[];
  ambiguities: AmbiguityItem[];
  suggested_tests: string[];
  summary: string;
  scores: ScoreData;
  priority_fixes: PriorityFixes;
};

type HistoryItem = {
  id: number;
  requirements_text: string;
  submission_text: string;
  covered_count: number;
  missing_count: number;
  risks_count: number;
  suggested_tests_count: number;
  summary: string;
  created_at: string;
};

export default function Home() {
  const [requirementsText, setRequirementsText] = useState("");
  const [submissionText, setSubmissionText] = useState("");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);
  const [historySearch, setHistorySearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fillSampleData = () => {
    setRequirementsText(`- Password must be hashed
- Only admins can delete users
- Duplicate email must be rejected`);

    setSubmissionText(
      "The system has login, user registration, email validation, and an admin panel."
    );
  };

  const clearAll = () => {
    setRequirementsText("");
    setSubmissionText("");
    setResult(null);
    setError("");
    setSelectedHistoryItem(null);
  };

  const loadHistory = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/history");
      if (!response.ok) {
        throw new Error("History request failed.");
      }

      const data: HistoryItem[] = await response.json();
      setHistory(data);
    } catch {
      console.log("Could not load history.");
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requirements_text: requirementsText,
          submission_text: submissionText,
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis request failed.");
      }

      const data: AnalyzeResponse = await response.json();
      setResult(data);
      await loadHistory();
    } catch {
      setError("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItemIntoForm = (item: HistoryItem) => {
    setRequirementsText(item.requirements_text);
    setSubmissionText(item.submission_text);
    setSelectedHistoryItem(item);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteHistoryItem = async (analysisId: number) => {
    const confirmed = window.confirm(`Delete analysis #${analysisId}?`);

    if (!confirmed) return;

    try {
      const response = await fetch(`http://127.0.0.1:8000/history/${analysisId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete request failed.");
      }

      if (selectedHistoryItem?.id === analysisId) {
        setSelectedHistoryItem(null);
      }

      await loadHistory();
    } catch {
      setError("Could not delete history item.");
    }
  };

  const copySummary = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result.summary);
      alert("Summary copied.");
    } catch {
      alert("Could not copy summary.");
    }
  };

  const copyFullResult = async () => {
    if (!result) return;

    const text = `SpecGuard Analysis Result

Summary:
${result.summary}

Scores:
- Coverage Score: ${result.scores.coverage_score}%
- Risk Level: ${result.scores.risk_level}
- Clarity Score: ${result.scores.clarity_score}

Priority Fixes:
- Top Priority Fix: ${result.priority_fixes.top_priority_fix}
- Next Recommended Action: ${result.priority_fixes.next_recommended_action}
- Why It Matters: ${result.priority_fixes.why_it_matters}

Covered:
${result.covered.length ? result.covered.map((item) => `- ${item}`).join("\n") : "- None"}

Missing:
${result.missing.length ? result.missing.map((item) => `- ${item}`).join("\n") : "- None"}

Risks:
${
  result.risks.length
    ? result.risks.map((item) => `- [${item.level}] ${item.message}`).join("\n")
    : "- None"
}

Ambiguities:
${
  result.ambiguities.length
    ? result.ambiguities
        .map((item) => `- Requirement: ${item.requirement}\n  ${item.message}`)
        .join("\n")
    : "- None"
}

Suggested Tests:
${result.suggested_tests.length ? result.suggested_tests.map((item) => `- ${item}`).join("\n") : "- None"}
`;

    try {
      await navigator.clipboard.writeText(text);
      alert("Full result copied.");
    } catch {
      alert("Could not copy full result.");
    }
  };

  const exportJson = () => {
    if (!result) return;

    const exportData = {
      requirements_text: requirementsText,
      submission_text: submissionText,
      result,
      exported_at: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `specguard-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();

    if (!q) return history;

    return history.filter((item) => {
      return (
        item.summary.toLowerCase().includes(q) ||
        item.requirements_text.toLowerCase().includes(q) ||
        item.submission_text.toLowerCase().includes(q) ||
        String(item.id).includes(q)
      );
    });
  }, [history, historySearch]);

  const riskBadgeClass = (level: string) => {
    switch (level.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-amber-100 text-amber-800";
      case "low":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const scoreBadgeClass = (value: string) => {
    switch (value.toLowerCase()) {
      case "high":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-amber-100 text-amber-800";
      case "low":
        return "bg-red-100 text-red-800";
      case "minimal":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-5xl font-bold tracking-tight">SpecGuard</h1>
          <p className="mt-3 text-lg text-slate-600">
            Smart requirements and submission analyzer for specs, docs, and code.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Paste requirements on the left, submission text on the right, and
            review detected coverage, missing items, risks, ambiguities, and suggested tests.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Requirements / Spec
            </label>
            <textarea
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              className="min-h-[280px] w-full rounded-xl border border-slate-300 p-4 outline-none transition focus:border-slate-500"
              placeholder={`- Password must be hashed
- Only admins can delete users
- Duplicate email must be rejected`}
            />
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Code / Submission / Docs
            </label>
            <textarea
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              className="min-h-[280px] w-full rounded-xl border border-slate-300 p-4 outline-none transition focus:border-slate-500"
              placeholder="Paste code, implementation notes, API summary, or documentation here..."
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="rounded-xl bg-slate-900 px-6 py-3 text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>

          <button
            onClick={fillSampleData}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-slate-800 transition hover:bg-slate-100"
          >
            Fill Sample
          </button>

          <button
            onClick={clearAll}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-slate-800 transition hover:bg-slate-100"
          >
            Clear
          </button>

          <button
            onClick={loadHistory}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-slate-800 transition hover:bg-slate-100"
          >
            Load History
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-700 shadow-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Coverage Score</p>
                <p className="mt-2 text-3xl font-bold">{result.scores.coverage_score}%</p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Risk Level</p>
                <div className="mt-3">
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreBadgeClass(
                      result.scores.risk_level
                    )}`}
                  >
                    {result.scores.risk_level}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Clarity Score</p>
                <div className="mt-3">
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreBadgeClass(
                      result.scores.clarity_score
                    )}`}
                  >
                    {result.scores.clarity_score}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-indigo-900">Priority Fixes</h2>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-white p-4">
                  <p className="text-sm font-semibold text-slate-500">Top Priority Fix</p>
                  <p className="mt-2 text-sm text-slate-800">
                    {result.priority_fixes.top_priority_fix}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4">
                  <p className="text-sm font-semibold text-slate-500">
                    Next Recommended Action
                  </p>
                  <p className="mt-2 text-sm text-slate-800">
                    {result.priority_fixes.next_recommended_action}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4">
                  <p className="text-sm font-semibold text-slate-500">Why It Matters</p>
                  <p className="mt-2 text-sm text-slate-800">
                    {result.priority_fixes.why_it_matters}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
                Covered: {result.covered.length}
              </span>
              <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-800">
                Missing: {result.missing.length}
              </span>
              <span className="rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-800">
                Risks: {result.risks.length}
              </span>
              <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-medium text-violet-800">
                Ambiguities: {result.ambiguities.length}
              </span>
              <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-800">
                Suggested Tests: {result.suggested_tests.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={copySummary}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
              >
                Copy Summary
              </button>

              <button
                onClick={copyFullResult}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
              >
                Copy Full Result
              </button>

              <button
                onClick={exportJson}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
              >
                Export JSON
              </button>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold">Summary</h2>
              <p className="mt-3 text-slate-700">{result.summary}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-green-800">Covered</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-800">
                  {result.covered.length > 0 ? (
                    result.covered.map((item, index) => <li key={index}>{item}</li>)
                  ) : (
                    <li>No covered requirements found.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-amber-800">Missing</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-800">
                  {result.missing.length > 0 ? (
                    result.missing.map((item, index) => <li key={index}>{item}</li>)
                  ) : (
                    <li>No missing requirements found.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-red-800">Risks</h3>
                <ul className="mt-4 space-y-3 pl-0 text-slate-800">
                  {result.risks.length > 0 ? (
                    result.risks.map((item, index) => (
                      <li key={index} className="list-none rounded-xl bg-white p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${riskBadgeClass(
                              item.level
                            )}`}
                          >
                            {item.level}
                          </span>
                        </div>
                        <p className="mt-2 text-sm">{item.message}</p>
                      </li>
                    ))
                  ) : (
                    <li className="list-disc pl-5">No major risks detected.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-violet-800">Ambiguities</h3>
                <ul className="mt-4 space-y-3 pl-0 text-slate-800">
                  {result.ambiguities.length > 0 ? (
                    result.ambiguities.map((item, index) => (
                      <li key={index} className="list-none rounded-xl bg-white p-3">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.requirement}
                        </p>
                        <p className="mt-2 text-sm text-slate-700">{item.message}</p>
                      </li>
                    ))
                  ) : (
                    <li className="list-disc pl-5">No ambiguities detected.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm md:col-span-2">
                <h3 className="text-xl font-semibold text-blue-800">
                  Suggested Tests
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-800">
                  {result.suggested_tests.length > 0 ? (
                    result.suggested_tests.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))
                  ) : (
                    <li>No suggested tests generated.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-2xl font-bold">Analysis History</h2>

              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search history by id, summary, requirements, or submission..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-slate-500 md:max-w-md"
              />
            </div>

            <div className="mt-4 space-y-4">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-700">
                        Analysis #{item.id}
                      </p>
                      <p className="text-xs text-slate-500">{item.created_at}</p>
                    </div>

                    <p className="mt-2 text-sm text-slate-700">{item.summary}</p>

                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">
                        Covered: {item.covered_count}
                      </span>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
                        Missing: {item.missing_count}
                      </span>
                      <span className="rounded-full bg-red-100 px-3 py-1 text-red-800">
                        Risks: {item.risks_count}
                      </span>
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-800">
                        Suggested Tests: {item.suggested_tests_count}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={() => setSelectedHistoryItem(item)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
                      >
                        View Details
                      </button>

                      <button
                        onClick={() => loadHistoryItemIntoForm(item)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
                      >
                        Load Into Form
                      </button>

                      <button
                        onClick={() => handleDeleteHistoryItem(item.id)}
                        className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm text-red-700 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-500">
                  No history items matched your search.
                </div>
              )}
            </div>
          </div>
        )}

        {selectedHistoryItem && (
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold">
                Analysis #{selectedHistoryItem.id} Details
              </h2>
              <button
                onClick={() => setSelectedHistoryItem(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Created at: {selectedHistoryItem.created_at}
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-lg font-semibold">Requirements</h3>
                <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedHistoryItem.requirements_text}
                </pre>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-lg font-semibold">Submission</h3>
                <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
                  {selectedHistoryItem.submission_text}
                </pre>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 p-4">
              <h3 className="text-lg font-semibold">Summary</h3>
              <p className="mt-2 text-slate-700">{selectedHistoryItem.summary}</p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-green-100 px-3 py-1 text-green-800">
                  Covered: {selectedHistoryItem.covered_count}
                </span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
                  Missing: {selectedHistoryItem.missing_count}
                </span>
                <span className="rounded-full bg-red-100 px-3 py-1 text-red-800">
                  Risks: {selectedHistoryItem.risks_count}
                </span>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-800">
                  Suggested Tests: {selectedHistoryItem.suggested_tests_count}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}