'use strict';
for (const form of document.querySelectorAll('form[data-mailto]')) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const lines = [];
    for (const field of form.querySelectorAll('input,select,textarea')) {
      if (field.value.trim()) lines.push(field.labels[0].textContent + ' — ' + field.value.trim());
    }
    const link = document.createElement('a');
    link.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    link.textContent = window.autoText('باز کردن ایمیل');
    let feedback = form.querySelector('[role=status]');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.setAttribute('role','status');
      form.append(feedback);
    }
    feedback.replaceChildren(link);
    link.click();
  });
}

function markEnteredValues() {
  for (const field of document.querySelectorAll('form input,form textarea,form select')) {
    field.classList.toggle('has-value', Boolean(field.value.trim()));
  }
}
markEnteredValues();
document.addEventListener('input',markEnteredValues);
document.addEventListener('change',markEnteredValues);
document.addEventListener('reset',()=>requestAnimationFrame(markEnteredValues));
window.addEventListener('pageshow',markEnteredValues);
