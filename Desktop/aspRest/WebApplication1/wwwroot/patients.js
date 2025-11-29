async function loadPatients() {
  const res = await fetch('/patients');
  const patients = await res.json();
  const tbody = document.getElementById('patients-table');
  tbody.innerHTML = '';
  patients.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${p.id}</td><td>${p.name}</td><td>${p.dateOfBirth}</td><td>${p.contactInfo}</td><td>${p.medicalRecordNumber}</td><td><button data-id="${p.id}" class="edit">Edit</button> <button data-id="${p.id}" class="delete">Delete</button></td>`;
    tbody.appendChild(tr);
  });
}

function toFormData() {
  return {
    name: document.getElementById('name').value,
    dateOfBirth: document.getElementById('dob').value,
    contactInfo: document.getElementById('contact').value,
    medicalRecordNumber: document.getElementById('mrn').value
  };
}

async function createPatient() {
  const data = toFormData();
  const res = await fetch('/patients', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  if (res.ok) {
    resetForm();
    await loadPatients();
  } else {
    alert('Failed to create patient');
  }
}

async function updatePatient(id) {
  const data = toFormData();
  const res = await fetch(`/patients/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...data }) });
  if (res.ok) {
    resetForm();
    await loadPatients();
  } else {
    alert('Failed to update patient');
  }
}

async function deletePatient(id) {
  if (!confirm('Delete this patient?')) return;
  const res = await fetch(`/patients/${id}`, { method: 'DELETE' });
  if (res.ok) await loadPatients(); else alert('Failed to delete');
}

function fillFormForEdit(p) {
  document.getElementById('form-title').textContent = 'Edit Patient';
  document.getElementById('name').value = p.name;
  document.getElementById('dob').value = p.dateOfBirth;
  document.getElementById('contact').value = p.contactInfo;
  document.getElementById('mrn').value = p.medicalRecordNumber;
  document.getElementById('editingId').value = p.id;
  document.getElementById('cancelEditBtn').style.display = '';
}

function resetForm() {
  document.getElementById('form-title').textContent = 'Add Patient';
  document.getElementById('patient-form').reset();
  document.getElementById('editingId').value = '';
  document.getElementById('cancelEditBtn').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  loadPatients();

  document.getElementById('refreshBtn').addEventListener('click', loadPatients);

  document.getElementById('patient-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editingId = document.getElementById('editingId').value;
    if (editingId) await updatePatient(Number(editingId)); else await createPatient();
  });

  document.getElementById('cancelEditBtn').addEventListener('click', resetForm);

  document.getElementById('patients-table').addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    if (btn.classList.contains('edit')) {
      const res = await fetch(`/patients/${id}`);
      if (res.ok) {
        const p = await res.json();
        fillFormForEdit(p);
      }
    } else if (btn.classList.contains('delete')) {
      await deletePatient(id);
    }
  });
});
