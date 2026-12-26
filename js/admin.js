const AdminModule = {
  updateHospitalStatus(hospitalId, status) {
    const hospitals = Storage.get(DB_KEYS.HOSPITALS, []);
    const hosp = hospitals.find(h => h.id === hospitalId);
    if (!hosp) return;
    hosp.status = status;
    Storage.set(DB_KEYS.HOSPITALS, hospitals);
    Storage.addAuditLog({ actor: 'Super Admin', role: 'admin', action: 'HOSPITAL_' + status.toUpperCase(), targetId: hospitalId, details: `Changed ${hosp.name} status to ${status}` });
  }
};
