import {
  ADMIN_EMAIL,
  appInfo,
  defaultIndividualPrices,
  defaultPackages,
  defaultServices
} from './config.js';
import {
  addPackage,
  addPrice,
  addService,
  deletePackage,
  deletePrice,
  deleteService,
  getFriendlyError,
  loginAdmin,
  logoutAdmin,
  registerAdminAccount,
  seedDefaultData,
  subscribeToCollection,
  updatePackage,
  updatePrice,
  updateService,
  watchAuth
} from './firebase-service.js';

const SETUP_DONE_KEY = 'ufuq_web_admin_setup_done';
const SEED_DONE_KEY = 'ufuq_web_admin_seed_done';

const state = {
  currentUser: null,
  services: [],
  prices: [],
  packages: [],
  cloudLoaded: {
    services: false,
    prices: false,
    packages: false
  },
  ui: {
    modalOpen: false,
    screen: 'dashboard',
    authMode: 'login',
    setupDone: true,
    seedDone: localStorage.getItem(SEED_DONE_KEY) === '1',
    loading: false,
    editingServiceId: '',
    editingPriceId: '',
    editingPackageId: '',
    serviceForm: getEmptyServiceForm(),
    priceForm: getEmptyPriceForm(),
    packageForm: getEmptyPackageForm()
  }
};

function getEmptyServiceForm() {
  return { title: '', icon: '✦', description: '', active: true };
}

function getEmptyPriceForm() {
  return { title: '', price: '', tag: '', description: '', active: true };
}

function getEmptyPackageForm() {
  return { title: '', price: '', tag: '', featuresText: '', featured: false, gold: false, active: true };
}

function publicServices() {
  if (state.cloudLoaded.services && state.services.length) {
    return state.services.filter((item) => item.active !== false);
  }

  return defaultServices.filter((item) => item.active !== false);
}

function publicPrices() {
  if (state.cloudLoaded.prices && state.prices.length) {
    return state.prices.filter((item) => item.active !== false);
  }

  return defaultIndividualPrices.filter((item) => item.active !== false);
}

function publicPackages() {
  if (state.cloudLoaded.packages && state.packages.length) {
    return state.packages.filter((item) => item.active !== false);
  }

  return defaultPackages.filter((item) => item.active !== false);
}

function hasSeededCloudData() {
  return state.services.length > 0 && state.prices.length > 0 && state.packages.length > 0;
}

function setLoading(value) {
  state.ui.loading = value;
  renderAdminModal();
}

function showToast(message, type = 'success') {
  let toast = document.querySelector('.site-toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'site-toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className = `site-toast show ${type}`;

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.className = 'site-toast';
  }, 2500);
}

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderHomeServices() {
  const grid = document.getElementById('home-services-grid');
  if (!grid) return;

  grid.innerHTML = publicServices()
    .slice(0, 6)
    .map(
      (item) => `
        <div class="service-card home-service-card">
          <div class="service-icon">${escapeHtml(item.icon || '✦')}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
      `
    )
    .join('');
}

function renderServicesPage() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;

  const items = publicServices();

  if (!items.length) {
    grid.innerHTML = '<div class="empty-state">لا توجد خدمات مضافة حاليًا.</div>';
    return;
  }

  grid.innerHTML = items
    .map(
      (item) => `
        <div class="service-card">
          <div class="service-icon">${escapeHtml(item.icon || '✦')}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
      `
    )
    .join('');
}

function renderPricesPage() {
  const pricesGrid = document.getElementById('individual-prices-grid');
  const packagesGrid = document.getElementById('packages-grid');

  if (pricesGrid) {
    const items = publicPrices();
    pricesGrid.innerHTML = items.length
      ? items
          .map(
            (item) => `
              <div class="price-card">
                <h3>${escapeHtml(item.title)}</h3>
                <div class="price">${escapeHtml(item.price)} <span>شيكل</span></div>
                <p>${escapeHtml(item.description)}</p>
                ${item.tag ? `<div class="tag">${escapeHtml(item.tag)}</div>` : ''}
              </div>
            `
          )
          .join('')
      : '<div class="empty-state">لا توجد أسعار فردية حاليًا.</div>';
  }

  if (packagesGrid) {
    const items = publicPackages();
    packagesGrid.innerHTML = items.length
      ? items
          .map((item) => {
            const classes = ['package-card'];
            if (item.featured) classes.push('featured');
            if (item.gold) classes.push('gold');

            const badge = item.gold
              ? '<div class="featured-badge gold-badge">ذهبية</div>'
              : item.featured
              ? '<div class="featured-badge">مميزة</div>'
              : '';

            return `
              <div class="${classes.join(' ')}">
                ${badge}
                <div class="package-top">
                  <h3>${escapeHtml(item.title)}</h3>
                  <div class="package-price">${escapeHtml(item.price)} <span>شيكل</span></div>
                </div>
                <ul>
                  ${(item.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join('')}
                </ul>
                ${item.tag ? `<div class="package-tag">${escapeHtml(item.tag)}</div>` : ''}
              </div>
            `;
          })
          .join('')
      : '<div class="empty-state">لا توجد باقات حاليًا.</div>';
  }
}

