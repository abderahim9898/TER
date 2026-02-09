const API = {
  // Base URL - change this to your API endpoint
  BASE_URL: 'http://localhost:8080',
  SHEETS_URL: '/api/sheets',
  UPLOAD_URL: '/api/upload-excel',

  // Fetch data from Google Sheets
  async fetchData() {
    try {
      const response = await fetch(`${this.BASE_URL}${this.SHEETS_URL}`);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : data.data || [];
    } catch (error) {
      console.error('Error fetching data:', error);
      throw error;
    }
  },

  // Upload Excel file
  async uploadExcel(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${this.BASE_URL}${this.UPLOAD_URL}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }
};
