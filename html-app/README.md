# Task Management App - HTML/CSS/JS Version

This is a vanilla HTML, CSS, and JavaScript version of the task management application.

## Project Structure

```
html-app/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles (converted from TailwindCSS)
├── js/
│   ├── main.js         # Main application logic
│   ├── api.js          # API calls and data fetching
│   ├── utils.js        # Utility functions and helpers
│   ├── modals.js       # Modal management
│   └── translations.js # Language support (FR/AR)
└── README.md           # This file
```

## Features

- ✅ **FINCA Password Protection**: Each FINCA (Finca 01-23) has unique passwords
- ✅ **Worker Task Management**: Assign tasks and hours to selected workers
- ✅ **Table with Filtering**: Search, filter by EQUIPE, and pagination
- ✅ **Excel Upload**: Upload Excel/CSV files with admin password protection
- ✅ **Excel Export**: Download all or selected workers data
- ✅ **Bilingual Support**: French and Arabic languages
- ✅ **Responsive Design**: Works on mobile and desktop

## Getting Started

### 1. Open the App

Simply open `index.html` in a web browser, or serve it through a local web server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (npx)
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000`

### 2. Configure API Endpoints

Edit `js/api.js` and update the `BASE_URL` to match your backend:

```javascript
const API = {
  BASE_URL: 'http://localhost:8080', // Change this to your backend URL
  SHEETS_URL: '/api/sheets',
  UPLOAD_URL: '/api/upload-excel',
  // ...
};
```

### 3. Update FINCA Passwords (Optional)

If you want to change the FINCA passwords, edit `js/utils.js`:

```javascript
const FINCA_PASSWORDS = {
  'Finca 01': 'YOUR_PASSWORD',
  'Finca 02': 'YOUR_PASSWORD',
  // ...
};
```

Also update the admin password:

```javascript
const ADMIN_PASSWORD = 'ADMIN123'; // Change this
```

## How to Use

### 1. Select a FINCA
- Use the dropdown to select a FINCA
- Click "Déverrouiller" (Unlock)
- Enter the FINCA password

### 2. View Data
- The table will show workers for the selected FINCA
- Use search and pagination to navigate

### 3. Manage Tasks
- Click "+ Ajouter des tâches" (Add Tasks)
- Select workers with checkboxes
- Assign tasks and hours
- Export to Excel

### 4. Upload Excel Files
- Scroll to the upload section
- Click "Sélectionner un Fichier" (Select File)
- Choose an Excel or CSV file
- Enter the admin password (ADMIN123)
- File will be uploaded to Google Sheets

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- IE: ❌ Not supported (uses modern JS features)

## Deployment

### Option 1: Static File Hosting
Upload the `html-app` folder to any static hosting service:
- GitHub Pages
- Netlify
- Vercel
- AWS S3
- Any web server

### Option 2: Docker
Create a simple Dockerfile:

```dockerfile
FROM node:18
WORKDIR /app
COPY html-app /app
RUN npm install -g http-server
EXPOSE 8000
CMD ["http-server", "-p", "8000"]
```

### Option 3: With Your Backend
If you have a Node/Express backend, serve this folder as static files:

```javascript
app.use(express.static('html-app'));
```

## Troubleshooting

### Data not loading?
- Check that the backend is running
- Verify the `BASE_URL` in `js/api.js`
- Check browser console for errors (F12)
- Ensure Google Apps Script has `doGet` function

### Upload not working?
- Make sure you entered the correct admin password (ADMIN123)
- Check that the backend `/api/upload-excel` endpoint is working
- Verify the file is .xlsx, .xls, or .csv

### Tables not showing?
- Select a FINCA and enter the password
- Check if data is being fetched from the API

## Files

### index.html
Main HTML structure with:
- Navigation bar
- Table section for filtered data
- Modals for password entry
- Worker task management modal
- Excel upload section

### css/styles.css
Complete stylesheet (627 lines) with:
- Grid/Flexbox layouts
- Button and form styling
- Table styling with hover effects
- Modal styling
- Responsive design
- Dark theme for table headers

### js/main.js
Core application logic (556 lines):
- State management
- Event listeners
- Data filtering and pagination
- Table rendering
- Modal management
- Excel upload handling

### js/api.js
API communication:
- `fetchData()` - Get worker data from backend
- `uploadExcel(file)` - Upload Excel files

### js/utils.js
Helper functions:
- FINCA password verification
- Data filtering and extraction
- Pagination
- Element show/hide utilities
- Excel export

### js/translations.js
Language support with keys for:
- French (FR)
- Arabic (AR)
- All UI strings are translatable

### js/modals.js
Modal management functions:
- Show/hide modals
- Close button handlers
- Overlay management

## Notes

- All state is stored in the `appState` object
- No external dependencies (except for the backend API)
- Uses vanilla JavaScript (ES6+)
- Fully responsive design
- Can be customized easily by editing CSS and JS files

## License

Same as the original React app.
