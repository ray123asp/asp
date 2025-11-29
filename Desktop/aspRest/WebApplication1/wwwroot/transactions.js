async function loadPatientsForSelect() {
  const res = await fetch('/patients');
  const list = await res.json();
  const sel = document.getElementById('patient');
  sel.innerHTML = '';
  list.forEach(p => {
    const opt = document.createElement('option'); opt.value = p.id; opt.textContent = `${p.name} (${p.id})`; sel.appendChild(opt);
  });
}

async function loadTransactions() {
  const res = await fetch('/transactions');
  const txs = await res.json();
  const tbody = document.getElementById('transactions-table');
  tbody.innerHTML = '';
  txs.forEach(t => {
    const tr = document.createElement('tr');
    const patientName = t.patient ? t.patient.name : (t.patientId || '');
    tr.innerHTML = `<td>${t.id}</td><td>${patientName}</td><td>${t.serviceType}</td><td>${t.amount}</td><td>${t.date}</td><td>${t.status}</td><td><button data-id="${t.id}" class="edit">Edit</button> <button data-id="${t.id}" class="delete">Delete</button></td>`;
    tbody.appendChild(tr);
  });
}

function toFormData() {
  return {
    patientId: Number(document.getElementById('patient').value),
    serviceType: document.getElementById('service').value,
    amount: Number(document.getElementById('amount').value),
    date: document.getElementById('date').value,
    status: document.getElementById('status').value
  };
}

async function createTransaction() {
  const data = toFormData();
  const res = await fetch('/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  if (res.ok) { resetForm(); await loadTransactions(); } else alert('Failed to create');
}

async function updateTransaction(id) {
  const data = toFormData();
  const res = await fetch(`/transactions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...data }) });
  if (res.ok) { resetForm(); await loadTransactions(); } else alert('Failed to update');
}

async function deleteTransaction(id) {
  if (!confirm('Delete this transaction?')) return;
  const res = await fetch(`/transactions/${id}`, { method: 'DELETE' });
  if (res.ok) await loadTransactions(); else alert('Failed to delete');
}

function fillFormForEdit(t) {
  document.getElementById('form-title').textContent = 'Edit Transaction';
  document.getElementById('patient').value = t.patientId;
  document.getElementById('service').value = t.serviceType;
  document.getElementById('amount').value = t.amount;
  document.getElementById('date').value = t.date;
  document.getElementById('status').value = t.status;
  document.getElementById('editingId').value = t.id;
  document.getElementById('cancelEditBtn').style.display = '';
}

function resetForm() {
  document.getElementById('form-title').textContent = 'Add Transaction';
  document.getElementById('transaction-form').reset();
  document.getElementById('editingId').value = '';
  document.getElementById('cancelEditBtn').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  loadPatientsForSelect();
  loadTransactions();

  document.getElementById('refreshBtn').addEventListener('click', () => { loadPatientsForSelect(); loadTransactions(); });

  document.getElementById('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editingId = document.getElementById('editingId').value;
    if (editingId) await updateTransaction(Number(editingId)); else await createTransaction();
  });

  document.getElementById('cancelEditBtn').addEventListener('click', resetForm);

  document.getElementById('transactions-table').addEventListener('click', async (e) => {
    const btn = e.target.closest('button'); if (!btn) return; const id = btn.getAttribute('data-id');
    if (btn.classList.contains('edit')) {
      const res = await fetch(`/transactions/${id}`);
      if (res.ok) { const t = await res.json(); fillFormForEdit(t); }
    } else if (btn.classList.contains('delete')) {
      await deleteTransaction(id);
    }
  });
});
