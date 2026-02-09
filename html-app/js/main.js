// Global state
const appState = {
  data: [],
  filteredData: [],
  selectedFinca: '',
  isFincaUnlocked: false,
  selectedWorkers: new Set(),
  currentPage: 1,
  itemsPerPage: 10,
  tasks: {},
  heuresReal: {},
  
  // For modal
  workerModalFilteredData: [],
  workerModalCurrentPage: 1,
  workerModalItemsPerPage: 10,
};

// Initialize app
async function initializeApp() {
  setupModals();
  setupEventListeners();
  loadData();
  populateFincaSelect();
}

// Setup modal handlers
function setupModals() {
  modals.setupCloseHandlers();
}

// Setup event listeners
function setupEventListeners() {
  // FINCA selection and unlock
  const fincaSelect = document.getElementById('fincaSelect');
  const unlockBtn = document.getElementById('unlockBtn');
  
  if (fincaSelect) {
    fincaSelect.addEventListener('change', (e) => {
      appState.selectedFinca = e.target.value;
      appState.isFincaUnlocked = false;
      updateUI();
    });
  }

  if (unlockBtn) {
    unlockBtn.addEventListener('click', () => {
      if (appState.selectedFinca) {
        modals.show('passwordDialog');
        document.getElementById('passwordInput').focus();
      }
    });
  }

  // Password dialog
  const passwordInput = document.getElementById('passwordInput');
  const passwordSubmitBtn = document.getElementById('passwordSubmitBtn');
  
  if (passwordInput) {
    passwordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') passwordSubmitBtn.click();
    });
  }

  if (passwordSubmitBtn) {
    passwordSubmitBtn.addEventListener('click', () => {
      const password = document.getElementById('passwordInput').value;
      if (verifyFincaPassword(appState.selectedFinca, password)) {
        appState.isFincaUnlocked = true;
        document.getElementById('passwordInput').value = '';
        modals.hide('passwordDialog');
        filterTableData();
        updateUI();
      } else {
        alert(t('incorrectPassword'));
        document.getElementById('passwordInput').value = '';
      }
    });
  }

  // Add Tasks button
  const addTasksBtn = document.getElementById('addTasksBtn');
  if (addTasksBtn) {
    addTasksBtn.addEventListener('click', () => {
      if (appState.isFincaUnlocked && appState.selectedFinca) {
        openWorkerModal();
      }
    });
  }

  // Pagination
  const itemsPerPageSelect = document.getElementById('itemsPerPage');
  if (itemsPerPageSelect) {
    itemsPerPageSelect.addEventListener('change', (e) => {
      appState.itemsPerPage = Number(e.target.value);
      appState.currentPage = 1;
      renderTable();
    });
  }

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (appState.currentPage > 1) {
        appState.currentPage--;
        renderTable();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(appState.filteredData.length / appState.itemsPerPage);
      if (appState.currentPage < totalPages) {
        appState.currentPage++;
        renderTable();
      }
    });
  }

  // Excel upload
  const selectFileBtn = document.getElementById('selectFileBtn');
  const fileInput = document.getElementById('fileInput');
  
  if (selectFileBtn) {
    selectFileBtn.addEventListener('click', () => {
      fileInput.click();
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls') && !file.name.endsWith('.csv')) {
          showUploadError(t('invalidFile'));
          fileInput.value = '';
          return;
        }
        appState.selectedUploadFile = file;
        modals.show('uploadPasswordDialog');
        document.getElementById('uploadPasswordInput').focus();
      }
    });
  }

  // Upload password
  const uploadPasswordInput = document.getElementById('uploadPasswordInput');
  const uploadPasswordSubmitBtn = document.getElementById('uploadPasswordSubmitBtn');
  
  if (uploadPasswordInput) {
    uploadPasswordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') uploadPasswordSubmitBtn.click();
    });
  }

  if (uploadPasswordSubmitBtn) {
    uploadPasswordSubmitBtn.addEventListener('click', async () => {
      const password = document.getElementById('uploadPasswordInput').value;
      if (!verifyAdminPassword(password)) {
        showUploadError(t('incorrectPassword'));
        document.getElementById('uploadPasswordInput').value = '';
        return;
      }

      modals.hide('uploadPasswordDialog');
      await uploadFile(appState.selectedUploadFile);
      fileInput.value = '';
      appState.selectedUploadFile = null;
    });
  }
}

