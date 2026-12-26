const HospitalModule = {
  getCurrentHospital() {
    const session = Storage.getSession();
    return Storage.get(DB_KEYS.HOSPITALS, []).find(h => h.id === session?.id);
  }
};
