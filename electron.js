const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const isDev = require('electron-is-dev');
const io = require('socket.io-client');

let mainWindow;
let alarmProcess = null;
let alarmRunning = false;
let socket = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, 'public', 'logo.png'),
  });

  const startUrl = isDev
    ? 'http://localhost:3000/admin'
    : `file://${path.join(__dirname, 'out/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.control && input.shift && input.key.toLowerCase() === 'i') {
      mainWindow.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  initializeSocketIO();
}

function initializeSocketIO() {
  const serverUrl = isDev ? 'http://localhost:3000' : 'http://localhost:3000';

  socket = io(serverUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Electron Socket.IO connected:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('Electron Socket.IO disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Electron Socket.IO connection error:', error);
  });

  socket.on('new-order', (order) => {
    console.log('New order received via Socket.IO:', order);
    if (mainWindow) {
      mainWindow.webContents.send('new-order-socket', order);
    }
  });
}

async function playAlarmWithPowerShell() {
  const audioPath = path.join(__dirname, 'public', 'sounds', 'ring2.mp3');

  if (!fs.existsSync(audioPath)) {
    console.error('Audio file not found:', audioPath);
    return;
  }

  const escapedPath = audioPath.replace(/'/g, "''");
  const psScript = `
    [System.Reflection.Assembly]::LoadWithPartialName('presentationCore') | Out-Null
    $mediaPlayer = New-Object System.Windows.Media.MediaPlayer
    $mediaPlayer.Open([System.Uri]'file:///${audioPath.replace(/\\\\/g, '/')}')
    
    while ($true) {
      $mediaPlayer.Play()
      Start-Sleep -Milliseconds 2500
    }
  `;

  return new Promise((resolve) => {
    alarmProcess = execFile(
      'powershell.exe',
      ['-NoProfile', '-Command', psScript],
      { timeout: 0 },
      (error, stdout, stderr) => {
        if (error && error.killed !== true) {
          console.error('PowerShell error:', error);
        }
        alarmRunning = false;
        alarmProcess = null;
        resolve();
      }
    );

    alarmRunning = true;
  });
}

function stopAlarm() {
  if (alarmProcess && alarmRunning) {
    try {
      process.kill(-alarmProcess.pid);
    } catch (error) {
      if (alarmProcess) {
        alarmProcess.kill('SIGTERM');
      }
    }
    alarmRunning = false;
    alarmProcess = null;
  }
}

ipcMain.on('play-alarm', (event) => {
  if (!alarmRunning) {
    playAlarmWithPowerShell();
  }
});

ipcMain.on('stop-alarm', (event) => {
  stopAlarm();
});

ipcMain.handle('show-notification', async (event, { title, body, icon }) => {
  const notification = new Notification({
    title,
    body,
    icon: icon ? path.join(__dirname, icon) : path.join(__dirname, 'public', 'logo.png'),
    silent: false,
  });

  notification.show();

  return true;
});

const readyPromise = app.whenReady();

readyPromise.then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  stopAlarm();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('before-quit', () => {
  stopAlarm();
  if (socket) {
    socket.disconnect();
  }
});