// Load data
async function loadData() {
  try {
    show(document.getElementById('loadingState'));
    hide(document.getElementById('errorState'));
    
    appState.data = await API.fetchData();
    filterTableData();
    updateUI();
  } catch (error) {
    console.error('Error loading data:', error);
    showError('Error loading data. Using demo data.');
    // Use empty data or demo data
    appState.data = [];
  } finally {
    hide(document.getElementById('loadingState'));
  }
}

// Populate FINCA select options
function populateFincaSelect() {
  const fincaSelect = document.getElementById('fincaSelect');
  if (!fincaSelect) return;

  const fincas = getUniqueFincas(appState.data);
  const options = fincas.map(finca => `<option value="${finca}">${finca}</option>`);
  
  fincaSelect.innerHTML = `<option value="">-- ${t('selectFincaPlaceholder')} --</option>` + options.join('');
}

// Filter table data
function filterTableData() {
  if (!appState.isFincaUnlocked || !appState.selectedFinca) {
    appState.filteredData = [];
    return;
  }

  appState.filteredData = filterByFinca(appState.data, appState.selectedFinca);
}

// Render table
function renderTable() {
  const tableContainer = document.getElementById('tableContainer');
  const tableBody = document.getElementById('tableBody');
  const pageInfo = document.getElementById('pageInfo');
  const pageNumbers = document.getElementById('pageNumbers');
  const rowCount = document.getElementById('rowCount');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (!appState.isFincaUnlocked || !appState.selectedFinca) {
    hide(tableContainer);
    return;
  }

  if (appState.filteredData.length === 0) {
    show(tableContainer);
    tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">' + t('noData') + '</td></tr>';
    hide(pageInfo);
    hide(pageNumbers);
    hide(prevBtn);
    hide(nextBtn);
    hide(rowCount);
    return;
  }

  show(tableContainer);

  // Paginate
  const pag = paginate(appState.filteredData, appState.currentPage, appState.itemsPerPage);
  
  // Render rows
  tableBody.innerHTML = pag.data.map((row, idx) => `
    <tr>
      <td>${extractFinca(row['AS']) || ''}</td>
      <td>${row['EQUIPE'] || ''}</td>
      <td>${row['NOM'] || ''}</td>
      <td>${row['TÂCHE'] || ''}</td>
    </tr>
  `).join('');

  // Update page info
  pageInfo.textContent = `${t('page')} ${pag.currentPage} ${t('of')} ${pag.pages} (${pag.total} ${t('results')})`;

  // Render page numbers
  const startPage = Math.max(1, pag.currentPage - 2);
  const endPage = Math.min(pag.pages, startPage + 4);
  
  pageNumbers.innerHTML = Array.from({ length: endPage - startPage + 1 }, (_, i) => {
    const pageNum = startPage + i;
    return `
      <button class="page-btn ${pageNum === appState.currentPage ? 'active' : ''}" data-page="${pageNum}">
        ${pageNum}
      </button>
    `;
  }).join('');

  // Add page number listeners
  pageNumbers.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.currentPage = Number(btn.dataset.page);
      renderTable();
    });
  });

  // Update button states
  prevBtn.disabled = appState.currentPage === 1;
  nextBtn.disabled = appState.currentPage === pag.pages;

  // Row count
  rowCount.textContent = `${t('totalRows')}${appState.filteredData.length}`;
}