function renderAllPublicSections() {
  renderHomeServices();
  renderServicesPage();
  renderPricesPage();
}

function updateContactLinks() {
  document.querySelectorAll('[data-phone-link]').forEach((link) => {
    link.setAttribute('href', `tel:${appInfo.phone}`);
    link.textContent = appInfo.phone;
  });

  document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
    link.setAttribute('href', `https://wa.me/${appInfo.whatsapp}`);
    link.textContent = `+${appInfo.whatsapp}`;
  });

  document.querySelectorAll('[data-address]').forEach((item) => {
    item.textContent = appInfo.address;
  });

  document.querySelectorAll('[data-facebook-link]').forEach((link) => {
    link.setAttribute('href', appInfo.facebook);
  });

  document.querySelectorAll('[data-instagram-link]').forEach((link) => {
    link.setAttribute('href', appInfo.instagram);
  });
}

function injectAdminRoot() {
  const root = document.createElement('div');
  root.id = 'admin-root';
  document.body.appendChild(root);
}

function openAdminModal() {
  state.ui.modalOpen = true;
  renderAdminModal();
}

function closeAdminModal() {
  state.ui.modalOpen = false;
  state.ui.screen = 'dashboard';
  state.ui.authMode = state.ui.setupDone ? 'login' : state.ui.authMode;
  resetForms();
  renderAdminModal();
}

function resetForms() {
  state.ui.editingServiceId = '';
  state.ui.editingPriceId = '';
  state.ui.editingPackageId = '';
  state.ui.serviceForm = getEmptyServiceForm();
  state.ui.priceForm = getEmptyPriceForm();
  state.ui.packageForm = getEmptyPackageForm();
}

function bindSecretTrigger() {
  const triggers = document.querySelectorAll('.brand');
  let tapCount = 0;
  let timer = null;

  triggers.forEach((trigger) => {
    trigger.classList.add('secret-trigger');
    trigger.addEventListener('click', () => {
      tapCount += 1;
      clearTimeout(timer);
      timer = setTimeout(() => {
        tapCount = 0;
      }, 1300);

      if (tapCount >= 5) {
        tapCount = 0;
        openAdminModal();
      }
    });
  });
}

function getServiceById(id) {
  return state.services.find((item) => item.id === id);
}

function getPriceById(id) {
  return state.prices.find((item) => item.id === id);
}

function getPackageById(id) {
  return state.packages.find((item) => item.id === id);
}

function adminHeaderHtml() {
  const statusText = state.currentUser ? 'مدير مسجل الدخول' : 'لوحة إدارة مخفية';

  return `
    <div class="admin-modal-card">
      <div class="admin-top-bar">
        <div>
          <div class="admin-kicker">${escapeHtml(appInfo.brand)}</div>
          <h2>لوحة الإدارة</h2>
          <p>${statusText}</p>
        </div>
        <button class="icon-btn" data-action="close-admin">✕</button>
      </div>
  `;
}

function authSectionHtml() {
  return `
    <div class="admin-auth-tabs">
      <button class="admin-tab active" data-action="switch-auth" data-mode="login">دخول المدير</button>
    </div>

    <div class="admin-panel-box">
      <h3>تسجيل دخول المدير</h3>
      <p class="admin-help">هذا الدخول خاص بصاحب الشركة فقط، وجلسة الدخول تبقى محفوظة على هذا المتصفح.</p>
      <label class="field-label">الإيميل</label>
      <input class="field-input" id="login-email" value="${escapeHtml(ADMIN_EMAIL)}" />
      <label class="field-label">كلمة المرور</label>
      <input class="field-input" id="login-password" type="password" placeholder="اكتب كلمة المرور" />
      <button class="primary-btn" data-action="submit-login">تسجيل الدخول</button>
    </div>
  `;
}

