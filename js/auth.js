const Auth = {
  togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.innerHTML = `<i data-lucide="${isPass ? 'eye-off' : 'eye'}" style="width:16px;height:16px;"></i>`;
    if (window.lucide) lucide.createIcons();
  },
  loginPatient(identifier, password, isOtp = false) {
    const patients = Storage.get(DB_KEYS.PATIENTS, []);
    const user = patients.find(p => p.email?.toLowerCase() === identifier.toLowerCase() || p.mobile === identifier || p.id === identifier);
    if (!user) { UI.toast('No patient account found.', 'danger'); return false; }
    if (!isOtp && user.password !== password) { UI.toast('Invalid password.', 'danger'); return false; }
    Storage.setSession({ role: 'patient', id: user.id, name: user.name, email: user.email, mobile: user.mobile, demoMode: true });
    UI.toast(`Welcome back, ${user.name}!`, 'success');
    setTimeout(() => (window.location.href = 'patient-dashboard.html'), 350);
    return true;
  },
  demoPatientLogin() { this.loginPatient('patient@demo.com', 'demo123'); },
  registerPatient(formData) {
    const patients = Storage.get(DB_KEYS.PATIENTS, []);
    if (patients.some(p => p.mobile === formData.mobile)) { UI.toast('Mobile number already registered.', 'warning'); return null; }
    const age = Math.max(0, new Date().getFullYear() - new Date(formData.dob).getFullYear());
    const newPatient = {
      id: Storage.generatePatientId(), name: formData.name.trim(), dob: formData.dob, age,
      gender: formData.gender, mobile: formData.mobile.trim(),
      email: formData.email.trim() || `${formData.mobile}@mediconnect.demo`,
      password: formData.password, bloodGroup: 'Not Specified', allergies: ['None']
    };
    patients.push(newPatient);
    Storage.set(DB_KEYS.PATIENTS, patients);
    Storage.setSession({ role: 'patient', id: newPatient.id, name: newPatient.name, email: newPatient.email, mobile: newPatient.mobile, demoMode: true });
    Storage.addAuditLog({ actor: newPatient.name, role: 'patient', action: 'PATIENT_REGISTERED', targetId: newPatient.id, details: 'Registered and assigned unique Patient ID' });
    return newPatient;
  },
  loginHospital(email, password) {
    const hospitals = Storage.get(DB_KEYS.HOSPITALS, []);
    const hosp = hospitals.find(h => h.email.toLowerCase() === email.toLowerCase());
    if (!hosp || hosp.password !== password) { UI.toast('Invalid hospital email or password.', 'danger'); return false; }
    if (hosp.status === 'Pending') { UI.toast('Hospital application is Pending Admin approval.', 'warning'); return false; }
    if (hosp.status !== 'Active') { UI.toast(`Access blocked: Hospital is ${hosp.status}.`, 'danger'); return false; }
    Storage.setSession({ role: 'hospital', id: hosp.id, name: hosp.name, email: hosp.email, demoMode: true });
    UI.toast(`Signed in to ${hosp.name}`, 'success');
    setTimeout(() => (window.location.href = 'hospital-dashboard.html'), 350);
    return true;
  },
  demoHospitalLogin() { this.loginHospital('hospital@demo.com', 'demo123'); },
  registerHospital(data) {
    const hospitals = Storage.get(DB_KEYS.HOSPITALS, []);
    if (hospitals.some(h => h.email.toLowerCase() === data.email.toLowerCase())) { UI.toast('Email already registered.', 'warning'); return null; }
    const newHosp = {
      id: 'HOSP-' + String(hospitals.length + 1).padStart(3, '0'),
      name: data.name.trim(), regNumber: data.regNumber.trim(), type: data.type,
      location: data.location.trim(), contact: data.contact.trim(), email: data.email.trim(),
      password: data.password, status: 'Pending', submittedAt: new Date().toISOString().split('T')[0]
    };
    hospitals.unshift(newHosp);
    Storage.set(DB_KEYS.HOSPITALS, hospitals);
    Storage.addAuditLog({ actor: newHosp.name, role: 'hospital', action: 'HOSPITAL_APPLIED', targetId: newHosp.id, details: `Submitted registration (${newHosp.regNumber})` });
    return newHosp;
  },
  loginAdmin(email, password) {
    if (email.toLowerCase() === 'admin@demo.com' && password === 'demo123') {
      Storage.setSession({ role: 'admin', id: 'ADMIN-001', name: 'Super Admin', email: 'admin@demo.com', demoMode: true });
      UI.toast('Signed in to Super Admin Console', 'success');
      setTimeout(() => (window.location.href = 'admin-dashboard.html'), 350);
      return true;
    }
    UI.toast('Invalid admin credentials.', 'danger');
    return false;
  },
  demoAdminLogin() { this.loginAdmin('admin@demo.com', 'demo123'); }
};
