const DB_KEYS = {
  SESSION: 'mc_session',
  PATIENTS: 'mc_patients',
  HOSPITALS: 'mc_hospitals',
  DOCTORS: 'mc_doctors',
  STAFF: 'mc_staff',
  RECORDS: 'mc_records',
  DRAFTS: 'mc_record_drafts',
  APPOINTMENTS: 'mc_appointments',
  CONSENTS: 'mc_consents',
  NOTIFICATIONS: 'mc_notifications',
  AUDIT_LOGS: 'mc_audit_logs',
  THEME: 'mc_theme'
};

const Storage = {
  get(key, fallback = []) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  getSession() { return this.get(DB_KEYS.SESSION, null); },
  setSession(user) { this.set(DB_KEYS.SESSION, user); },
  clearSession() { localStorage.removeItem(DB_KEYS.SESSION); },

  addAuditLog({ actor, role, action, targetId, details }) {
    const logs = this.get(DB_KEYS.AUDIT_LOGS, []);
    logs.unshift({ id: 'AUD-' + Date.now(), timestamp: new Date().toISOString(), actor, role, action, targetId, details });
    this.set(DB_KEYS.AUDIT_LOGS, logs);
  },

  addNotification({ userId, role, title, message, link = '#' }) {
    const list = this.get(DB_KEYS.NOTIFICATIONS, []);
    list.unshift({ id: 'NOTIF-' + Date.now(), userId, role, title, message, link, read: false, createdAt: new Date().toISOString() });
    this.set(DB_KEYS.NOTIFICATIONS, list);
  },

  generatePatientId() {
    const patients = this.get(DB_KEYS.PATIENTS, []);
    return `MED-2026-${String(patients.length + 1).padStart(5, '0')}`;
  },

  initSeedData() {
    if (localStorage.getItem(DB_KEYS.PATIENTS)) return;

    const patients = [
      { id: 'MED-2026-00001', name: 'Rahul Sharma', dob: '1994-05-14', age: 32, gender: 'Male', mobile: '9876543210', email: 'patient@demo.com', password: 'demo123', bloodGroup: 'O+', allergies: ['Penicillin', 'Dust Mites'] },
      { id: 'MED-2026-00002', name: 'Ananya Verma', dob: '1998-11-22', age: 28, gender: 'Female', mobile: '9820112233', email: 'ananya@example.com', password: 'demo123', bloodGroup: 'B+', allergies: ['None'] },
      { id: 'MED-2026-00003', name: 'Vikram Patel', dob: '1981-02-09', age: 45, gender: 'Male', mobile: '9898776655', email: 'vikram@example.com', password: 'demo123', bloodGroup: 'A+', allergies: ['Sulfa Drugs'] }
    ];

    const hospitals = [
      { id: 'HOSP-001', name: 'Apollo City Care', regNumber: 'REG-MH-2019-8841', type: 'Multi-Specialty', location: 'Mumbai, Maharashtra', contact: '+91 22 4012 9000', email: 'hospital@demo.com', password: 'demo123', status: 'Active', submittedAt: '2026-01-12' },
      { id: 'HOSP-002', name: 'Fortis Heart Institute', regNumber: 'REG-DL-2020-3329', type: 'Cardiac Specialty', location: 'New Delhi, Delhi', contact: '+91 11 4713 5000', email: 'fortis@demo.com', password: 'demo123', status: 'Active', submittedAt: '2026-02-04' },
      { id: 'HOSP-003', name: 'Sunrise Multispeciality Hospital', regNumber: 'REG-GJ-2026-9910', type: 'Multi-Specialty', location: 'Surat, Gujarat', contact: '+91 261 245 8800', email: 'sunrise@demo.com', password: 'demo123', status: 'Pending', submittedAt: '2026-12-22' },
      { id: 'HOSP-004', name: 'GreenLeaf Diagnostics', regNumber: 'REG-KA-2021-4412', type: 'Diagnostic Center', location: 'Bengaluru, Karnataka', contact: '+91 80 2234 7711', email: 'greenleaf@demo.com', password: 'demo123', status: 'Suspended', submittedAt: '2026-04-18' }
    ];

    const doctors = [
      { id: 'DOC-101', hospitalId: 'HOSP-001', name: 'Dr. Priya Nair', specialization: 'Cardiologist', department: 'Cardiology', license: 'MCI-44821', status: 'Active' },
      { id: 'DOC-102', hospitalId: 'HOSP-001', name: 'Dr. Arjun Mehta', specialization: 'General Physician', department: 'Internal Medicine', license: 'MCI-39104', status: 'Active' },
      { id: 'DOC-103', hospitalId: 'HOSP-001', name: 'Dr. Sneha Kulkarni', specialization: 'Endocrinologist', department: 'Endocrinology', license: 'MCI-52990', status: 'On Leave' }
    ];

    const staff = [
      { id: 'STF-201', hospitalId: 'HOSP-001', name: 'Riya Deshmukh', role: 'Head Nurse', department: 'Cardiology', contact: '9820445511', status: 'Active' },
      { id: 'STF-202', hospitalId: 'HOSP-001', name: 'Karan Joshi', role: 'Lab Technician', department: 'Pathology', contact: '9820445522', status: 'Active' },
      { id: 'STF-203', hospitalId: 'HOSP-001', name: 'Meera Iyer', role: 'Receptionist', department: 'Front Desk', contact: '9820445533', status: 'Active' }
    ];

    const records = [
      {
        id: 'REC-2026-101', patientId: 'MED-2026-00001', patientName: 'Rahul Sharma',
        hospitalId: 'HOSP-001', hospitalName: 'Apollo City Care', doctorName: 'Dr. Priya Nair',
        department: 'Cardiology', visitType: 'OPD', visitDate: '2026-12-18',
        symptoms: 'Mild fatigue and occasional morning headache',
        diagnosis: 'Stage 1 Essential Hypertension',
        vitals: { bp: '134/86', hr: 76, temp: '98.4°F', weight: '74 kg' },
        allergies: 'Penicillin',
        notes: 'Advised low-sodium diet, 30 min daily brisk walking, and BP monitoring for 4 weeks.',
        prescriptions: [{ medicine: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days', instructions: 'After breakfast' }],
        labReports: [{ name: 'Lipid Profile', date: '2026-12-18', status: 'Normal' }],
        finalized: true, amendments: []
      },
      {
        id: 'REC-2026-102', patientId: 'MED-2026-00001', patientName: 'Rahul Sharma',
        hospitalId: 'HOSP-001', hospitalName: 'Apollo City Care', doctorName: 'Dr. Arjun Mehta',
        department: 'Internal Medicine', visitType: 'Follow-Up', visitDate: '2026-11-04',
        symptoms: 'Routine quarterly wellness check',
        diagnosis: 'Vitamin D Deficiency',
        vitals: { bp: '122/80', hr: 72, temp: '98.2°F', weight: '75 kg' },
        allergies: 'Penicillin',
        notes: 'Serum Vitamin D at 18 ng/mL. Prescribed weekly supplementation.',
        prescriptions: [{ medicine: 'Cholecalciferol (Vit D3)', dosage: '60,000 IU', frequency: 'Once weekly', duration: '8 weeks', instructions: 'With milk after dinner' }],
        labReports: [{ name: 'Complete Blood Count (CBC)', date: '2026-11-04', status: 'Normal' }],
        finalized: true, amendments: []
      }
    ];

    const consents = [
      { id: 'CON-901', patientId: 'MED-2026-00001', patientName: 'Rahul Sharma', hospitalId: 'HOSP-001', hospitalName: 'Apollo City Care', requestDate: '2026-12-15', purpose: 'Ongoing Cardiology Care', categories: ['Medical History', 'Prescriptions', 'Lab Reports', 'Allergies'], duration: '30 Days', status: 'Access Granted' },
      { id: 'CON-902', patientId: 'MED-2026-00001', patientName: 'Rahul Sharma', hospitalId: 'HOSP-002', hospitalName: 'Fortis Heart Institute', requestDate: '2026-12-24', purpose: 'Second Opinion Consultation', categories: ['Medical History', 'Lab Reports'], duration: '7 Days', status: 'Awaiting Consent' }
    ];

    const appointments = [
      { id: 'APT-501', patientId: 'MED-2026-00001', patientName: 'Rahul Sharma', hospitalId: 'HOSP-001', hospitalName: 'Apollo City Care', doctorName: 'Dr. Priya Nair', department: 'Cardiology', date: '2026-12-28', time: '10:30 AM', reason: 'BP Follow-up', status: 'Upcoming' },
      { id: 'APT-502', patientId: 'MED-2026-00002', patientName: 'Ananya Verma', hospitalId: 'HOSP-001', hospitalName: 'Apollo City Care', doctorName: 'Dr. Arjun Mehta', department: 'Internal Medicine', date: '2026-12-26', time: '04:00 PM', reason: 'Seasonal Fever', status: 'Upcoming' }
    ];

    const notifications = [
      { id: 'NOTIF-1', userId: 'MED-2026-00001', role: 'patient', title: 'New Hospital Access Request', message: 'Fortis Heart Institute requested access to your Medical History & Lab Reports.', link: 'consent-management.html', read: false, createdAt: '2026-12-24T10:15:00Z' },
      { id: 'NOTIF-2', userId: 'MED-2026-00001', role: 'patient', title: 'New Prescription Added', message: 'Dr. Priya Nair added Amlodipine 5mg to your prescriptions.', link: 'prescriptions.html', read: false, createdAt: '2026-12-18T14:30:00Z' }
    ];

    const auditLogs = [
      { id: 'AUD-1', timestamp: '2026-12-24T10:15:00Z', actor: 'Fortis Heart Institute', role: 'hospital', action: 'CONSENT_REQUESTED', targetId: 'MED-2026-00001', details: 'Requested Medical History & Lab Reports for 7 Days' },
      { id: 'AUD-2', timestamp: '2026-12-18T14:30:00Z', actor: 'Dr. Priya Nair (Apollo City Care)', role: 'hospital', action: 'RECORD_CREATED', targetId: 'REC-2026-101', details: 'Finalized clinical record for MED-2026-00001' }
    ];

    this.set(DB_KEYS.PATIENTS, patients);
    this.set(DB_KEYS.HOSPITALS, hospitals);
    this.set(DB_KEYS.DOCTORS, doctors);
    this.set(DB_KEYS.STAFF, staff);
    this.set(DB_KEYS.RECORDS, records);
    this.set(DB_KEYS.DRAFTS, []);
    this.set(DB_KEYS.APPOINTMENTS, appointments);
    this.set(DB_KEYS.CONSENTS, consents);
    this.set(DB_KEYS.NOTIFICATIONS, notifications);
    this.set(DB_KEYS.AUDIT_LOGS, auditLogs);
  }
};

Storage.initSeedData();
