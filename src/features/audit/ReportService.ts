import type { AuditResult } from './types';

export class ReportService {
  toMarkdown(result: AuditResult): string {
    const lines = [
      `# Arabic UI Audit — score ${result.score}/100`,
      '',
      'This score is a heuristic signal, not a WCAG conformance certification.',
      '',
      `Arabic chars: ${result.stats.arabicChars} · Latin chars: ${result.stats.latinChars} · Elements: ${result.stats.elements} · Files: ${result.stats.files}`,
      '',
    ];
    if (!result.issues.length) lines.push('No issues found.', '');
    for (const issue of result.issues) {
      lines.push(`## [${issue.severity.toUpperCase()}] ${issue.title} — ${issue.titleAr}`, '');
      if (issue.file && issue.file !== 'pasted-code') lines.push(`**File:** ${issue.file}`, '');
      lines.push(issue.detail, '', `**Fix:** ${issue.fix}`, '');
      if (issue.snippet) lines.push('```text', issue.snippet, '```', '');
      if (issue.example) {
        const language = issue.example.language ?? 'html';
        lines.push('### Before', '', `\`\`\`${language}`, issue.example.before, '\`\`\`', '', '### After', '', `\`\`\`${language}`, issue.example.after, '\`\`\`', '');
      }
    }
    return lines.join('\n');
  }

  toJson(result: AuditResult, sourceFiles: string[] = []): string {
    return JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), scoreBasis: 'heuristic; not a WCAG conformance certification', sourceFiles, result }, null, 2);
  }
}
