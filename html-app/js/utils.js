// FINCA Password mapping
const FINCA_PASSWORDS = {
  'Finca 01': 'PASS01',
  'Finca 02': 'PASS02',
  'Finca 03': 'PASS03',
  'Finca 04': 'PASS04',
  'Finca 05': 'PASS05',
  'Finca 06': 'PASS06',
  'Finca 07': 'PASS07',
  'Finca 08': 'PASS08',
  'Finca 09': 'PASS09',
  'Finca 10': 'PASS10',
  'Finca 11': 'PASS11',
  'Finca 12': 'PASS12',
  'Finca 13': 'PASS13',
  'Finca 14': 'PASS14',
  'Finca 15': 'PASS15',
  'Finca 16': 'PASS16',
  'Finca 17': 'PASS17',
  'Finca 18': 'PASS18',
  'Finca 19': 'PASS19',
  'Finca 20': 'PASS20',
  'Finca 21': 'PASS21',
  'Finca 22': 'PASS22',
  'Finca 23': 'PASS23',
};

const ADMIN_PASSWORD = 'ADMIN123';

// Extract FINCA from AS column value
function extractFinca(asValue) {
  const fincaValue = String(asValue || '').trim();
  const fincaMatch = fincaValue.match(/FINCA\s+(\d+)/i);
  return fincaMatch && fincaMatch[1] ? `Finca ${fincaMatch[1].padStart(2, '0')}` : '';
}

// Verify FINCA password
function verifyFincaPassword(finca, password) {
  return FINCA_PASSWORDS[finca] === password;
}

// Verify admin password
function verifyAdminPassword(password) {
  return password === ADMIN_PASSWORD;
}

// Extract unique values from array of objects
function getUniqueValues(data, key) {
  const values = new Set();
  data.forEach(row => {
    const val = row[key];
    if (val) values.add(String(val).trim());
  });
  return Array.from(values).sort();
}

// Get unique FINCs from data
function getUniqueFincas(data) {
  const fincas = new Set();
  data.forEach(row => {
    const finca = extractFinca(row['AS']);
    if (finca) fincas.add(finca);
  });
  return Array.from(fincas).sort();
}

// Filter data by FINCA
function filterByFinca(data, finca) {
  if (!finca) return data;
  return data.filter(row => extractFinca(row['AS']) === finca);
}

// Filter data by search term
function filterBySearch(data, searchTerm) {
  if (!searchTerm) return data;
  const term = searchTerm.toLowerCase();
  return data.filter(row => {
    return Object.values(row).some(val =>
      String(val).toLowerCase().includes(term)
    );
  });
}

// Show/hide element
function show(element) {
  if (element) element.style.display = '';
}

function hide(element) {
  if (element) element.style.display = 'none';
}

function toggle(element, show) {
  if (element) element.style.display = show ? '' : 'none';
}

// Export to Excel (using a simple CSV approach or you can integrate a library)
async function exportToExcel(data, filename, title) {
  // Simple CSV export
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csv = [
    [title],
    [],
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const val = row[header];
        // Escape quotes in CSV
        return `"${String(val || '').replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Pagination helper
function paginate(array, page, itemsPerPage) {
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return {
    data: array.slice(start, end),
    total: array.length,
    pages: Math.ceil(array.length / itemsPerPage),
    currentPage: page
  };
}