function dashboardHtml() {
  const showSeedButton = !state.ui.seedDone && !hasSeededCloudData();

  return `
    <div class="admin-actions-grid">
      <button class="dash-card" data-action="go-screen" data-screen="service-form">
        <span>✦</span>
        <strong>إضافة خدمة</strong>
        <small>تظهر في تبويب الخدمات</small>
      </button>
      <button class="dash-card" data-action="go-screen" data-screen="price-form">
        <span>₪</span>
        <strong>إضافة سعر فردي</strong>
        <small>يظهر في تبويب الأسعار</small>
      </button>
      <button class="dash-card" data-action="go-screen" data-screen="package-form">
        <span>◈</span>
        <strong>إضافة باقة</strong>
        <small>تظهر في قسم الباقات</small>
      </button>
      <button class="dash-card outline" data-action="logout-admin">
        <span>⎋</span>
        <strong>تسجيل الخروج</strong>
        <small>الخروج من لوحة المدير</small>
      </button>
    </div>

    ${showSeedButton ? `
      <div class="admin-panel-box">
        <h3>رفع البيانات الحالية</h3>
        <p class="admin-help">هذا الزر يرفع الخدمات والأسعار والباقات الافتراضية إلى Firestore مرة واحدة فقط.</p>
        <button class="secondary-btn" data-action="seed-data">رفع البيانات الحالية إلى Firestore</button>
      </div>
    ` : ''}

    <div class="admin-three-grid">
      <div class="admin-panel-box">
        <div class="panel-head">
          <h3>الخدمات</h3>
          <span>${state.services.length}</span>
        </div>
        ${listItemsHtml('service', state.services)}
      </div>

      <div class="admin-panel-box">
        <div class="panel-head">
          <h3>الأسعار الفردية</h3>
          <span>${state.prices.length}</span>
        </div>
        ${listItemsHtml('price', state.prices)}
      </div>

      <div class="admin-panel-box">
        <div class="panel-head">
          <h3>الباقات</h3>
          <span>${state.packages.length}</span>
        </div>
        ${listItemsHtml('package', state.packages)}
      </div>
    </div>
  `;
}

