export type SupportedLang = "en" | "es" | "fr";

export interface ResponseDraftInput {
  disputeId: string;
  reasonLabel: string;
  amountFormatted: string;
  language: SupportedLang;
  verifiedEvidence: string[];
  missingEvidence: string[];
}

export interface QualityCheckResult {
  passed: boolean;
  issues: string[];
}

export function generateGroundedResponse(input: ResponseDraftInput): string {
  const evList =
    input.verifiedEvidence.length > 0
      ? input.verifiedEvidence.map((e, i) => `  ${i + 1}. ${e}`).join("\n")
      : "  [NO VERIFIED EVIDENCE ATTACHED]";

  const missingNote =
    input.missingEvidence.length > 0
      ? `\n\nMISSING EVIDENCE (DO NOT SUBMIT UNTIL RESOLVED):\n- ${input.missingEvidence.join("\n- ")}`
      : "";

  if (input.language === "fr") {
    return [
      `OBJET : Réponse formelle de contestation — Dossier ${input.disputeId} (${input.amountFormatted})`,
      `1. Déclaration d'ouverture : Nous soumettons respectueusement cette réponse factuelle concernant le litige "${input.reasonLabel}".`,
      `2. Preuves vérifiées jointes :\n${evList}`,
      `3. Explication : Chaque affirmation repose exclusivement sur les pièces ci-dessus. Aucune donnée n'a été ajoutée ou modifiée.`,
      `4. Conclusion : Nous restons à votre disposition pour tout complément documentaire.${missingNote}`,
    ].join("\n\n");
  }

  if (input.language === "es") {
    return [
      `ASUNTO: Respuesta formal de disputa — Caso ${input.disputeId} (${input.amountFormatted})`,
      `1. Declaración inicial: Presentamos respetuosamente esta respuesta basada en hechos sobre el reclamo "${input.reasonLabel}".`,
      `2. Pruebas verificadas adjuntas:\n${evList}`,
      `3. Explicación: Todas las afirmaciones se sustentan únicamente en los documentos verificados anteriores.`,
      `4. Cierre: Quedamos a disposición para cualquier verificación adicional.${missingNote}`,
    ].join("\n\n");
  }

  return [
    `SUBJECT: Formal Chargeback Representment — Case ${input.disputeId} (${input.amountFormatted})`,
    `1. Opening Statement: We respectfully submit this evidence-based response regarding the dispute "${input.reasonLabel}".`,
    `2. Verified Supporting Evidence:\n${evList}`,
    `3. Factual Explanation: Every statement in this submission is grounded exclusively in the verified records listed above. No unverified claims have been included.`,
    `4. Closing Statement: We appreciate your careful review of the attached documentation.${missingNote}`,
  ].join("\n\n");
}

export function runQualityCheck(
  text: string,
  missingEvidence: string[]
): QualityCheckResult {
  const issues: string[] = [];
  if (text.trim().length < 80) issues.push("Draft is too short for bank representment.");
  if (text.includes("[NO VERIFIED EVIDENCE ATTACHED]")) {
    issues.push("No verified evidence is attached.");
  }
  if (missingEvidence.length > 0) {
    issues.push(`Missing evidence items flagged: ${missingEvidence.join(", ")}`);
  }
  return { passed: issues.length === 0, issues };
}