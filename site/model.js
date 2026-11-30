export function mapEvidence(requirements, evidence) {
  const rows = requirements.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    .map((requirement) => ({ requirement, evidence: [] }));
  if (!rows.length || rows.length > 30) throw new Error('Enter between 1 and 30 requirements.');
  for (const [index, line] of evidence.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const match = line.match(/^\s*([1-9]\d*)\s*\|\s*(\S.*?)\s*$/);
    const number = Number(match?.[1]);
    if (!match || !rows[number - 1]) {
      throw new Error(`Evidence line ${index + 1}: use a valid requirement number followed by | and your evidence.`);
    }
    rows[number - 1].evidence.push(match[2]);
  }
  return rows;
}

function escape(value) {
  return value.replace(/\r?\n/g,' ').replace(/[\\`*_{}\[\]()#+.!<>]/g,'\\$&');
}

export function formatBrief(role, rows, showCredit) {
  const lines = [`# Application brief — ${escape(role.trim() || 'Target role')}`, '', '## Evidence to review', ''];
  for (const row of rows.filter((item) => item.evidence.length)) {
    lines.push(`### ${escape(row.requirement)}`, '', ...row.evidence.map((item) => '- ' + escape(item)), '');
  }
  lines.push('## Gaps to address', '');
  const gaps = rows.filter((item) => !item.evidence.length);
  lines.push(...(gaps.length ? gaps.map((item) => '- ' + escape(item.requirement)) : ['No unmapped requirements. Review the quality of each link.']));
  lines.push('', '## Before sharing', '', '- Verify the details, dates, and outcomes against your own records.',
    '- Choose which examples belong in the application or interview.', '');
  if (showCredit) lines.push('Built with job-application-evidence-kit by skdas20.', '');
  return lines.join('\n');
}
