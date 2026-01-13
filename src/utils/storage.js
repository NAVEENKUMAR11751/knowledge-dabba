const STORAGE_KEYS = {
  KNOWLEDGE: 'mystudyos_knowledge',
  TIMETABLE: 'mystudyos_timetable',
  REVISION: 'mystudyos_revision',
  SETTINGS: 'mystudyos_settings',
  DRIVE_TOKEN: 'mystudyos_drive_token',
};

export const loadData = (key, defaultValue) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error(`Error loading data for ${key}:`, error);
    return defaultValue;
  }
};

export const saveData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving data for ${key}:`, error);
  }
};

export const clearData = (key) => {
  localStorage.removeItem(key);
};

export { STORAGE_KEYS };
