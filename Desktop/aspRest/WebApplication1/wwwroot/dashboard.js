async function loadSummary() {
  const res = await fetch('/dashboard/summary');
  const data = await res.json();

  document.getElementById('total-transactions').textContent = data.totalTransactions;
  document.getElementById('total-revenue').textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(data.totalRevenue);
  document.getElementById('recent-count').textContent = data.recentTransactions.length;

  const tbody = document.getElementById('recent-table');
  tbody.innerHTML = '';
  data.recentTransactions.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.id}</td><td>${r.patientName}</td><td>${r.serviceType}</td><td>${new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(r.amount)}</td><td>${r.date}</td><td>${r.status}</td>`;
    tbody.appendChild(tr);
  });
}

async function loadChart() {
  const res = await fetch('/dashboard/monthly-revenue');
  const data = await res.json();

  const labels = data.map(d => d.label);
  const totals = data.map(d => Number(d.total));

  const ctx = document.getElementById('revenueChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: totals,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  loadSummary();
  loadChart();
});
