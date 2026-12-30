import React, { useState } from "react";
import { ModuleShell } from "./ModuleShell";
import {
  generateGroundedResponse,
  runQualityCheck,
  type SupportedLang,
} from "../../services/aiResponseService";
import { StatusBadge } from "../../components/StatusBadge";

export const AiResponseWriterPage: React.FC = () => {
  const [disputeId, setDisputeId] = useState("CB-DEMO-001");
  const [reasonLabel, setReasonLabel] = useState("Product Not Received");
  const [amountFormatted, setAmountFormatted] = useState("$0.00");
  const [language, setLanguage] = useState<SupportedLang>("en");
  const [evidenceText, setEvidenceText] = useState("");
  const [missingText, setMissingText] = useState("Delivery signature, Carrier tracking");
  const [draft, setDraft] = useState("");
  const [qcResult, setQcResult] = useState<{
    passed: boolean;
    issues: string[];
  } | null>(null);

  const verifiedEvidence = evidenceText
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const missingEvidence = missingText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <ModuleShell
      title="AI Response Writer"
      phase={8}
      description="Evidence-grounded bank representment writer (EN / ES / FR). Never invents proof or auto-submits."
      statusLabel="Draft Sandbox"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 16,
        }}
      >
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <input
            value={disputeId}
            onChange={(e) => setDisputeId(e.target.value)}
            placeholder="Dispute ID"
            style={inputStyle}
          />
          <select
            value={reasonLabel}
            onChange={(e) => setReasonLabel(e.target.value)}
            style={inputStyle}
          >
            <option>Product Not Received</option>
            <option>Product Not as Described</option>
            <option>Duplicate Transaction</option>
            <option>Credit Not Processed</option>
            <option>Unauthorized Transaction</option>
            <option>Subscription Cancellation</option>
          </select>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={amountFormatted}
              onChange={(e) => setAmountFormatted(e.target.value)}
              placeholder="Amount"
              style={{ ...inputStyle, flex: 1 }}
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLang)}
              style={inputStyle}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={evidenceText}
            onChange={(e) => setEvidenceText(e.target.value)}
            placeholder="Verified evidence (one per line)"
            style={inputStyle}
          />
          <input
            value={missingText}
            onChange={(e) => setMissingText(e.target.value)}
            placeholder="Missing evidence (comma-separated)"
            style={inputStyle}
          />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                setDraft(
                  generateGroundedResponse({
                    disputeId,
                    reasonLabel,
                    amountFormatted,
                    language,
                    verifiedEvidence,
                    missingEvidence,
                  })
                );
                setQcResult(null);
              }}
              style={primaryBtn}
            >
              GENERATE AI RESPONSE
            </button>
            <button
              type="button"
              onClick={() => setQcResult(runQualityCheck(draft, missingEvidence))}
              style={secondaryBtn}
            >
              AI RESPONSE QUALITY CHECK
            </button>
          </div>
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong style={{ fontSize: 13 }}>Bank-Ready Preview</strong>
            {qcResult && (
              <StatusBadge
                label={qcResult.passed ? "QC Passed" : "Issues Flagged"}
                tone={qcResult.passed ? "success" : "danger"}
              />
            )}
          </div>
          <textarea
            rows={10}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Generated response will appear here..."
            style={{ ...inputStyle, fontFamily: "monospace", fontSize: 12 }}
          />
          {qcResult && qcResult.issues.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "#F5B942" }}>
              {qcResult.issues.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ModuleShell>
  );
};

const inputStyle: React.CSSProperties = {
  background: "var(--bg-surface)",
  color: "var(--text-primary)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 8,
  padding: "8px 10px",
  fontSize: 13,
};

const primaryBtn: React.CSSProperties = {
  background: "#8065FF",
  color: "#080D1A",
  border: "none",
  borderRadius: 8,
  padding: "8px 12px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const secondaryBtn: React.CSSProperties = {
  background: "var(--bg-surface)",
  color: "var(--text-primary)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 8,
  padding: "8px 12px",
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};