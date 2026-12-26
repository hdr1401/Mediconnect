const Consent = {
  getLatest(hospitalId, patientId) {
    const list = Storage.get(DB_KEYS.CONSENTS, []).filter(c => c.hospitalId === hospitalId && c.patientId === patientId);
    return list.length ? list[0] : null;
  },
  requestAccess({ hospitalId, hospitalName, patientId, patientName, purpose, categories, duration }) {
    const consents = Storage.get(DB_KEYS.CONSENTS, []);
    const req = {
      id: 'CON-' + Date.now(), patientId, patientName, hospitalId, hospitalName,
      requestDate: new Date().toISOString().split('T')[0], purpose, categories, duration, status: 'Awaiting Consent'
    };
    consents.unshift(req);
    Storage.set(DB_KEYS.CONSENTS, consents);
    Storage.addNotification({ userId: patientId, role: 'patient', title: 'New Hospital Access Request', message: `${hospitalName} requested access (${purpose}).`, link: 'consent-management.html' });
    Storage.addAuditLog({ actor: hospitalName, role: 'hospital', action: 'CONSENT_REQUESTED', targetId: patientId, details: `Requested ${categories.join(', ')} for ${duration}` });
    return req;
  },
  updateStatus(consentId, newStatus) {
    const consents = Storage.get(DB_KEYS.CONSENTS, []);
    const idx = consents.findIndex(c => c.id === consentId);
    if (idx === -1) return;
    consents[idx].status = newStatus;
    Storage.set(DB_KEYS.CONSENTS, consents);
    const c = consents[idx];
    Storage.addNotification({ userId: c.hospitalId, role: 'hospital', title: `Consent ${newStatus}`, message: `${c.patientName} (${c.patientId}) updated access to: ${newStatus}`, link: 'patient-search.html' });
    Storage.addAuditLog({ actor: c.patientName, role: 'patient', action: 'CONSENT_' + newStatus.toUpperCase().replace(/\s+/g, '_'), targetId: c.hospitalId, details: `Consent ${c.id} changed to ${newStatus}` });
  }
};
