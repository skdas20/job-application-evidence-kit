import { $, download } from './shared.js';
import { mapEvidence, formatBrief } from './model.js';

let brief;
const output = $('output');
const fields = [$('role'), $('requirements'), $('evidence')];

function invalidate() {
  brief = undefined;
  $('export').disabled = true;
  output.textContent = 'Map your evidence to build the brief.';
  $('status').textContent = '';
}
fields.forEach((field) => field.addEventListener('input', invalidate));
$('sample').addEventListener('click', () => {
  fields[0].value = 'Backend developer';
  fields[1].value = 'Python testing\nAPI documentation\nKubernetes';
  fields[2].value = '1 | Added a CSV parser regression test that fails on missing headers.\n2 | Documented sample requests and error responses for a workshop API.';
  invalidate();
});
$('map').addEventListener('click', () => {
  invalidate();
  try {
    const rows = mapEvidence(fields[1].value, fields[2].value);
    brief = {role:fields[0].value, rows};
    output.replaceChildren();
    for (const [title, hasEvidence] of [['Evidence to review',true],['Gaps to address',false]]) {
      const heading = document.createElement('h3');
      heading.textContent = title;
      const list = document.createElement('ul');
      for (const row of rows.filter((item) => Boolean(item.evidence.length) === hasEvidence)) {
        const item = document.createElement('li');
        const requirement = document.createElement('strong');
        requirement.textContent = row.requirement;
        item.append(requirement);
        if (hasEvidence) {
          const evidence = document.createElement('ul');
          for (const note of row.evidence) {
            const detail = document.createElement('li');
            detail.textContent = note;
            evidence.append(detail);
          }
          item.append(evidence);
        }
        list.append(item);
      }
      if (!list.children.length) {
        const empty = document.createElement('p');
        empty.textContent = hasEvidence ? 'No evidence mapped yet.' : 'All requirements have a reference.';
        output.append(heading,empty);
      } else output.append(heading,list);
    }
    $('export').disabled = false;
    $('status').textContent = `${rows.filter((row) => row.evidence.length).length} of ${rows.length} requirements mapped. Review each example for accuracy.`;
  } catch (error) {
    $('status').textContent = error.message;
  }
});
$('export').addEventListener('click', () => {
  if (brief) download('application-brief.md', formatBrief(brief.role, brief.rows, $('show-credit').checked));
});
