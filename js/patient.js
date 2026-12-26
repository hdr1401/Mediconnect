const PatientModule = {
  getCurrentPatient() {
    const session = Storage.getSession();
    return Storage.get(DB_KEYS.PATIENTS, []).find(p => p.id === session?.id);
  }
};
