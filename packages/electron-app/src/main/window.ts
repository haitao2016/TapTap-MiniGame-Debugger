import { BrowserWindow, screen } from 'electron';
import * as path from 'path';

export function initWindow(): BrowserWindow {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const mainWindow = new BrowserWindow({
    width: Math.min(width - 100, 1400),
    height: Math.min(height - 100, 800),
    minWidth: 1024,
    minHeight: 600,
    title: 'TapTap MiniGame Debugger',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    frame: true,
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:8080');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    (global as any).mainWindow = null;
  });

  return mainWindow;
}