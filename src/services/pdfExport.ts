import { jsPDF } from 'jspdf';
import type { ScanRecord } from '../types/scamShield';

export function exportScanReportToPdf(report: ScanRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 48;
    }
  };

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('AI SCAM SHIELD', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text('Detect. Explain. Prevent. Protect.  |  Forensic Threat Assessment Report', margin, 56);
  doc.text(`Report ID: ${report.scanId}`, pageWidth - margin, 36, { align: 'right' });
  doc.text(`Generated: ${new Date(report.createdAt).toLocaleString()}`, pageWidth - margin, 56, {
    align: 'right',
  });

  y = 112;

  // Risk summary card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, maxWidth, 74, 6, 6, 'FD');

  const levelColor: [number, number, number] =
    report.riskLevel === 'CRITICAL'
      ? [220, 38, 38]
      : report.riskLevel === 'HIGH'
        ? [234, 88, 12]
        : report.riskLevel === 'MEDIUM'
          ? [217, 119, 6]
          : [22, 163, 74];

  doc.setTextColor(...levelColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(`${report.riskScore} / 100`, margin + 18, y + 34);
  doc.setFontSize(10);
  doc.text(`${report.riskLevel} RISK`, margin + 18, y + 54);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Scan Type: ${report.scanType}`, margin + 150, y + 26);
  doc.text(`Category: ${report.threatCategory}`, margin + 150, y + 44);
  doc.text(`Confidence: ${report.confidence}   |   Language: ${report.language}`, margin + 150, y + 62);

  y += 96;

  // Summary
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Executive Summary', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(report.summary, maxWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 14;

  // Submitted preview
  ensureSpace(60);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Analyzed Content Preview', margin, y);
  y += 16;
  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const previewLines = doc.splitTextToSize(report.inputPreview || 'N/A', maxWidth);
  doc.text(previewLines, margin, y);
  y += previewLines.length * 12 + 16;

  // Red flags
  if (report.redFlags.length > 0) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Detected Warning Signals & Evidence', margin, y);
    y += 18;

    for (const rf of report.redFlags) {
      ensureSpace(56);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 64, 175);
      doc.text(`• ${rf.signal}`, margin, y);
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const evLines = doc.splitTextToSize(`Evidence: ${rf.evidence}`, maxWidth - 14);
      doc.text(evLines, margin + 12, y);
      y += evLines.length * 13;

      const exLines = doc.splitTextToSize(`Why it matters: ${rf.explanation}`, maxWidth - 14);
      doc.text(exLines, margin + 12, y);
      y += exLines.length * 13 + 8;
    }
    y += 6;
  }

  // Recommended Actions
  if (report.recommendedActions.length > 0) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Recommended Protective Actions', margin, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    for (let i = 0; i < report.recommendedActions.length; i++) {
      ensureSpace(26);
      const actionLines = doc.splitTextToSize(`${i + 1}. ${report.recommendedActions[i]}`, maxWidth - 8);
      doc.text(actionLines, margin + 4, y);
      y += actionLines.length * 14 + 4;
    }
    y += 10;
  }

  // India guidance if present
  if (report.indiaContextFlags.length > 0) {
    ensureSpace(55);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('India Cyber Safety Advisory', margin, y);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const indiaLines = doc.splitTextToSize(
      `Flags: ${report.indiaContextFlags.join(', ')}. Report cyber financial fraud immediately via Helpline 1930 or https://cybercrime.gov.in/.`,
      maxWidth
    );
    doc.text(indiaLines, margin, y);
    y += indiaLines.length * 13 + 12;
  }

  // Important Disclaimer
  ensureSpace(64);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Important Assessment Disclaimer', margin, y);
  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const disclaimerText =
    `${report.uncertaintyNote} AI Scam Shield provides explainable risk assessments and does not claim 100% detection accuracy. A low risk score is not proof of safety.`;
  const discLines = doc.splitTextToSize(disclaimerText, maxWidth);
  doc.text(discLines, margin, y);

  doc.save(`ai-scam-shield-report-${report.scanId}.pdf`);
}
