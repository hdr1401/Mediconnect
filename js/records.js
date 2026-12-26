const Records = {
  getForPatient(patientId) {
    return Storage.get(DB_KEYS.RECORDS, []).filter(r => r.patientId === patientId).sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate));
  },
  create(recordObj) {
    const records = Storage.get(DB_KEYS.RECORDS, []);
    const newRec = { id: 'REC-2026-' + String(records.length + 101), ...recordObj, finalized: true, amendments: [] };
    records.unshift(newRec);
    Storage.set(DB_KEYS.RECORDS, records);
    Storage.addNotification({ userId: newRec.patientId, role: 'patient', title: 'New Medical Record Added', message: `${newRec.hospitalName} (${newRec.doctorName}) added a clinical record.`, link: 'medical-history.html' });
    Storage.addAuditLog({ actor: `${newRec.doctorName} (${newRec.hospitalName})`, role: 'hospital', action: 'RECORD_CREATED', targetId: newRec.id, details: `Finalized record for ${newRec.patientId}` });
    return newRec;
  },
  addAmendment(recordId, doctorName, note) {
    const records = Storage.get(DB_KEYS.RECORDS, []);
    const rec = records.find(r => r.id === recordId);
    if (!rec) return;
    rec.amendments = rec.amendments || [];
    rec.amendments.push({ date: new Date().toISOString().split('T')[0], doctorName, note });
    Storage.set(DB_KEYS.RECORDS, records);
    Storage.addAuditLog({ actor: doctorName, role: 'hospital', action: 'RECORD_AMENDED', targetId: recordId, details: note });
  }
};