function listItemsHtml(kind, items) {
  if (!items.length) {
    return '<div class="empty-admin-list">لا توجد بيانات مرفوعة بعد.</div>';
  }

  return `
    <div class="admin-list">
      ${items
        .map((item) => {
          const subText = kind === 'service' ? item.description : kind === 'price' ? `${item.price || '-'} شيكل` : `${item.price || '-'} شيكل`;
          return `
            <div class="admin-list-item">
              <div>
                <strong>${escapeHtml(item.title)}</strong>
                <p>${escapeHtml(subText)}</p>
              </div>
              <div class="admin-list-actions">
                <button class="mini-btn" data-action="edit-${kind}" data-id="${escapeHtml(item.id)}">تعديل</button>
                <button class="mini-btn danger" data-action="delete-${kind}" data-id="${escapeHtml(item.id)}">حذف</button>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function serviceFormHtml() {
  const isEdit = !!state.ui.editingServiceId;
  const item = state.ui.serviceForm;

  return `
    <div class="admin-panel-box wide-box">
      <div class="panel-head">
        <h3>${isEdit ? 'تعديل خدمة' : 'إضافة خدمة'}</h3>
        <button class="mini-btn" data-action="go-screen" data-screen="dashboard">رجوع</button>
      </div>
      <label class="field-label">اسم الخدمة</label>
      <input class="field-input" id="service-title" value="${escapeHtml(item.title)}" />
      <label class="field-label">الأيقونة</label>
      <input class="field-input" id="service-icon" value="${escapeHtml(item.icon)}" />
      <label class="field-label">الوصف</label>
      <textarea class="field-input field-textarea" id="service-description">${escapeHtml(item.description)}</textarea>
      <label class="check-row"><input type="checkbox" id="service-active" ${item.active ? 'checked' : ''}> إظهار الخدمة في الموقع</label>
      <button class="primary-btn" data-action="save-service">${isEdit ? 'حفظ التعديل' : 'إضافة الخدمة'}</button>
    </div>
  `;
}

function priceFormHtml() {
  const isEdit = !!state.ui.editingPriceId;
  const item = state.ui.priceForm;

  return `
    <div class="admin-panel-box wide-box">
      <div class="panel-head">
        <h3>${isEdit ? 'تعديل سعر فردي' : 'إضافة سعر فردي'}</h3>
        <button class="mini-btn" data-action="go-screen" data-screen="dashboard">رجوع</button>
      </div>
      <label class="field-label">اسم الخدمة</label>
      <input class="field-input" id="price-title" value="${escapeHtml(item.title)}" />
      <label class="field-label">السعر</label>
      <input class="field-input" id="price-value" value="${escapeHtml(item.price)}" />
      <label class="field-label">وسم صغير</label>
      <input class="field-input" id="price-tag" value="${escapeHtml(item.tag)}" />
      <label class="field-label">الوصف</label>
      <textarea class="field-input field-textarea" id="price-description">${escapeHtml(item.description)}</textarea>
      <label class="check-row"><input type="checkbox" id="price-active" ${item.active ? 'checked' : ''}> إظهار السعر في الموقع</label>
      <button class="primary-btn" data-action="save-price">${isEdit ? 'حفظ التعديل' : 'إضافة السعر'}</button>
    </div>
  `;
}

function packageFormHtml() {
  const isEdit = !!state.ui.editingPackageId;
  const item = state.ui.packageForm;

  return `
    <div class="admin-panel-box wide-box">
      <div class="panel-head">
        <h3>${isEdit ? 'تعديل باقة' : 'إضافة باقة'}</h3>
        <button class="mini-btn" data-action="go-screen" data-screen="dashboard">رجوع</button>
      </div>
      <label class="field-label">اسم الباقة</label>
      <input class="field-input" id="package-title" value="${escapeHtml(item.title)}" />
      <label class="field-label">السعر</label>
      <input class="field-input" id="package-price" value="${escapeHtml(item.price)}" />
      <label class="field-label">وسم صغير</label>
      <input class="field-input" id="package-tag" value="${escapeHtml(item.tag)}" />
      <label class="field-label">المميزات (كل سطر ميزة)</label>
      <textarea class="field-input field-textarea" id="package-features">${escapeHtml(item.featuresText)}</textarea>
      <label class="check-row"><input type="checkbox" id="package-featured" ${item.featured ? 'checked' : ''}> باقة مميزة</label>
      <label class="check-row"><input type="checkbox" id="package-gold" ${item.gold ? 'checked' : ''}> باقة ذهبية</label>
      <label class="check-row"><input type="checkbox" id="package-active" ${item.active ? 'checked' : ''}> إظهار الباقة في الموقع</label>
      <button class="primary-btn" data-action="save-package">${isEdit ? 'حفظ التعديل' : 'إضافة الباقة'}</button>
    </div>
  `;
}

function adminBodyHtml() {
  if (!state.currentUser) {
    return authSectionHtml();
  }

  if (state.ui.screen === 'service-form') return serviceFormHtml();
  if (state.ui.screen === 'price-form') return priceFormHtml();
  if (state.ui.screen === 'package-form') return packageFormHtml();
  return dashboardHtml();
}

function renderAdminModal() {
  const root = document.getElementById('admin-root');
  if (!root) return;

  root.innerHTML = `
    <div class="admin-overlay ${state.ui.modalOpen ? 'show' : ''}">
      ${adminHeaderHtml()}
      <div class="admin-body">
        ${state.ui.loading ? '<div class="loading-bar">جارٍ التنفيذ...</div>' : ''}
        ${adminBodyHtml()}
      </div>
    </div>
  `;

  bindAdminEvents();
}

function bindAdminEvents() {
  const root = document.getElementById('admin-root');
  if (!root) return;

  root.querySelector('[data-action="close-admin"]')?.addEventListener('click', closeAdminModal);
  root.querySelector('.admin-overlay')?.addEventListener('click', (event) => {
    if (event.target.classList.contains('admin-overlay')) closeAdminModal();
  });

  root.querySelectorAll('[data-action="switch-auth"]').forEach((button) => {
    button.addEventListener('click', () => {
      state.ui.authMode = button.dataset.mode;
      renderAdminModal();
    });
  });

  root.querySelector('[data-action="submit-login"]')?.addEventListener('click', async () => {
    const email = document.getElementById('login-email')?.value?.trim() || '';
    const password = document.getElementById('login-password')?.value || '';

    if (!email || !password) {
      showToast('اكتب الإيميل وكلمة المرور.', 'error');
      return;
    }

    setLoading(true);
    try {
      await loginAdmin(email, password);
      localStorage.setItem(SETUP_DONE_KEY, '1');
      state.ui.setupDone = true;
      state.ui.authMode = 'login';
      showToast('تم تسجيل الدخول بنجاح.');
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelector('[data-action="logout-admin"]')?.addEventListener('click', async () => {
    setLoading(true);
    try {
      await logoutAdmin();
      showToast('تم تسجيل الخروج.');
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelector('[data-action="seed-data"]')?.addEventListener('click', async () => {
    setLoading(true);
    try {
      await seedDefaultData();
      localStorage.setItem(SEED_DONE_KEY, '1');
      state.ui.seedDone = true;
      showToast('تم رفع البيانات الحالية إلى Firestore.');
      renderAdminModal();
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelectorAll('[data-action="go-screen"]').forEach((button) => {
    button.addEventListener('click', () => {
      state.ui.screen = button.dataset.screen;
      if (state.ui.screen === 'service-form' && !state.ui.editingServiceId) state.ui.serviceForm = getEmptyServiceForm();
      if (state.ui.screen === 'price-form' && !state.ui.editingPriceId) state.ui.priceForm = getEmptyPriceForm();
      if (state.ui.screen === 'package-form' && !state.ui.editingPackageId) state.ui.packageForm = getEmptyPackageForm();
      renderAdminModal();
    });
  });

  root.querySelector('[data-action="save-service"]')?.addEventListener('click', async () => {
    const payload = {
      title: document.getElementById('service-title')?.value?.trim() || '',
      icon: document.getElementById('service-icon')?.value?.trim() || '✦',
      description: document.getElementById('service-description')?.value?.trim() || '',
      active: !!document.getElementById('service-active')?.checked
    };

    if (!payload.title || !payload.description) {
      showToast('اكتب اسم الخدمة والوصف.', 'error');
      return;
    }

    setLoading(true);
    try {
      if (state.ui.editingServiceId) {
        await updateService(state.ui.editingServiceId, payload);
        showToast('تم تعديل الخدمة.');
      } else {
        await addService(payload);
        showToast('تمت إضافة الخدمة.');
      }
      resetForms();
      state.ui.screen = 'dashboard';
      renderAdminModal();
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelector('[data-action="save-price"]')?.addEventListener('click', async () => {
    const payload = {
      title: document.getElementById('price-title')?.value?.trim() || '',
      price: document.getElementById('price-value')?.value?.trim() || '',
      tag: document.getElementById('price-tag')?.value?.trim() || '',
      description: document.getElementById('price-description')?.value?.trim() || '',
      active: !!document.getElementById('price-active')?.checked
    };

    if (!payload.title || !payload.price) {
      showToast('اكتب اسم الخدمة والسعر.', 'error');
      return;
    }

    setLoading(true);
    try {
      if (state.ui.editingPriceId) {
        await updatePrice(state.ui.editingPriceId, payload);
        showToast('تم تعديل السعر الفردي.');
      } else {
        await addPrice(payload);
        showToast('تمت إضافة السعر الفردي.');
      }
      resetForms();
      state.ui.screen = 'dashboard';
      renderAdminModal();
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelector('[data-action="save-package"]')?.addEventListener('click', async () => {
    const payload = {
      title: document.getElementById('package-title')?.value?.trim() || '',
      price: document.getElementById('package-price')?.value?.trim() || '',
      tag: document.getElementById('package-tag')?.value?.trim() || '',
      features: document
        .getElementById('package-features')
        ?.value.split('\n')
        .map((item) => item.trim())
        .filter(Boolean) || [],
      featured: !!document.getElementById('package-featured')?.checked,
      gold: !!document.getElementById('package-gold')?.checked,
      active: !!document.getElementById('package-active')?.checked
    };

    if (!payload.title || !payload.price) {
      showToast('اكتب اسم الباقة والسعر.', 'error');
      return;
    }

    setLoading(true);
    try {
      if (state.ui.editingPackageId) {
        await updatePackage(state.ui.editingPackageId, payload);
        showToast('تم تعديل الباقة.');
      } else {
        await addPackage(payload);
        showToast('تمت إضافة الباقة.');
      }
      resetForms();
      state.ui.screen = 'dashboard';
      renderAdminModal();
    } catch (error) {
      showToast(getFriendlyError(error), 'error');
    } finally {
      setLoading(false);
    }
  });

  root.querySelectorAll('[data-action="edit-service"]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = getServiceById(button.dataset.id);
      if (!item) return;
      state.ui.editingServiceId = item.id;
      state.ui.serviceForm = {
        title: item.title || '',
        icon: item.icon || '✦',
        description: item.description || '',
        active: item.active !== false
      };
      state.ui.screen = 'service-form';
      renderAdminModal();
    });
  });

  root.querySelectorAll('[data-action="edit-price"]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = getPriceById(button.dataset.id);
      if (!item) return;
      state.ui.editingPriceId = item.id;
      state.ui.priceForm = {
        title: item.title || '',
        price: item.price || '',
        tag: item.tag || '',
        description: item.description || '',
        active: item.active !== false
      };
      state.ui.screen = 'price-form';
      renderAdminModal();
    });
  });

  root.querySelectorAll('[data-action="edit-package"]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = getPackageById(button.dataset.id);
      if (!item) return;
      state.ui.editingPackageId = item.id;
      state.ui.packageForm = {
        title: item.title || '',
        price: item.price || '',
        tag: item.tag || '',
        featuresText: (item.features || []).join('\n'),
        featured: !!item.featured,
        gold: !!item.gold,
        active: item.active !== false
      };
      state.ui.screen = 'package-form';
      renderAdminModal();
    });
  });

  root.querySelectorAll('[data-action="delete-service"]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!confirm('هل تريد حذف هذه الخدمة؟')) return;
      setLoading(true);
      try {
        await deleteService(button.dataset.id);
        showToast('تم حذف الخدمة.');
      } catch (error) {
        showToast(getFriendlyError(error), 'error');
      } finally {
        setLoading(false);
      }
    });
  });

  root.querySelectorAll('[data-action="delete-price"]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!confirm('هل تريد حذف هذا السعر؟')) return;
      setLoading(true);
      try {
        await deletePrice(button.dataset.id);
        showToast('تم حذف السعر الفردي.');
      } catch (error) {
        showToast(getFriendlyError(error), 'error');
      } finally {
        setLoading(false);
      }
    });
  });

  root.querySelectorAll('[data-action="delete-package"]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!confirm('هل تريد حذف هذه الباقة؟')) return;
      setLoading(true);
      try {
        await deletePackage(button.dataset.id);
        showToast('تم حذف الباقة.');
      } catch (error) {
        showToast(getFriendlyError(error), 'error');
      } finally {
        setLoading(false);
      }
    });
  });
}

