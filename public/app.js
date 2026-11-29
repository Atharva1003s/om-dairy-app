(() => {
  const I18N = {
    en: {
      authSubtitle: 'Brand Ledger & Monthly Records',
      loginTab: 'Login',
      registerTab: 'New Account',
      usernameLabel: 'Username',
      usernamePlaceholder: 'e.g. owner',
      displayNameLabel: 'Display Name',
      displayNamePlaceholder: 'e.g. OM Dairy Manager',
      passwordLabel: 'PIN / Password',
      passwordPlaceholder: 'Enter PIN or password',
      loginBtn: 'Login to OM Dairy',
      registerBtn: 'Create Account & Login',
      defaultLoginTitle: 'First-time default login:',
      usernameShort: 'Username',
      pinShort: 'PIN',
      fillDefault: 'Fill default',
      navBrands: 'Brands & Amounts',
      navMonthly: 'Monthly Records',
      navHistory: 'History Log',
      navSettings: 'Settings',
      logoutBtn: 'Logout',
      kpiBrands: 'Registered Brands',
      kpiBrandsSub: 'Saved permanently in DB',
      kpiTotalAdded: 'Total Added (₹)',
      kpiTotalAddedSub: 'All brand bills & entries',
      heroTitle: 'Add Your Brand & Net Amount',
      heroSubtitle: "Register a new brand or add a new bill's net amount to an existing brand by typing.",
      addBrandAmountBtn: '⌨️ Add Brand / Amount',
      registeredBrandsHeading: 'Your Registered Brands',
      registeredBrandsHint: '(Click any brand to open & add net amount)',
      searchBrandPlaceholder: 'Search brand (e.g. Amul, Chitale, Dinshaw)...',
      backToBrands: '← Back to Brands',
      addAmountShort: '⌨️ + Add Amount',
      brandRecordBtn: '📊 Brand Record',
      editBrandBtn: 'Edit Brand',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      delShort: 'Del',
      totalAddedLabel: 'Total Added',
      totalEntriesLabel: 'Total Entries',
      entriesWord: 'entries',
      lastUpdatedLabel: 'Last updated',
      firstEntryLabel: 'First Entry',
      clickToOpenHint: 'Click to open & add net amount →',
      addedEntriesHeading: 'Added Entries (Date-Wise Cards)',
      allMonths: 'All Months',
      allBrands: 'All Brands',
      monthlyTitle: 'Monthly Dairy Records',
      monthlySubtitle: 'Track net amount added for each brand every month.',
      exportCsv: '⬇ Export CSV',
      printBtn: '🖨 Print',
      brandSummaryPrefix: 'Brand Summary —',
      colBrand: 'Brand',
      colPrevMonths: 'Previous Months (₹)',
      colAddedMonth: 'Added In Month (₹)',
      colTotalTillMonth: 'Total Till Month (₹)',
      colEntries: 'Entries',
      allMonthsHistory: 'All Months History',
      colMonth: 'Month',
      colTotalAdded: 'Total Added (₹)',
      colBrandsUpdated: 'Brands Updated',
      colTotalEntries: 'Total Entries',
      colAction: 'Action',
      viewMonthBtn: 'View Month',
      historyTitle: 'Date-Wise Added Log',
      historySubtitle: 'Every brand bill net amount is permanently saved with its date. Edit or delete any entry.',
      searchNotesPlaceholder: 'Search brand or notes...',
      colDate: 'Date',
      colNetAmount: 'Net Amount (₹)',
      colNotes: 'Notes',
      colActions: 'Actions',
      dairySettingsTitle: 'Dairy Settings',
      dairyNameLabel: 'Dairy Name',
      saveSettingsBtn: 'Save Settings',
      changePasswordTitle: 'Change Login PIN / Password',
      currentPinLabel: 'Current PIN / Password',
      newPinLabel: 'New PIN / Password (min 4 chars)',
      updatePasswordBtn: 'Update Password',
      addModalTitle: 'Add Brand & Net Amount',
      brandNameRequired: 'Brand Name *',
      netAmountRequired: 'Net Amount (₹) *',
      dateRequired: 'Date *',
      notesOptional: 'Notes (Optional)',
      notesPlaceholder: 'e.g. Morning delivery / Bill #104',
      cancelBtn: 'Cancel',
      saveToDbBtn: 'Save to Database',
      updateBtn: 'Update',
      addedBadge: 'ADDED',
      noBrandsYet: 'No brands registered yet',
      noMatchingBrands: 'No matching brands found',
      noBrandsHint: 'Click "Add Brand / Amount" above to register your first dairy brand!',
      tryDiffSearch: 'Try a different search term.',
      noEntriesBrand: 'No entries yet for this brand',
      noEntriesBrandHint: 'Click "⌨️ + Add Amount" above to add your first entry card.',
      noBrandRecords: 'No brand records yet.',
      noMonthlyEntries: 'No monthly entries yet.',
      noMatchingEntries: 'No matching entries found.',
      existingBrandMatch: '✓ Existing Registered Brand ("{name}") — net amount will add into it',
      newBrandMatch: '★ New Brand — will be registered permanently in database',
      personalRecordTitle: '{name} — Personal Brand Record',
      personalRecordSub: 'Complete month-wise and date-wise ledger for {name}',
      brandMonthlyBreakdown: 'Month-by-Month Record',
      brandDateHistory: 'Complete Date-Wise Entries',
      welcomeToast: 'Welcome to OM Dairy!',
      savedNewBrandToast: 'Registered new brand "{name}" (+{amount})!',
      addedExistingBrandToast: 'Added +{amount} into existing brand "{name}"!',
      brandUpdatedToast: 'Brand updated',
      brandDeletedToast: 'Deleted brand {name}',
      entryUpdatedToast: 'Entry updated',
      entryDeletedToast: 'Entry deleted',
      settingsSavedToast: 'Settings saved!',
      passwordUpdatedToast: 'PIN / Password updated successfully!',
      confirmDeleteBrand: 'Delete brand "{name}" and ALL its monthly records permanently?',
      confirmDeleteEntry: 'Delete this entry? Brand total will update automatically.',
      editBrandModalTitle: 'Edit Brand: {name}',
      editEntryModalTitle: 'Edit Entry: {name}',
      brandNameLabel: 'Brand Name',
      notesLabel: 'Notes',
      netAmountLabel: 'Net Amount (₹)',
      dateLabel: 'Date',
      darkModeBtn: '🌙 Dark',
      lightModeBtn: '☀️ Light',
      installAppBtn: '📲 Install App',
      appInstalledToast: 'OM Dairy installed on your device!',
      backupSyncTitle: 'Backup, Restore & Storage',
      backupSyncHint: 'Download a JSON backup to transfer or merge your brands & entries between PC, Mobile, and Vercel.',
      exportBackupBtn: '⬇ Download Backup (JSON)',
      importBackupBtn: '⬆ Restore / Merge Backup',
      storageSqliteSub: 'Saved in Server SQLite DB',
      storageCloudSub: 'Saved in Cloud DB (Synced)',
      storageLocalSub: 'Saved in THIS browser only',
      storageSqliteStatus: 'Storage Active: Server SQLite Database (data/om-dairy.db).',
      storageCloudStatus: 'Storage Active: Cloud Database (Upstash Redis — synced across devices).',
      storageLocalStatus: 'Storage Active: Browser Local Storage (saved on this browser/device only).',
      bannerOfflineLocalhost: '⚠️ Local server (server.js) is offline — showing browser-only storage, NOT your PC database (data/om-dairy.db). Run start-om-dairy.bat and refresh to load your saved DB brands.',
      bannerVercelNoDb: 'ℹ️ Running in Browser-Only Storage on this device. To sync brands across Mobile & PC on Vercel, connect Upstash Redis in Vercel Storage (or use Backup Export/Import in Settings).',
      backupDownloadedToast: 'Backup JSON downloaded!',
      backupImportedToast: 'Restored {brands} brand(s) and {entries} entry(s)!',
    },
    mr: {
      authSubtitle: 'ब्रँड खातेवही आणि मासिक नोंदी',
      loginTab: 'लॉगिन',
      registerTab: 'नवीन खाते',
      usernameLabel: 'वापरकर्ता नाव (Username)',
      usernamePlaceholder: 'उदा. owner',
      displayNameLabel: 'पूर्ण नाव',
      displayNamePlaceholder: 'उदा. ओम डेअरी व्यवस्थापक',
      passwordLabel: 'पिन / पासवर्ड',
      passwordPlaceholder: 'पिन किंवा पासवर्ड टाका',
      loginBtn: 'ओम डेअरीमध्ये लॉगिन करा',
      registerBtn: 'नवीन खाते तयार करा व लॉगिन करा',
      defaultLoginTitle: 'पहिल्यांदा डिफॉल्ट लॉगिन:',
      usernameShort: 'वापरकर्ता',
      pinShort: 'पिन',
      fillDefault: 'डिफॉल्ट भरा',
      navBrands: 'ब्रँड आणि रक्कम',
      navMonthly: 'मासिक नोंदी',
      navHistory: 'इतिहास नोंद',
      navSettings: 'सेटिंग्ज',
      logoutBtn: 'बाहेर पडा',
      kpiBrands: 'नोंदणीकृत ब्रँड',
      kpiBrandsSub: 'डेटाबेसमध्ये कायमस्वरूपी जतन',
      kpiTotalAdded: 'एकूण जमा (₹)',
      kpiTotalAddedSub: 'सर्व ब्रँड बिले आणि नोंदी',
      heroTitle: 'तुमचा ब्रँड आणि निव्वळ रक्कम जोडा',
      heroSubtitle: 'नवीन ब्रँड नोंदवा किंवा आधीच नोंदवलेल्या ब्रँडमध्ये नवीन बिलाची रक्कम टाइप करून जोडा.',
      addBrandAmountBtn: '⌨️ ब्रँड / रक्कम जोडा',
      registeredBrandsHeading: 'तुमचे नोंदणीकृत ब्रँड',
      registeredBrandsHint: '(उघडण्यासाठी आणि रक्कम जोडण्यासाठी कोणत्याही ब्रँडवर क्लिक करा)',
      searchBrandPlaceholder: 'ब्रँड शोधा (उदा. अमूल, चितळे, दिनशॉ)...',
      backToBrands: '← सर्व ब्रँडवर जा',
      addAmountShort: '⌨️ + रक्कम जोडा',
      brandRecordBtn: '📊 ब्रँड रेकॉर्ड',
      editBrandBtn: 'ब्रँड बदला',
      editBtn: 'बदला',
      deleteBtn: 'हटवा',
      delShort: 'हटवा',
      totalAddedLabel: 'एकूण जमा',
      totalEntriesLabel: 'एकूण नोंदी',
      entriesWord: 'नोंदी',
      lastUpdatedLabel: 'शेवटची नोंद',
      firstEntryLabel: 'पहिली नोंद',
      clickToOpenHint: 'उघडण्यासाठी व रक्कम जोडण्यासाठी क्लिक करा →',
      addedEntriesHeading: 'जमा नोंदी (तारीखनिहाय कार्ड)',
      allMonths: 'सर्व महिने',
      allBrands: 'सर्व ब्रँड',
      monthlyTitle: 'मासिक डेअरी नोंदी',
      monthlySubtitle: 'प्रत्येक महिन्यात प्रत्येक ब्रँडसाठी जमा झालेली निव्वळ रक्कम पहा.',
      exportCsv: '⬇ CSV डाउनलोड',
      printBtn: '🖨 प्रिंट',
      brandSummaryPrefix: 'ब्रँड सारांश —',
      colBrand: 'ब्रँड',
      colPrevMonths: 'मागील महिने (₹)',
      colAddedMonth: 'या महिन्यात जमा (₹)',
      colTotalTillMonth: 'महिन्यापर्यंत एकूण (₹)',
      colEntries: 'नोंदी',
      allMonthsHistory: 'सर्व महिन्यांचा इतिहास',
      colMonth: 'महिना',
      colTotalAdded: 'एकूण जमा (₹)',
      colBrandsUpdated: 'अद्ययावत ब्रँड',
      colTotalEntries: 'एकूण नोंदी',
      colAction: 'कृती',
      viewMonthBtn: 'महिना पहा',
      historyTitle: 'तारीखनिहाय जमा नोंद',
      historySubtitle: 'प्रत्येक ब्रँडची बिलाची रक्कम तारखेसह कायमस्वरूपी जतन केली जाते. कोणतीही नोंद बदला किंवा हटवा.',
      searchNotesPlaceholder: 'ब्रँड किंवा टीप शोधा...',
      colDate: 'तारीख',
      colNetAmount: 'निव्वळ रक्कम (₹)',
      colNotes: 'टिप्पण्या',
      colActions: 'क्रिया',
      dairySettingsTitle: 'डेअरी सेटिंग्ज',
      dairyNameLabel: 'डेअरीचे नाव',
      saveSettingsBtn: 'सेटिंग्ज जतन करा',
      changePasswordTitle: 'लॉगिन पिन / पासवर्ड बदला',
      currentPinLabel: 'सध्याचा पिन / पासवर्ड',
      newPinLabel: 'नवीन पिन / पासवर्ड (किमान ४ अक्षरे)',
      updatePasswordBtn: 'पासवर्ड बदला',
      addModalTitle: 'ब्रँड आणि निव्वळ रक्कम जोडा',
      brandNameRequired: 'ब्रँडचे नाव *',
      netAmountRequired: 'निव्वळ रक्कम (₹) *',
      dateRequired: 'तारीख *',
      notesOptional: 'टिप्पण्या (ऐच्छिक)',
      notesPlaceholder: 'उदा. सकाळची डिलिव्हरी / बिल #१०४',
      cancelBtn: 'रद्द करा',
      saveToDbBtn: 'डेटाबेसमध्ये जतन करा',
      updateBtn: 'अद्ययावत करा',
      addedBadge: 'जमा',
      noBrandsYet: 'अद्याप कोणताही ब्रँड नोंदवलेला नाही',
      noMatchingBrands: 'जुळणारा ब्रँड सापडला नाही',
      noBrandsHint: 'तुमचा पहिला डेअरी ब्रँड नोंदवण्यासाठी वर "ब्रँड / रक्कम जोडा" वर क्लिक करा!',
      tryDiffSearch: 'कृपया वेगळे नाव शोधून पहा.',
      noEntriesBrand: 'या ब्रँडसाठी अद्याप कोणत्याही नोंदी नाहीत',
      noEntriesBrandHint: 'पहिली नोंद जोडण्यासाठी वर "⌨️ + रक्कम जोडा" वर क्लिक करा.',
      noBrandRecords: 'अद्याप ब्रँड नोंदी नाहीत.',
      noMonthlyEntries: 'अद्याप मासिक नोंदी नाहीत.',
      noMatchingEntries: 'जुळणाऱ्या नोंदी सापडल्या नाहीत.',
      existingBrandMatch: '✓ आधीच नोंदणीकृत ब्रँड ("{name}") — रक्कम याच ब्रँडमध्ये जोडली जाईल',
      newBrandMatch: '★ नवीन ब्रँड — डेटाबेसमध्ये कायमस्वरूपी नोंदवला जाईल',
      personalRecordTitle: '{name} — वैयक्तिक ब्रँड रेकॉर्ड',
      personalRecordSub: '{name} साठी संपूर्ण महिनानिहाय आणि तारीखनिहाय खातेवही',
      brandMonthlyBreakdown: 'महिनानिहाय रेकॉर्ड',
      brandDateHistory: 'संपूर्ण तारीखनिहाय नोंदी',
      welcomeToast: 'ओम डेअरीमध्ये स्वागत आहे!',
      savedNewBrandToast: 'नवीन ब्रँड "{name}" नोंदवला (+{amount})!',
      addedExistingBrandToast: '"{name}" ब्रँडमध्ये +{amount} जोडले!',
      brandUpdatedToast: 'ब्रँड अद्ययावत केला',
      brandDeletedToast: 'ब्रँड {name} हटवला',
      entryUpdatedToast: 'नोंद अद्ययावत केली',
      entryDeletedToast: 'नोंद हटवली',
      settingsSavedToast: 'सेटिंग्ज जतन झाल्या!',
      passwordUpdatedToast: 'पिन / पासवर्ड यशस्वीरित्या बदलला!',
      confirmDeleteBrand: '"{name}" ब्रँड आणि त्याच्या सर्व मासिक नोंदी कायमच्या हटवायच्या का?',
      confirmDeleteEntry: 'ही नोंद हटवायची का? ब्रँडची एकूण रक्कम आपोआप बदलेल.',
      editBrandModalTitle: 'ब्रँड बदला: {name}',
      editEntryModalTitle: 'नोंद बदला: {name}',
      brandNameLabel: 'ब्रँडचे नाव',
      notesLabel: 'टिप्पण्या',
      netAmountLabel: 'निव्वळ रक्कम (₹)',
      dateLabel: 'तारीख',
      darkModeBtn: '🌙 रात्र मोड',
      lightModeBtn: '☀️ दिवस मोड',
      installAppBtn: '📲 अ‍ॅप इन्स्टॉल करा',
      appInstalledToast: 'ओम डेअरी अ‍ॅप तुमच्या फोनवर इन्स्टॉल झाले!',
      backupSyncTitle: 'बॅकअप, रिस्टोअर आणि स्टोरेज',
      backupSyncHint: 'पीसी, मोबाईल आणि Vercel दरम्यान ब्रँड आणि नोंदी ट्रान्सफर करण्यासाठी JSON बॅकअप डाउनलोड किंवा अपलोड करा.',
      exportBackupBtn: '⬇ बॅकअप डाउनलोड करा (JSON)',
      importBackupBtn: '⬆ बॅकअप रिस्टोअर करा',
      storageSqliteSub: 'सर्व्हर SQLite डेटाबेसमध्ये जतन',
      storageCloudSub: 'क्लाउड डेटाबेसमध्ये जतन (सिंक)',
      storageLocalSub: 'फक्त या ब्राउझरमध्ये जतन',
      storageSqliteStatus: 'सक्रिय स्टोरेज: सर्व्हर SQLite डेटाबेस (data/om-dairy.db).',
      storageCloudStatus: 'सक्रिय स्टोरेज: क्लाउड डेटाबेस (सर्व डिव्हाइसवर सिंक).',
      storageLocalStatus: 'सक्रिय स्टोरेज: ब्राउझर लोकल स्टोरेज (फक्त या डिव्हाइस/ब्राउझरपुरते मर्यादित).',
      bannerOfflineLocalhost: '⚠️ लोकल सर्व्हर (server.js) बंद आहे — तुम्ही फक्त ब्राउझर स्टोरेज पाहत आहात. तुमचा पीसी डेटाबेस पाहण्यासाठी start-om-dairy.bat सुरू करून रिफ्रेश करा.',
      bannerVercelNoDb: 'ℹ️ हे अ‍ॅप सध्या फक्त या ब्राउझरमध्ये डेटा जतन करत आहे. मोबाईल आणि पीसीवर डेटा सिंक करण्यासाठी Vercel मध्ये Upstash Redis जोडा (किंवा सेटिंग्जमधून बॅकअप वापरा).',
      backupDownloadedToast: 'बॅकअप JSON फाइल डाउनलोड झाली!',
      backupImportedToast: '{brands} ब्रँड आणि {entries} नोंदी यशस्वीरित्या जोडल्या!',
    },
  };

  const MARATHI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

  const state = {
    user: null,
    dairyName: 'OM Dairy',
    lang: localStorage.getItem('om_dairy_lang') === 'mr' ? 'mr' : 'en',
    darkMode: localStorage.getItem('om_dairy_dark') === '1',
    staticMode: false,
    backendConfirmed: false,
    storageMode: 'unknown',
    cloudDbMissing: false,
    offlineLocalhost: false,
    brands: [],
    suggestedBrands: [],
    transactions: [],
    monthlyReport: null,
    currentTab: 'brands',
    selectedBrandId: null,
    brandDetailEntries: [],
    recordBrandId: null,
    authMode: 'login',
  };

  const $ = (id) => document.getElementById(id);

  function t(key, vars = {}) {
    const dict = I18N[state.lang] || I18N.en;
    let str = dict[key] || I18N.en[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v ?? ''));
    }
    return str;
  }

  function localizeDigits(input) {
    const str = String(input ?? '');
    if (state.lang !== 'mr') return str;
    return str.replace(/\d/g, (d) => MARATHI_DIGITS[Number(d)]);
  }

  function fmtNum(n) {
    const val = Number(n || 0);
    const str = Number.isInteger(val)
      ? val.toLocaleString('en-IN')
      : val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return localizeDigits(str);
  }

  function fmtMoney(n) {
    return `₹${fmtNum(n)}`;
  }

  function fmtDate(dateStr) {
    if (!dateStr) return '—';
    return localizeDigits(dateStr);
  }

  function applyDarkMode() {
    document.body.classList.toggle('dark-mode', state.darkMode);
    document.querySelectorAll('[data-toggle-dark]').forEach((btn) => {
      btn.textContent = t(state.darkMode ? 'lightModeBtn' : 'darkModeBtn');
    });
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang === 'mr' ? 'mr' : 'en';
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setLang === state.lang);
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    const isReg = state.authMode === 'register';
    $('auth-submit-btn').textContent = t(isReg ? 'registerBtn' : 'loginBtn');
    applyDarkMode();

    if (state.user) {
      renderStorageStatus();
      renderKPIs();
      renderBrands();
      renderTransactions();
      if (state.monthlyReport) renderMonthlyTables(state.monthlyReport);
      if (state.selectedBrandId) loadBrandDetail(state.selectedBrandId);
      if (state.recordBrandId && !$('brand-record-modal').classList.contains('hidden')) {
        openBrandRecordModal(state.recordBrandId);
      }
      updateBrandMatchIndicator();
    }
  }

  function setLanguage(lang) {
    state.lang = lang === 'mr' ? 'mr' : 'en';
    localStorage.setItem('om_dairy_lang', state.lang);
    applyTranslations();
  }

  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-set-lang]');
    if (langBtn) {
      setLanguage(langBtn.dataset.setLang);
      return;
    }
    const darkBtn = e.target.closest('[data-toggle-dark]');
    if (darkBtn) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('om_dairy_dark', state.darkMode ? '1' : '0');
      applyDarkMode();
    }
  });

  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };
  const norm = (s) => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function downloadCsvFile(filename, csvText) {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function isLocalHostEnv() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1';
  }

  function renderStorageStatus() {
    const subEl = $('kpi-brands-sub');
    const bannerEl = $('storage-banner');
    const settingsStatusEl = $('settings-storage-status');

    if (state.storageMode === 'sqlite') {
      subEl.textContent = t('storageSqliteSub');
      if (settingsStatusEl) settingsStatusEl.textContent = t('storageSqliteStatus');
      bannerEl.classList.add('hidden');
      return;
    }

    if (state.storageMode === 'cloud-kv') {
      subEl.textContent = t('storageCloudSub');
      if (settingsStatusEl) settingsStatusEl.textContent = t('storageCloudStatus');
      bannerEl.classList.add('hidden');
      return;
    }

    subEl.textContent = t('storageLocalSub');
    if (settingsStatusEl) settingsStatusEl.textContent = t('storageLocalStatus');
    if (state.offlineLocalhost) {
      bannerEl.textContent = t('bannerOfflineLocalhost');
      bannerEl.classList.remove('hidden');
    } else if (state.cloudDbMissing) {
      bannerEl.textContent = t('bannerVercelNoDb');
      bannerEl.classList.remove('hidden');
    } else {
      bannerEl.classList.add('hidden');
    }
  }

  async function api(url, opts = {}) {
    if (state.staticMode && window.OMDairyLocalApi) {
      return window.OMDairyLocalApi.handle(url, opts);
    }
    try {
      const res = await fetch(url, {
        credentials: 'same-origin',
        ...opts,
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('STATIC_HOST');
      }
      const data = await res.json();
      if (res.status === 503 && data.cloudDbMissing && window.OMDairyLocalApi) {
        state.staticMode = true;
        state.cloudDbMissing = true;
        state.storageMode = 'browser-local';
        return window.OMDairyLocalApi.handle(url, opts);
      }
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data;
    } catch (err) {
      // Only fall back to browser localStorage on initial static detection, never mid-session after backend is confirmed
      const canFallback =
        window.OMDairyLocalApi &&
        !state.backendConfirmed &&
        (err.message === 'STATIC_HOST' || err.name === 'TypeError');
      if (canFallback) {
        state.staticMode = true;
        state.storageMode = 'browser-local';
        if (err.name === 'TypeError' && isLocalHostEnv()) {
          state.offlineLocalhost = true;
        }
        return window.OMDairyLocalApi.handle(url, opts);
      }
      if (err.name === 'TypeError' && state.backendConfirmed) {
        throw new Error('Server connection lost. Please verify the server is running and try again.');
      }
      throw err;
    }
  }

  // ---- AUTH ----
  async function checkAuth() {
    let data = await api('/api/auth/me');
    if (!state.staticMode && data.cloudDbMissing && window.OMDairyLocalApi) {
      state.staticMode = true;
      state.cloudDbMissing = true;
      state.storageMode = 'browser-local';
      data = await window.OMDairyLocalApi.handle('/api/auth/me');
    } else if (!state.staticMode) {
      state.backendConfirmed = true;
      state.storageMode = data.storageMode || 'sqlite';
    }

    state.dairyName = data.dairyName || 'OM Dairy';
    $('auth-dairy-title').textContent = state.dairyName;
    $('header-dairy-name').textContent = state.dairyName;

    if (data.authenticated) {
      state.user = data.user;
      $('header-user-info').textContent = `${data.user.displayName} (@${data.user.username})`;
      $('auth-view').classList.add('hidden');
      $('app-view').classList.remove('hidden');
      renderStorageStatus();
      await refreshAllData();
    } else {
      state.user = null;
      $('app-view').classList.add('hidden');
      $('auth-view').classList.remove('hidden');
    }
  }

  document.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.authMode = btn.dataset.authMode;
      document.querySelectorAll('.auth-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const isReg = state.authMode === 'register';
      $('auth-display-wrap').classList.toggle('hidden', !isReg);
      $('auth-submit-btn').textContent = t(isReg ? 'registerBtn' : 'loginBtn');
      $('auth-error').classList.add('hidden');
    });
  });

  $('fill-default-btn').addEventListener('click', () => {
    $('auth-username').value = 'owner';
    $('auth-password').value = '1234';
  });

  $('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('auth-error').classList.add('hidden');
    try {
      const endpoint = state.authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      await api(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          username: $('auth-username').value,
          displayName: $('auth-displayname').value,
          password: $('auth-password').value,
        }),
      });
      await checkAuth();
      showToast(t('welcomeToast'));
    } catch (err) {
      $('auth-error').textContent = err.message;
      $('auth-error').classList.remove('hidden');
    }
  });

  $('logout-btn').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' });
    await checkAuth();
  });

  // ---- TABS ----
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab === 'brands') {
        closeBrandDetail();
      }
      switchTab(btn.dataset.tab);
    });
  });

  function switchTab(tab) {
    state.currentTab = tab;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `tab-${tab}`);
    });
    if (tab === 'monthly') loadMonthlyReport();
    if (tab === 'history') loadTransactions();
    if (tab === 'settings') loadSettings();
  }

  // ---- DATA REFRESH ----
  async function refreshAllData() {
    await Promise.all([loadBrands(), loadTransactions(), loadMonthlyReport()]);
    if (state.selectedBrandId) {
      await loadBrandDetail(state.selectedBrandId);
    }
  }

  async function loadBrands() {
    const data = await api('/api/brands');
    state.brands = data.brands || [];
    state.suggestedBrands = data.suggestedBrands || [];
    renderKPIs();
    renderBrands();
    populateBrandDatalistAndFilters();
  }

  function renderKPIs() {
    let totalAdded = 0;
    for (const b of state.brands) {
      totalAdded += Number(b.total_added || 0);
    }
    $('kpi-brands').textContent = fmtNum(state.brands.length);
    $('kpi-in').textContent = fmtMoney(totalAdded);
  }

  function renderBrands() {
    const container = $('brands-list');
    const q = norm($('brand-search').value);
    const filtered = state.brands.filter((b) => !q || norm(b.name).includes(q));

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>${t(state.brands.length === 0 ? 'noBrandsYet' : 'noMatchingBrands')}</h3>
          <p>${t(state.brands.length === 0 ? 'noBrandsHint' : 'tryDiffSearch')}</p>
        </div>`;
      return;
    }

    container.innerHTML = filtered
      .map((b) => {
        const initial = escapeHtml((b.name || 'B').trim().charAt(0).toUpperCase());
        return `
        <article class="brand-card" data-open-brand="${b.id}">
          <div class="brand-card-header">
            <div class="brand-identity">
              <div class="brand-avatar">${initial}</div>
              <div>
                <h4 class="brand-title">${escapeHtml(b.name)}</h4>
                <div class="brand-meta">
                  ${t('lastUpdatedLabel')}: ${fmtDate(b.last_activity_date)} · ${fmtNum(
          b.entry_count || 0
        )} ${t('entriesWord')}
                  ${b.notes ? `<br/>${escapeHtml(b.notes)}` : ''}
                </div>
                <span class="brand-open-hint">${t('clickToOpenHint')}</span>
              </div>
            </div>
            <div class="toolbar-inline">
              <button type="button" class="btn btn-outline btn-sm" data-edit-brand="${b.id}">${t(
          'editBtn'
        )}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-brand="${
                b.id
              }" data-brand-name="${escapeHtml(b.name)}">${t('deleteBtn')}</button>
            </div>
          </div>

          <div class="brand-stats brand-stats-2">
            <div><span>${t('totalAddedLabel')}</span><strong>${fmtMoney(b.total_added)}</strong></div>
            <div><span>${t('colEntries')}</span><strong>${fmtNum(b.entry_count || 0)}</strong></div>
          </div>

          <div class="brand-card-footer">
            <button type="button" class="btn btn-primary btn-sm" data-restock-brand="${escapeHtml(
              b.name
            )}">${t('addAmountShort')}</button>
            <button type="button" class="btn btn-record btn-sm" data-record-brand="${b.id}">${t(
          'brandRecordBtn'
        )}</button>
          </div>
        </article>`;
      })
      .join('');
  }

  $('brand-search').addEventListener('input', renderBrands);

  $('brands-list').addEventListener('click', async (e) => {
    const restockBtn = e.target.closest('[data-restock-brand]');
    if (restockBtn) {
      openAddModal(restockBtn.dataset.restockBrand);
      return;
    }
    const recordBtn = e.target.closest('[data-record-brand]');
    if (recordBtn) {
      await openBrandRecordModal(Number(recordBtn.dataset.recordBrand));
      return;
    }
    const editBrandBtn = e.target.closest('[data-edit-brand]');
    if (editBrandBtn) {
      const brand = state.brands.find((b) => b.id === Number(editBrandBtn.dataset.editBrand));
      if (brand) openEditBrandModal(brand);
      return;
    }
    const delBrandBtn = e.target.closest('[data-del-brand]');
    if (delBrandBtn) {
      const id = Number(delBrandBtn.dataset.delBrand);
      const name = delBrandBtn.dataset.brandName;
      if (confirm(t('confirmDeleteBrand', { name }))) {
        await api(`/api/brands/${id}`, { method: 'DELETE' });
        showToast(t('brandDeletedToast', { name }));
        await refreshAllData();
      }
      return;
    }
    const card = e.target.closest('[data-open-brand]');
    if (card) {
      await openBrandDetail(Number(card.dataset.openBrand));
    }
  });

  // ---- PERSONAL BRAND RECORD MODAL ----
  async function openBrandRecordModal(brandId) {
    const data = await api(`/api/brands/${brandId}/record`);
    state.recordBrandId = brandId;
    const b = data.brand;

    $('record-modal-title').textContent = t('personalRecordTitle', { name: b.name });
    $('record-modal-subtitle').textContent = t('personalRecordSub', { name: b.name });
    $('rec-total-added').textContent = fmtMoney(b.total_added);
    $('rec-total-entries').textContent = fmtNum(b.entry_count || 0);
    $('rec-first-date').textContent = fmtDate(b.first_entry_date);
    $('rec-last-date').textContent = fmtDate(b.last_activity_date);

    $('rec-monthly-tbody').innerHTML =
      data.monthlySummary.length === 0
        ? `<tr><td colspan="3" class="muted">${t('noMonthlyEntries')}</td></tr>`
        : data.monthlySummary
            .map(
              (m) => `
          <tr>
            <td><strong>${escapeHtml(fmtDate(m.month_key))}</strong></td>
            <td style="color:var(--primary);font-weight:700">+${fmtMoney(m.added_in_month)}</td>
            <td>${fmtNum(m.entries_in_month)}</td>
          </tr>`
            )
            .join('');

    $('rec-entries-tbody').innerHTML =
      data.entries.length === 0
        ? `<tr><td colspan="3" class="muted">${t('noEntriesBrand')}</td></tr>`
        : data.entries
            .map(
              (entry) => `
          <tr>
            <td>${escapeHtml(fmtDate(entry.tx_date))}</td>
            <td style="color:var(--primary);font-weight:700">+${fmtMoney(entry.quantity)}</td>
            <td>${escapeHtml(entry.notes || '—')}</td>
          </tr>`
            )
            .join('');

    $('brand-record-modal').classList.remove('hidden');
  }

  $('rec-add-amount-btn').addEventListener('click', () => {
    const brand = state.brands.find((b) => b.id === state.recordBrandId);
    closeModal('brand-record-modal');
    if (brand) openAddModal(brand.name);
  });

  $('rec-export-csv-btn').addEventListener('click', () => {
    if (!state.recordBrandId) return;
    if (state.staticMode && window.OMDairyLocalApi) {
      const exported = window.OMDairyLocalApi.exportBrandRecordCsv(state.recordBrandId);
      if (exported) downloadCsvFile(exported.filename, exported.csv);
      return;
    }
    window.location.href = `/api/brands/${state.recordBrandId}/record/csv`;
  });

  $('rec-print-btn').addEventListener('click', () => window.print());

  // ---- INSIDE BRAND DETAIL VIEW ----
  async function openBrandDetail(brandId) {
    state.selectedBrandId = brandId;
    $('brands-list-view').classList.add('hidden');
    $('brand-detail-view').classList.remove('hidden');
    await loadBrandDetail(brandId);
  }

  function closeBrandDetail() {
    state.selectedBrandId = null;
    $('brand-detail-view').classList.add('hidden');
    $('brands-list-view').classList.remove('hidden');
  }

  async function loadBrandDetail(brandId) {
    const brand = state.brands.find((b) => b.id === brandId);
    if (!brand) {
      closeBrandDetail();
      return;
    }

    $('detail-brand-name').textContent = brand.name;
    $('detail-brand-meta').textContent = `${t('lastUpdatedLabel')}: ${fmtDate(
      brand.last_activity_date
    )} · ${fmtNum(brand.entry_count || 0)} ${t('entriesWord')}${
      brand.notes ? ` · ${brand.notes}` : ''
    }`;
    $('detail-total-in').textContent = fmtMoney(brand.total_added);
    $('detail-entry-count').textContent = fmtNum(brand.entry_count || 0);

    const params = new URLSearchParams({ brandId: String(brandId) });
    if ($('detail-month-filter').value) params.set('month', $('detail-month-filter').value);

    const data = await api(`/api/transactions?${params.toString()}`);
    state.brandDetailEntries = data.transactions || [];
    renderBrandDetailEntries();
  }

  function renderBrandDetailEntries() {
    const container = $('brand-entries-list');
    if (state.brandDetailEntries.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>${t('noEntriesBrand')}</h3>
          <p>${t('noEntriesBrandHint')}</p>
        </div>`;
      return;
    }

    container.innerHTML = state.brandDetailEntries
      .map(
        (tx) => `
        <article class="entry-card entry-in">
          <div class="entry-card-top">
            <div>
              <span class="badge badge-in">${t('addedBadge')}</span>
              <div class="entry-qty qty-in">+${fmtMoney(tx.quantity)}</div>
            </div>
            <div class="entry-date">📅 ${escapeHtml(fmtDate(tx.tx_date))}</div>
          </div>
          ${tx.notes ? `<div class="entry-meta"><span>${escapeHtml(tx.notes)}</span></div>` : ''}
          <div class="entry-card-actions">
            <button type="button" class="btn btn-outline btn-sm" data-detail-edit-tx="${tx.id}">${t(
          'editBtn'
        )}</button>
            <button type="button" class="btn btn-danger btn-sm" data-detail-del-tx="${tx.id}">${t(
          'deleteBtn'
        )}</button>
          </div>
        </article>`
      )
      .join('');
  }

  $('back-to-brands-btn').addEventListener('click', closeBrandDetail);
  $('detail-month-filter').addEventListener('change', () => {
    if (state.selectedBrandId) loadBrandDetail(state.selectedBrandId);
  });

  $('detail-add-typing-btn').addEventListener('click', () => {
    const brand = state.brands.find((b) => b.id === state.selectedBrandId);
    if (brand) openAddModal(brand.name);
  });
  $('detail-record-btn').addEventListener('click', async () => {
    if (state.selectedBrandId) await openBrandRecordModal(state.selectedBrandId);
  });
  $('detail-edit-brand-btn').addEventListener('click', () => {
    const brand = state.brands.find((b) => b.id === state.selectedBrandId);
    if (brand) openEditBrandModal(brand);
  });
  $('detail-del-brand-btn').addEventListener('click', async () => {
    const brand = state.brands.find((b) => b.id === state.selectedBrandId);
    if (!brand) return;
    if (confirm(t('confirmDeleteBrand', { name: brand.name }))) {
      await api(`/api/brands/${brand.id}`, { method: 'DELETE' });
      showToast(t('brandDeletedToast', { name: brand.name }));
      closeBrandDetail();
      await refreshAllData();
    }
  });

  $('brand-entries-list').addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-detail-edit-tx]');
    if (editBtn) {
      const tx = state.brandDetailEntries.find((x) => x.id === Number(editBtn.dataset.detailEditTx));
      if (tx) openEditTxModal(tx);
      return;
    }
    const delBtn = e.target.closest('[data-detail-del-tx]');
    if (delBtn) {
      const txId = Number(delBtn.dataset.detailDelTx);
      if (confirm(t('confirmDeleteEntry'))) {
        await api(`/api/transactions/${txId}`, { method: 'DELETE' });
        showToast(t('entryDeletedToast'));
        await refreshAllData();
      }
    }
  });

  function populateBrandDatalistAndFilters() {
    const dl = $('brand-suggestions-list');
    const allNames = Array.from(
      new Set([...state.brands.map((b) => b.name), ...state.suggestedBrands])
    );
    dl.innerHTML = allNames.map((n) => `<option value="${escapeHtml(n)}"></option>`).join('');

    const hFilter = $('history-brand-filter');
    const prev = hFilter.value;
    hFilter.innerHTML =
      `<option value="">${t('allBrands')}</option>` +
      state.brands.map((b) => `<option value="${b.id}">${escapeHtml(b.name)}</option>`).join('');
    hFilter.value = prev;
  }

  // ---- ADD BRAND & NET AMOUNT MODAL (TYPING) ----
  $('open-add-typing-btn').addEventListener('click', () => openAddModal());

  function renderQuickBrandChips() {
    const chipsWrap = $('quick-brand-chips');
    const regChips = state.brands.map(
      (b) =>
        `<button type="button" class="chip chip-registered" data-chip-brand="${escapeHtml(b.name)}">✓ ${escapeHtml(
          b.name
        )}</button>`
    );
    const extraSuggestions = state.suggestedBrands
      .filter((s) => !state.brands.some((b) => norm(b.name) === norm(s)))
      .slice(0, 8)
      .map(
        (s) =>
          `<button type="button" class="chip" data-chip-brand="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`
      );

    chipsWrap.innerHTML = [...regChips, ...extraSuggestions].join('');
  }

  $('quick-brand-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip-brand]');
    if (!btn) return;
    $('add-brand-name').value = btn.dataset.chipBrand;
    updateBrandMatchIndicator();
  });

  function updateBrandMatchIndicator() {
    const val = $('add-brand-name').value.trim();
    const pill = $('brand-match-indicator');
    if (!val) {
      pill.classList.add('hidden');
      return;
    }
    const matched = state.brands.find((b) => norm(b.name) === norm(val));
    pill.classList.remove('hidden', 'match-existing', 'match-new');
    if (matched) {
      pill.classList.add('match-existing');
      pill.textContent = t('existingBrandMatch', { name: matched.name });
    } else {
      pill.classList.add('match-new');
      pill.textContent = t('newBrandMatch');
    }
  }

  $('add-brand-name').addEventListener('input', updateBrandMatchIndicator);

  function openAddModal(prefillBrand = '') {
    $('add-stock-form').reset();
    $('add-tx-date').value = todayISO();
    $('add-brand-name').value = prefillBrand;
    $('add-form-error').classList.add('hidden');

    renderQuickBrandChips();
    updateBrandMatchIndicator();
    $('add-modal').classList.remove('hidden');
  }

  $('add-stock-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('add-form-error').classList.add('hidden');

    try {
      const res = await api('/api/brands/stock', {
        method: 'POST',
        body: JSON.stringify({
          brandName: $('add-brand-name').value.trim(),
          type: 'IN',
          netAmount: Number($('add-net-amount').value),
          txDate: $('add-tx-date').value,
          notes: $('add-notes').value.trim(),
        }),
      });
      closeModal('add-modal');
      showToast(
        t(res.brandCreated ? 'savedNewBrandToast' : 'addedExistingBrandToast', {
          name: res.brand.name,
          amount: fmtMoney(res.transaction.quantity),
        })
      );
      await refreshAllData();
    } catch (err) {
      $('add-form-error').textContent = err.message;
      $('add-form-error').classList.remove('hidden');
    }
  });

  // ---- MONTHLY REPORTS ----
  async function loadMonthlyReport(requestedMonth) {
    const month = requestedMonth || $('monthly-select').value || todayISO().slice(0, 7);
    const data = await api(`/api/reports/monthly?month=${encodeURIComponent(month)}`);
    state.monthlyReport = data;
    renderMonthlyTables(data);
  }

  function renderMonthlyTables(data) {
    const mSelect = $('monthly-select');
    mSelect.innerHTML = data.availableMonths
      .map(
        (m) =>
          `<option value="${m}" ${m === data.month ? 'selected' : ''}>${escapeHtml(
            fmtDate(m)
          )}</option>`
      )
      .join('');

    const hMonth = $('history-month-filter');
    const prevH = hMonth.value;
    hMonth.innerHTML =
      `<option value="">${t('allMonths')}</option>` +
      data.availableMonths
        .map((m) => `<option value="${m}">${escapeHtml(fmtDate(m))}</option>`)
        .join('');
    hMonth.value = prevH;

    const dMonth = $('detail-month-filter');
    const prevD = dMonth.value;
    dMonth.innerHTML =
      `<option value="">${t('allMonths')}</option>` +
      data.availableMonths
        .map((m) => `<option value="${m}">${escapeHtml(fmtDate(m))}</option>`)
        .join('');
    dMonth.value = prevD;

    $('monthly-label-brand').textContent = fmtDate(data.month);

    $('monthly-brand-tbody').innerHTML =
      data.brandSummary.length === 0
        ? `<tr><td colspan="5" class="muted">${t('noBrandRecords')}</td></tr>`
        : data.brandSummary
            .map(
              (r) => `
          <tr>
            <td><strong>${escapeHtml(r.brand_name)}</strong></td>
            <td>${fmtMoney(r.previous_total)}</td>
            <td style="color:var(--primary);font-weight:700">+${fmtMoney(r.added_in_month)}</td>
            <td><strong>${fmtMoney(r.cumulative_total)}</strong></td>
            <td>${fmtNum(r.entries_in_month)}</td>
          </tr>`
            )
            .join('');

    $('monthly-timeline-tbody').innerHTML =
      data.monthlyTimeline.length === 0
        ? `<tr><td colspan="5" class="muted">${t('noMonthlyEntries')}</td></tr>`
        : data.monthlyTimeline
            .map(
              (m) => `
          <tr>
            <td><strong>${escapeHtml(fmtDate(m.month_key))}</strong></td>
            <td style="color:var(--primary);font-weight:700">+${fmtMoney(m.total_added)}</td>
            <td>${fmtNum(m.active_brands)}</td>
            <td>${fmtNum(m.total_entries)}</td>
            <td><button type="button" class="btn btn-outline btn-sm" data-view-month="${m.month_key}">${t(
                'viewMonthBtn'
              )}</button></td>
          </tr>`
            )
            .join('');
  }

  $('monthly-select').addEventListener('change', () => loadMonthlyReport($('monthly-select').value));
  $('monthly-timeline-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-view-month]');
    if (btn) loadMonthlyReport(btn.dataset.viewMonth);
  });
  $('export-csv-btn').addEventListener('click', () => {
    const m = $('monthly-select').value || todayISO().slice(0, 7);
    if (state.staticMode && window.OMDairyLocalApi) {
      const exported = window.OMDairyLocalApi.exportMonthlyCsv(m);
      downloadCsvFile(exported.filename, exported.csv);
      return;
    }
    window.location.href = `/api/reports/monthly/csv?month=${encodeURIComponent(m)}`;
  });
  $('print-report-btn').addEventListener('click', () => window.print());

  // ---- TRANSACTION HISTORY ----
  async function loadTransactions() {
    const params = new URLSearchParams();
    if ($('history-brand-filter').value) params.set('brandId', $('history-brand-filter').value);
    if ($('history-month-filter').value) params.set('month', $('history-month-filter').value);
    if ($('history-search-filter').value.trim())
      params.set('search', $('history-search-filter').value.trim());

    const data = await api(`/api/transactions?${params.toString()}`);
    state.transactions = data.transactions || [];
    renderTransactions();
  }

  function renderTransactions() {
    const tbody = $('history-tbody');
    if (state.transactions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">${t('noMatchingEntries')}</td></tr>`;
      return;
    }

    tbody.innerHTML = state.transactions
      .map(
        (tx) => `
        <tr>
          <td>${escapeHtml(fmtDate(tx.tx_date))}</td>
          <td><strong>${escapeHtml(tx.brand_name)}</strong></td>
          <td style="color:var(--primary);font-weight:700">+${fmtMoney(tx.quantity)}</td>
          <td>${escapeHtml(tx.notes || '—')}</td>
          <td>
            <div class="toolbar-inline">
              <button type="button" class="btn btn-outline btn-sm" data-edit-tx="${tx.id}">${t(
          'editBtn'
        )}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-tx="${tx.id}">${t(
          'delShort'
        )}</button>
            </div>
          </td>
        </tr>`
      )
      .join('');
  }

  ['history-brand-filter', 'history-month-filter'].forEach((id) => {
    $(id).addEventListener('change', loadTransactions);
  });
  $('history-search-filter').addEventListener('input', loadTransactions);

  $('history-tbody').addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit-tx]');
    if (editBtn) {
      const tx = state.transactions.find((x) => x.id === Number(editBtn.dataset.editTx));
      if (tx) openEditTxModal(tx);
      return;
    }
    const delBtn = e.target.closest('[data-del-tx]');
    if (delBtn) {
      const txId = Number(delBtn.dataset.delTx);
      if (confirm(t('confirmDeleteEntry'))) {
        await api(`/api/transactions/${txId}`, { method: 'DELETE' });
        showToast(t('entryDeletedToast'));
        await refreshAllData();
      }
    }
  });

  // ---- EDIT MODAL (BRAND / TX) ----
  let currentEditHandler = null;

  function openEditBrandModal(brand) {
    $('edit-modal-title').textContent = t('editBrandModalTitle', { name: brand.name });
    $('edit-error').classList.add('hidden');
    $('edit-fields').innerHTML = `
      <div class="field">
        <label for="eb-name">${t('brandNameLabel')}</label>
        <input id="eb-name" type="text" required value="${escapeHtml(brand.name)}" />
      </div>
      <div class="field">
        <label for="eb-notes">${t('notesLabel')}</label>
        <input id="eb-notes" type="text" value="${escapeHtml(brand.notes || '')}" />
      </div>
    `;
    currentEditHandler = async () => {
      await api(`/api/brands/${brand.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: $('eb-name').value.trim(),
          notes: $('eb-notes').value.trim(),
        }),
      });
      showToast(t('brandUpdatedToast'));
    };
    $('edit-modal').classList.remove('hidden');
  }

  function openEditTxModal(tx) {
    $('edit-modal-title').textContent = t('editEntryModalTitle', { name: tx.brand_name });
    $('edit-error').classList.add('hidden');
    $('edit-fields').innerHTML = `
      <div class="form-row-2">
        <div class="field">
          <label for="et-amount">${t('netAmountLabel')}</label>
          <input id="et-amount" type="number" step="any" min="0.01" required value="${tx.quantity}" />
        </div>
        <div class="field">
          <label for="et-date">${t('dateLabel')}</label>
          <input id="et-date" type="date" required value="${tx.tx_date}" />
        </div>
      </div>
      <div class="field">
        <label for="et-notes">${t('notesLabel')}</label>
        <input id="et-notes" type="text" value="${escapeHtml(tx.notes || '')}" />
      </div>
    `;
    currentEditHandler = async () => {
      await api(`/api/transactions/${tx.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          netAmount: Number($('et-amount').value),
          txDate: $('et-date').value,
          notes: $('et-notes').value.trim(),
        }),
      });
      showToast(t('entryUpdatedToast'));
    };
    $('edit-modal').classList.remove('hidden');
  }

  $('edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('edit-error').classList.add('hidden');
    try {
      if (currentEditHandler) await currentEditHandler();
      closeModal('edit-modal');
      await refreshAllData();
    } catch (err) {
      $('edit-error').textContent = err.message;
      $('edit-error').classList.remove('hidden');
    }
  });

  // ---- SETTINGS ----
  async function loadSettings() {
    const data = await api('/api/settings');
    $('setting-dairy-name').value = data.dairyName || 'OM Dairy';
    renderStorageStatus();
  }

  $('export-backup-btn').addEventListener('click', async () => {
    const msgEl = $('backup-msg');
    msgEl.classList.add('hidden');
    try {
      const data = await api('/api/backup/export');
      const jsonText = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `om-dairy-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(t('backupDownloadedToast'));
    } catch (err) {
      msgEl.classList.remove('alert-success');
      msgEl.classList.add('alert-error');
      msgEl.textContent = err.message;
      msgEl.classList.remove('hidden');
    }
  });

  $('import-backup-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const msgEl = $('backup-msg');
    msgEl.classList.add('hidden');
    msgEl.classList.remove('alert-error', 'alert-success');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await api('/api/backup/import', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      await refreshAllData();
      const msg = t('backupImportedToast', {
        brands: fmtNum(res.brandsAdded || 0),
        entries: fmtNum(res.entriesAdded || 0),
      });
      msgEl.classList.add('alert-success');
      msgEl.textContent = msg;
      msgEl.classList.remove('hidden');
      showToast(msg);
    } catch (err) {
      msgEl.classList.add('alert-error');
      msgEl.textContent = err.message;
      msgEl.classList.remove('hidden');
    }
  });

  $('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('settings-msg').classList.add('hidden');
    await api('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({
        dairyName: $('setting-dairy-name').value.trim(),
      }),
    });
    state.dairyName = $('setting-dairy-name').value.trim();
    $('header-dairy-name').textContent = state.dairyName;
    $('settings-msg').textContent = t('settingsSavedToast');
    $('settings-msg').classList.remove('hidden');
  });

  $('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = $('password-msg');
    msgEl.classList.add('hidden');
    msgEl.classList.remove('alert-error', 'alert-success');
    try {
      await api('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: $('cur-pass').value,
          newPassword: $('new-pass').value,
        }),
      });
      $('password-form').reset();
      msgEl.classList.add('alert-success');
      msgEl.textContent = t('passwordUpdatedToast');
      msgEl.classList.remove('hidden');
    } catch (err) {
      msgEl.classList.add('alert-error');
      msgEl.textContent = err.message;
      msgEl.classList.remove('hidden');
    }
  });

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => closeModal(el.dataset.closeModal));
  });

  // ---- PWA INSTALL & SERVICE WORKER ----
  let deferredInstallPrompt = null;

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.querySelectorAll('[data-install-app]').forEach((btn) => btn.classList.remove('hidden'));
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    document.querySelectorAll('[data-install-app]').forEach((btn) => btn.classList.add('hidden'));
    showToast(t('appInstalledToast'));
  });

  document.addEventListener('click', async (e) => {
    const installBtn = e.target.closest('[data-install-app]');
    if (!installBtn || !deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => null);
    if (choice && choice.outcome === 'accepted') {
      deferredInstallPrompt = null;
      document.querySelectorAll('[data-install-app]').forEach((btn) => btn.classList.add('hidden'));
    }
  });

  applyTranslations();
  checkAuth().catch((err) => {
    console.error(err);
    showToast('Failed to initialize app');
  });
})();
