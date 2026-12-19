el('demo').click();
if (el('result').textContent.includes('Hall B')) {
  f.title.value = el('events').value;
  f.body.value = 'Cancelled';
  f.source.value = 'Office';
  f.issued.value = '2027-01-01T14:00';
  f.official.checked = true;
  f.cancel.click();
  form.requestSubmit();
  if (el('result').textContent.includes('CANCELLED') && !el('result').textContent.includes('Export calendar'))
    document.title = 'SMOKE_OK';
}
