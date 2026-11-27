const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
const entries = Array.from(document.querySelectorAll('[data-kind]'));
const countMessage = document.getElementById('result-count');
for (const button of filterButtons) {
  button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    for (const other of filterButtons) other.setAttribute('aria-pressed', String(other === button));
    for (const entry of entries) entry.hidden = selected !== 'all' && selected !== entry.dataset.kind;
    const count = entries.filter(entry => !entry.hidden).length;
    countMessage.textContent = button.firstChild.textContent.trim() + ' 항목 ' + count + '개';
  });
}

document.getElementById('print').addEventListener('click', () => window.print());
