const { app, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');

const CHECK_EVERY = 4 * 60 * 60 * 1000; // проверка каждые 4 часа
let started = false, askedVersion = null;

// getWindow — функция, возвращающая текущее главное окно (оно может быть закрыто/пересоздано)
function initializeUpdater(getWindow) {
  if (started || !app.isPackaged) return; // в режиме npm start обновления не проверяем
  started = true;

  autoUpdater.autoDownload = true;          // скачивать новую версию в фоне
  autoUpdater.autoInstallOnAppQuit = true;  // если выбрано «Позже» — поставить при закрытии
  autoUpdater.allowPrerelease = false;

  const win = () => {
    const w = getWindow && getWindow();
    return w && !w.isDestroyed() ? w : null;
  };

  // Прогресс загрузки показываем на значке в панели задач / Dock
  autoUpdater.on('download-progress', p => {
    const w = win(); if (w) w.setProgressBar(p.percent / 100);
  });

  autoUpdater.on('update-downloaded', info => {
    const w = win(); if (w) w.setProgressBar(-1);
    if (askedVersion === info.version) return; // не спрашивать одно и то же дважды
    askedVersion = info.version;

    const opts = {
      type: 'info',
      buttons: ['Перезапустить сейчас', 'Позже'],
      defaultId: 0, cancelId: 1,
      title: 'Обновление Plume',
      message: `Доступна новая версия ${info.version}`,
      detail: 'Обновление скачано. Если выберете «Позже», оно установится при закрытии приложения.'
    };
    (w ? dialog.showMessageBox(w, opts) : dialog.showMessageBox(opts))
      .then(r => { if (r.response === 0) autoUpdater.quitAndInstall(true, true); });
  });

  autoUpdater.on('error', err => {
    const w = win(); if (w) w.setProgressBar(-1);
    console.error('[updater]', err ? err.message : 'unknown error');
  });

  const check = () => autoUpdater.checkForUpdates().catch(e => console.error('[updater] check failed:', e.message));
  setTimeout(check, 10000); // первая проверка через 10 секунд, чтобы не тормозить запуск
  setInterval(check, CHECK_EVERY);
}

module.exports = { initializeUpdater };
