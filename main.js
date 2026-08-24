const { app, BrowserWindow } = require('electron');
const path = require('path');

// Express Server ko start karein
try {
  require('./server');
} catch (err) {
  console.error("Server start error:", err);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1366,
    height: 768,
    title: "RadhemaiStationery Shop Management System",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // index.html load karein
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});