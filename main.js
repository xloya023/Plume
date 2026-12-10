const { initializeUpdater } = require("./updater");
const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path'), fs = require('fs');
let win, file, db;

const DEF = { tasks: [], settings: { theme: 'light', notify: true, autostart: false,
  subjects: [{name:'Математика',color:'#7c5cf0'},{name:'Портосский',color:'#e5586e'},{name:'Физика',color:'#2a9fd6'},{name:'История',color:'#d49a1c'},{name:'Английский',color:'#3fb27f'}] } };

const load = () => { try { db = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { db = structuredClone(DEF); } };
const save = () => fs.writeFileSync(file, JSON.stringify(db, null, 2));
const login = () => app.setLoginItemSettings({ openAtLogin: !!db.settings.autostart });


function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 880,
    minHeight: 600,
    title: 'Plume',

    ...(process.platform === 'darwin'
      ? {
          titleBarStyle: 'hidden',
          trafficLightPosition: { x: 16, y: 14 }
        }
      : {}),

    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (process.platform !== 'darwin') {
    win.removeMenu();
  }

  win.loadFile(path.join(__dirname, 'index.html'));

  win.on('closed', () => {
    win = null;
  });
}

const showWindow = () => { if (!win) createWindow(); win.show(); win.focus(); };

const isToday = (day) => {
  const today = new Date();

  return (
    day.getDate() === today.getDate() &&
    day.getMonth() === today.getMonth() &&
    day.getFullYear() === today.getFullYear()
  );
};

// Напоминания работают в главном процессе — в том числе при свёрнутом окне
function check() {
  if (!db.settings.notify) return;
  const now = Date.now(); let changed = false;
  for (const t of db.tasks) {
    if (t.status === 'done' || !t.remind || t.notified) continue;
    const due = new Date(t.date + 'T' + (t.time || '23:59')).getTime();
    if (now >= due - t.remind * 60000 && now < due) {
      const n = new Notification({ title: '' + t.title, body: `${t.subject || 'Без предмета'} · сдача в ${t.time || '23:59'}` });
      n.on('click', showWindow); n.show();
      t.notified = true; changed = true;
    }
  }
  if (changed) { save(); if (win) win.webContents.send('db:changed'); }
}

app.setAppUserModelId('com.plume.planner');
app.whenReady().then(() => {
  file = path.join(app.getPath('userData'), 'data.json');
  load(); login();
  ipcMain.handle('db:get', () => db);
  ipcMain.handle('db:set', (e, d) => { db = d; save(); login(); return true; });
  createWindow(); check(); setInterval(check, 15000);
  initializeUpdater(() => win);
  app.on('activate', showWindow);
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