// Update UI
function updateUI() {
  const addTasksBtn = document.getElementById('addTasksBtn');
  const protectedAccessMsg = document.getElementById('protectedAccessMsg');
  
  if (appState.isFincaUnlocked && appState.selectedFinca) {
    addTasksBtn.classList.remove('btn-disabled');
    addTasksBtn.disabled = false;
    hide(protectedAccessMsg);
  } else {
    addTasksBtn.classList.add('btn-disabled');
    addTasksBtn.disabled = true;
    show(protectedAccessMsg);
  }

  renderTable();
}

// Open Worker Modal
function openWorkerModal() {
  modals.show('workerModal');
  loadWorkerModalData();
  setupWorkerModalHandlers();
}

// Load Worker Modal Data
function loadWorkerModalData() {
  const filteredByFinca = filterByFinca(appState.data, appState.selectedFinca);
  appState.workerModalFilteredData = filteredByFinca;
  appState.selectedWorkers = new Set();
  appState.tasks = {};
  appState.heuresReal = {};
  
  renderWorkerTable();
  updateWorkerBadge();
  populateWorkerFilters();
}

// Populate worker modal filters
function populateWorkerFilters() {
  const equipeFilter = document.getElementById('equipeFilter');
  
  if (equipeFilter) {
    const equipes = getUniqueValues(appState.workerModalFilteredData, 'EQUIPE');
    equipeFilter.innerHTML = `<option value="">- ${t('allEquipe')} -</option>` + 
      equipes.map(e => `<option value="${e}">${e}</option>`).join('');
  }
}

// Setup worker modal handlers
function setupWorkerModalHandlers() {
  // Filter handlers
  const searchInput = document.getElementById('searchInput');
  const equipeFilter = document.getElementById('equipeFilter');
  const selectAllCheckbox = document.getElementById('selectAllCheckbox');
  const applyTaskBtn = document.getElementById('applyTaskBtn');
  const applyHeuresBtn = document.getElementById('applyHeuresBtn');
  const exportAllBtn = document.getElementById('exportAllBtn');
  const exportSelectedBtn = document.getElementById('exportSelectedBtn');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filterWorkerTable();
    });
  }

  if (equipeFilter) {
    equipeFilter.addEventListener('change', () => {
      filterWorkerTable();
    });
  }

  if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener('change', (e) => {
      const isChecked = e.target.checked;
      const checkboxes = document.querySelectorAll('.worker-checkbox');
      checkboxes.forEach(checkbox => {
        checkbox.checked = isChecked;
        if (isChecked) {
          appState.selectedWorkers.add(checkbox.dataset.index);
        } else {
          appState.selectedWorkers.delete(checkbox.dataset.index);
        }
      });
      updateWorkerBadge();
    });
  }

  if (applyTaskBtn) {
    applyTaskBtn.addEventListener('click', () => {
      const taskInput = document.getElementById('taskInput');
      const task = taskInput.value.trim();
      if (!task) return;

      appState.selectedWorkers.forEach(index => {
        appState.tasks[index] = task;
      });
      renderWorkerTable();
      taskInput.value = '';
    });
  }

  if (applyHeuresBtn) {
    applyHeuresBtn.addEventListener('click', () => {
      const heuresInput = document.getElementById('heuresInput');
      const heures = heuresInput.value.trim();
      if (!heures) return;

      appState.selectedWorkers.forEach(index => {
        appState.heuresReal[index] = heures;
      });
      renderWorkerTable();
      heuresInput.value = '';
    });
  }

  if (exportAllBtn) {
    exportAllBtn.addEventListener('click', () => {
      exportWorkerData(appState.workerModalFilteredData);
    });
  }

  if (exportSelectedBtn) {
    exportSelectedBtn.addEventListener('click', () => {
      if (appState.selectedWorkers.size === 0) {
        alert(t('noWorkerSelected'));
        return;
      }
      const selectedData = Array.from(appState.selectedWorkers).map(idx => {
        const row = appState.workerModalFilteredData[idx];
        return {
          ...row,
          'TÂCHE': appState.tasks[idx] || row['TÂCHE'] || '',
          'Heures réelles': appState.heuresReal[idx] || ''
        };
      });
      exportWorkerData(selectedData);
    });
  }
}

