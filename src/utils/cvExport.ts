import { EXPERIENCE_ITEMS } from '../data/experience';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { SKILLS } from '../data/skills';

/**
 * Formats a clean plain-text resume exported from the single source-of-truth data files.
 */
export function buildPlainTextResume(): string {
  const lines: string[] = [];

  lines.push(`${PROFILE.name.toUpperCase()} — ${PROFILE.role}`);
  lines.push(`${PROFILE.university} | ${PROFILE.location}`);
  lines.push(`Email: ${PROFILE.email} | GitHub: ${PROFILE.github} | LinkedIn: ${PROFILE.linkedin}`);
  lines.push('');
  lines.push('EXPERIENCE & EDUCATION');
  lines.push('------------------------------------------------------------------------');
  for (const item of EXPERIENCE_ITEMS) {
    lines.push(`${item.title} — ${item.organization} (${item.period})`);
    lines.push(`  ${item.summary}`);
    for (const h of item.highlights) {
      lines.push(`  * ${h}`);
    }
    lines.push('');
  }
  lines.push('SELECTED PROJECTS');
  lines.push('------------------------------------------------------------------------');
  for (const proj of PROJECTS) {
    lines.push(`${proj.title} [${proj.stack.join(', ')}] — ${proj.resultMetric}`);
    lines.push(`  ${proj.summary}`);
    lines.push(`  Repo: ${proj.repoUrl}`);
    lines.push('');
  }
  lines.push('TECHNICAL SKILLS');
  lines.push('------------------------------------------------------------------------');
  for (const skill of SKILLS) {
    lines.push(`- ${skill.name} (${skill.category}): ${skill.focus}`);
  }

  return lines.join('\n');
}

export function triggerResumeDownload(): void {
  const content = buildPlainTextResume();
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Portfolio_CV_2026.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