function handleAuthChange(user) {
  state.currentUser = user;
  state.ui.screen = 'dashboard';
  resetForms();
  if (user) {
    localStorage.setItem(SETUP_DONE_KEY, '1');
    state.ui.setupDone = true;
    state.ui.authMode = 'login';
  }
  renderAdminModal();
}

function subscribeToData() {
  subscribeToCollection(
    'services',
    (items) => {
      state.services = items;
      state.cloudLoaded.services = true;
      if (hasSeededCloudData()) {
        localStorage.setItem(SEED_DONE_KEY, '1');
        state.ui.seedDone = true;
      }
      renderAllPublicSections();
      renderAdminModal();
    },
    (error) => {
      console.error(error);
    }
  );

  subscribeToCollection(
    'prices',
    (items) => {
      state.prices = items;
      state.cloudLoaded.prices = true;
      if (hasSeededCloudData()) {
        localStorage.setItem(SEED_DONE_KEY, '1');
        state.ui.seedDone = true;
      }
      renderAllPublicSections();
      renderAdminModal();
    },
    (error) => {
      console.error(error);
    }
  );

  subscribeToCollection(
    'packages',
    (items) => {
      state.packages = items;
      state.cloudLoaded.packages = true;
      if (hasSeededCloudData()) {
        localStorage.setItem(SEED_DONE_KEY, '1');
        state.ui.seedDone = true;
      }
      renderAllPublicSections();
      renderAdminModal();
    },
    (error) => {
      console.error(error);
    }
  );
}

function markActiveNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll('nav a[data-page-link]').forEach((link) => {
    link.classList.toggle('active', link.dataset.pageLink === page);
  });
}

function init() {
  updateContactLinks();
  injectAdminRoot();
  bindSecretTrigger();
  markActiveNav();
  renderAllPublicSections();
  renderAdminModal();
  subscribeToData();
  watchAuth(handleAuthChange);
}

window.addEventListener('DOMContentLoaded', init);