// Filter worker table
function filterWorkerTable() {
  const searchTerm = document.getElementById('searchInput').value;
  const equipeFilter = document.getElementById('equipeFilter').value;
  
  let filtered = appState.workerModalFilteredData;
  
  if (searchTerm) {
    filtered = filterBySearch(filtered, searchTerm);
  }
  
  if (equipeFilter) {
    filtered = filtered.filter(row => row['EQUIPE'] === equipeFilter);
  }
  
  appState.workerModalFilteredData = filtered;
  appState.workerModalCurrentPage = 1;
  renderWorkerTable();
}

// Render worker table
function renderWorkerTable() {
  const tableBody = document.getElementById('workerTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = appState.workerModalFilteredData.map((row, idx) => `
    <tr>
      <td style="text-align: center;">
        <input type="checkbox" class="worker-checkbox" data-index="${idx}" ${appState.selectedWorkers.has(String(idx)) ? 'checked' : ''}>
      </td>
      <td>${row['NOM'] || ''}</td>
      <td>${row['EQUIPE'] || ''}</td>
      <td>
        <input type="text" class="task-input" data-index="${idx}" value="${appState.tasks[idx] || ''}" style="width: 100%; padding: 0.25rem;">
      </td>
      <td>
        <input type="text" class="heures-input" data-index="${idx}" value="${appState.heuresReal[idx] || ''}" style="width: 60px; padding: 0.25rem;">
      </td>
    </tr>
  `).join('');

  // Add listeners
  document.querySelectorAll('.worker-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const index = e.target.dataset.index;
      if (e.target.checked) {
        appState.selectedWorkers.add(index);
      } else {
        appState.selectedWorkers.delete(index);
      }
      updateWorkerBadge();
    });
  });

  document.querySelectorAll('.task-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const index = e.target.dataset.index;
      appState.tasks[index] = e.target.value;
    });
  });

  document.querySelectorAll('.heures-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const index = e.target.dataset.index;
      appState.heuresReal[index] = e.target.value;
    });
  });
}

// Update worker badge
function updateWorkerBadge() {
  const badge = document.getElementById('workerCount');
  if (badge) {
    badge.textContent = appState.selectedWorkers.size;
  }
}

// Export worker data
function exportWorkerData(data) {
  if (data.length === 0) {
    alert(t('noSelectedData'));
    return;
  }

  const filename = `travail-tache-${new Date().toISOString().split('T')[0]}`;
  exportToExcel(data, filename, 'Travail à la tâche');
}

// Upload file
async function uploadFile(file) {
  try {
    const result = await API.uploadExcel(file);
    showUploadSuccess(`${result.rowsAdded} ${t('uploadSuccess')}`);
    // Reload data
    loadData();
  } catch (error) {
    showUploadError(error.message || t('uploadError'));
  }
}

// Show/Hide helpers
function showUploadSuccess(message) {
  const successDiv = document.getElementById('uploadSuccess');
  const successMsg = document.getElementById('successMessage');
  if (successMsg) successMsg.textContent = message;
  show(successDiv);
  setTimeout(() => hide(successDiv), 3000);
}

function showUploadError(message) {
  const errorDiv = document.getElementById('uploadError');
  const errorMsg = document.getElementById('errorUploadMessage');
  if (errorMsg) errorMsg.textContent = message;
  show(errorDiv);
  setTimeout(() => hide(errorDiv), 5000);
}

function showError(message) {
  const errorDiv = document.getElementById('errorState');
  const errorMsg = document.getElementById('errorMessage');
  if (errorMsg) errorMsg.textContent = message;
  show(errorDiv);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
