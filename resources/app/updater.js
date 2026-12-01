
const { app, BrowserWindow, ipcMain } = require("electron");
const { autoUpdater } = require("electron-updater");

let mainWindow = null;
let updateDownloaded = false;

autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;

// Не передаём пользовательские заголовки сторонним серверам
autoUpdater.crossOriginHeaders = () => [];

function sendUpdateStatus(status, data = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("updater:status", {
      status,
      ...data
    });
  }
}

function initializeUpdater(window) {
  mainWindow = window;

  if (!app.isPackaged) {
    console.log("Updater disabled in development mode");
    return;
  }

  autoUpdater.on("checking-for-update", () => {
    sendUpdateStatus("checking");
  });

  autoUpdater.on("update-available", (info) => {
    sendUpdateStatus("available", {
      version: info.version
    });
  });

  autoUpdater.on("update-not-available", (info) => {
    sendUpdateStatus("not-available", {
      version: info.version
    });
  });

  autoUpdater.on("download-progress", (progress) => {
    sendUpdateStatus("downloading", {
      percent: Math.round(progress.percent),
      transferred: progress.transferred,
      total: progress.total,
      bytesPerSecond: progress.bytesPerSecond
    });
  });

  autoUpdater.on("update-downloaded", (info) => {
    updateDownloaded = true;

    sendUpdateStatus("downloaded", {
      version: info.version
    });
  });

  autoUpdater.on("error", (error) => {
    console.error("Updater error:", error);

    sendUpdateStatus("error", {
      message: error.message
    });
  });

  // Проверяем наличие новой версии
  autoUpdater.checkForUpdates().catch((error) => {
    console.error("Update check failed:", error);
  });
}

// Проверка обновлений по запросу интерфейса
ipcMain.handle("updater:check", async () => {
  if (!app.isPackaged) {
    return { status: "development" };
  }

  try {
    await autoUpdater.checkForUpdates();
    return { status: "checking" };
  } catch (error) {
    return {
      status: "error",
      message: error.message
    };
  }
});

// Установка загруженного обновления
ipcMain.handle("updater:install", () => {
  if (updateDownloaded) {
    autoUpdater.quitAndInstall(false, true);
    return true;
  }

  return false;
});

module.exports = {
  initializeUpdater
};
