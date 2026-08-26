document.addEventListener('DOMContentLoaded', () => {
  let recordsData = [];
  let filteredData = [];

  // DOM Elements
  const tableBody = document.getElementById('table-body');
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterStatus = document.getElementById('filter-status');
  const sortDate = document.getElementById('sort-date');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const resetBtn = document.getElementById('reset-btn');

  // Stat Elements
  const statTotalRecords = document.getElementById('stat-total-records');
  const statTotalVisits = document.getElementById('stat-total-visits');
  const statAvgVisits = document.getElementById('stat-avg-visits');
  const statTotalRevenue = document.getElementById('stat-total-revenue');
  const statAvgRevenue = document.getElementById('stat-avg-revenue');
  const statCompletionRate = document.getElementById('stat-completion-rate');
  const statCompletedCount = document.getElementById('stat-completed-count');

  const formatVND = (num) => new Intl.NumberFormat('vi-VN').format(num) + ' đ';

  // Tải dữ liệu từ thư mục data/record.json
  async function loadRecords() {
    try {
      const response = await fetch('./data/record.json');
      if (!response.ok) {
        throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
      }
      recordsData = await response.json();
      applyFilters();
    } catch (error) {
      console.error('Không thể đọc dữ liệu từ file data/record.json:', error);
    }
  }

  // Render danh sách bảng
  function renderTable(data) {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (data.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-10 text-slate-400 font-medium">
            Không tìm thấy hồ sơ nào phù hợp.
          </td>
        </tr>
      `;
      return;
    }

    data.forEach(item => {
      let badge = '';
      if (item.status === 'da-chot') {
        badge = `<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">Đã khám xong</span>`;
      } else if (item.status === 'cho-duyet') {
        badge = `<span class="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">Chờ khám</span>`;
      } else {
        badge = `<span class="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">Đã hủy</span>`;
      }

      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/80 transition-colors';
      tr.innerHTML = `
        <td class="px-6 py-4 font-bold text-slate-900">${item.id}</td>
        <td class="px-6 py-4 font-medium text-slate-800">${item.trader}</td>
        <td class="px-6 py-4 text-slate-600">${item.category}</td>
        <td class="px-6 py-4 text-center font-bold text-slate-700">${item.weight}</td>
        <td class="px-6 py-4 text-right font-extrabold text-slate-900">${formatVND(item.amount)}</td>
        <td class="px-6 py-4 text-slate-500">${item.date}</td>
        <td class="px-6 py-4">${badge}</td>
        <td class="px-6 py-4 text-right">
          <button class="text-xs font-semibold text-brand-600 hover:underline mr-2">Chi tiết</button>
          <button onclick="deleteRecord('${item.id}')" class="text-xs font-semibold text-rose-500 hover:underline">Xóa</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  }

  // Cập nhật thẻ thống kê
  function updateStats(data) {
    if (!statTotalRecords) return;
    const total = data.length;
    const totalVisits = data.reduce((sum, item) => sum + item.weight, 0);
    const totalRevenue = data.reduce((sum, item) => sum + item.amount, 0);
    const completed = data.filter(item => item.status === 'da-chot').length;

    statTotalRecords.textContent = `${total} / ${recordsData.length} hồ sơ`;
    statTotalVisits.textContent = `${totalVisits} lượt`;
    statAvgVisits.textContent = total > 0 ? (totalVisits / total).toFixed(1) : '0';
    statTotalRevenue.textContent = formatVND(totalRevenue);
    statAvgRevenue.textContent = formatVND(total > 0 ? Math.round(totalRevenue / total) : 0);
    statCompletionRate.textContent = `${total > 0 ? Math.round((completed / total) * 100) : 0}%`;
    statCompletedCount.textContent = completed;
  }

  // Lọc & Sắp xếp dữ liệu
  function applyFilters() {
    const q = searchInput?.value.toLowerCase().trim() || '';
    const cat = filterCategory?.value || '';
    const st = filterStatus?.value || '';
    const order = sortDate?.value || 'desc';

    filteredData = recordsData.filter(item => {
      const matchQ = item.id.toLowerCase().includes(q) || item.trader.toLowerCase().includes(q);
      const matchCat = !cat || item.category === cat;
      const matchSt = !st || item.status === st;
      return matchQ && matchCat && matchSt;
    });

    filteredData.sort((a, b) => {
      const dA = new Date(a.date);
      const dB = new Date(b.date);
      return order === 'asc' ? dA - dB : dB - dA;
    });

    renderTable(filteredData);
    updateStats(filteredData);
  }

  window.deleteRecord = function(id) {
    if (confirm(`Bạn có chắc muốn xóa hồ sơ ${id}?`)) {
      recordsData = recordsData.filter(i => i.id !== id);
      applyFilters();
    }
  };

  // Gắn sự kiện
  searchInput?.addEventListener('input', applyFilters);
  filterCategory?.addEventListener('change', applyFilters);
  filterStatus?.addEventListener('change', applyFilters);
  sortDate?.addEventListener('change', applyFilters);

  clearFiltersBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (filterCategory) filterCategory.value = '';
    if (filterStatus) filterStatus.value = '';
    if (sortDate) sortDate.value = 'desc';
    applyFilters();
  });

  resetBtn?.addEventListener('click', loadRecords);

  loadRecords();
});