const Admin = {
  data: {},
  activeSection: 'overview',
  config: {
    overview: {
      label: 'Overview', icon: '📊',
      render: (panel) => {
        panel.innerHTML = `
          <h2 style="margin-bottom:24px">Platform Health</h2>
          <div class="premium-card" style="padding:32px; margin-bottom:32px; background:var(--grad-primary); color:#fff">
            <h3 style="font-size:1.5rem; margin-bottom:12px">Welcome to the Command Center</h3>
            <p style="opacity:0.9; line-height:1.6; max-width:600px">Manage your entire educational ecosystem from one central hub. Update curriculum, monitor student engagement, and keep your content fresh with ease.</p>
          </div>
        `;
      }
    },
    subjects: {
      label: 'Subjects', icon: '📚',
      fields: [
        { name: 'id', label: 'ID', type: 'text', required: true },
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'icon', label: 'Icon', type: 'text' },
        { name: 'color', label: 'Color', type: 'color' },
        { name: 'bg', label: 'Background', type: 'color' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ],
      columns: ['name', 'id', 'icon']
    },
    teachers: {
      label: 'Teachers', icon: '👨‍🏫',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'channel', label: 'Channel', type: 'text' },
        { name: 'avatar', label: 'Avatar', type: 'text' },
        { name: 'color', label: 'Color', type: 'color' },
      ],
      columns: ['name', 'channel']
    },
    pdfs: {
      label: 'PDF Library', icon: '📁',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'url', label: 'URL', type: 'text', required: true },
        { name: 'subject', label: 'Subject ID', type: 'text' },
        { name: 'chapter', label: 'Chapter ID', type: 'text' },
      ],
      columns: ['name', 'subject', 'chapter']
    },
    quiz: {
      label: 'Quizzes', icon: '🧩',
      fields: [
        { name: 'q', label: 'Question', type: 'textarea', required: true },
        { name: 'options', label: 'Options (comma-separated)', type: 'text', required: true },
        { name: 'ans', label: 'Correct Answer (index)', type: 'number', required: true },
        { name: 'subject', label: 'Subject ID', type: 'text' },
        { name: 'chapter', label: 'Chapter ID', type: 'text' },
      ],
      columns: ['q', 'subject', 'chapter']
    },
  },

  init() {
    if (!this.checkLogin()) return;
    this.loadData().then(() => {
      this.renderNav();
      this.renderPanels();
      this.switchSection(this.activeSection);
    });
  },

  renderNav() {
    const navEl = document.getElementById('adminNavLinks');
    let html = '';
    for (const sectionId in this.config) {
      const section = this.config[sectionId];
      html += `<div class="al-link" id="al-${sectionId}" onclick="Admin.switchSection('${sectionId}')">${section.icon} ${section.label}</div>`;
    }
    navEl.innerHTML = html;
  },

  renderPanels() {
    const panelsEl = document.getElementById('adminPanels');
    let html = '';
    for (const sectionId in this.config) {
      html += `<div class="a-panel" id="ap-${sectionId}"></div>`;
    }
    panelsEl.innerHTML = html;
  },

  switchSection(sectionId) {
    this.activeSection = sectionId;
    document.querySelectorAll('.al-link').forEach(el => el.classList.remove('on'));
    document.getElementById(`al-${sectionId}`).classList.add('on');

    document.querySelectorAll('.a-panel').forEach(el => el.classList.remove('on'));
    const panel = document.getElementById(`ap-${sectionId}`);
    panel.classList.add('on');

    const section = this.config[sectionId];
    if (section.render) {
      section.render(panel);
    } else {
      this.renderGenericPanel(panel, sectionId, section);
    }
  },

  renderGenericPanel(panel, sectionId, section) {
    panel.innerHTML = `
      <h2 style="margin-bottom:24px">Manage ${section.label}</h2>
      <div class="premium-card" style="padding:32px; margin-bottom:32px">
        <h3 style="margin-bottom:20px">Add New ${section.label}</h3>
        <div class="fc-group">
          ${section.fields.map(f => `
            <div class="fg">
              <label>${f.label}</label>
              <${f.type === 'textarea' ? 'textarea' : 'input'} type="${f.type || 'text'}" class="fc" id="new-${sectionId}-${f.name}" placeholder="${f.label}">
            </div>
          `).join('')}
        </div>
        <button class="btn btn-primary" style="margin-top:20px" onclick="Admin.addItem('${sectionId}')">Add ${section.label}</button>
      </div>
      <div class="premium-card" style="overflow:hidden">
        <table class="data-tbl">
          <thead><tr>
            ${section.columns.map(c => `<th>${c}</th>`).join('')}
            <th>Actions</th>
          </tr></thead>
          <tbody>
            ${(this.data[sectionId] || []).map((item, index) => `
              <tr>
                ${section.columns.map(c => `<td>${VidyaSec.sanitize(item[c] || '')}</td>`).join('')}
                <td><button class="btn btn-secondary btn-sm" onclick="Admin.deleteItem('${sectionId}', ${index})">Delete</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  addItem(sectionId) {
    const section = this.config[sectionId];
    const newItem = {};
    let isValid = true;
    section.fields.forEach(f => {
      const input = document.getElementById(`new-${sectionId}-${f.name}`);
      if (input) {
        newItem[f.name] = input.value;
        if (f.required && !input.value) {
          isValid = false;
          alert(`${f.label} is required.`);
        }
      }
    });

    if (isValid) {
      if (!this.data[sectionId]) {
        this.data[sectionId] = [];
      }
      this.data[sectionId].push(newItem);
      this.saveData();
      this.switchSection(sectionId);
    }
  },

  deleteItem(sectionId, index) {
    if (confirm('Are you sure you want to delete this item?')) {
      this.data[sectionId].splice(index, 1);
      this.saveData();
      this.switchSection(sectionId);
    }
  },

  checkLogin() {
    const key = localStorage.getItem('vm_admin_key');
    if (key === 'VMPROD2024') {
      document.getElementById('loginWall').style.display = 'none';
      document.getElementById('adminBody').style.display = 'block';
      return true;
    }
    return false;
  },

  tryLogin() {
    const pass = document.getElementById('adminPass').value;
    if (pass === 'VMPROD2024') {
      localStorage.setItem('vm_admin_key', pass);
      this.init();
    } else {
      document.getElementById('loginErr').textContent = 'Invalid Access Key';
    }
  },

  logout() {
    localStorage.removeItem('vm_admin_key');
    window.location.reload();
  },

  async loadData() {
    try {
      const response = await fetch('js/data.json');
      const builtInData = await response.json();
      const adminData = JSON.parse(localStorage.getItem('vm_admin_data') || '{}');
      this.data = { ...builtInData, ...adminData };
    } catch (e) {
      console.error("Failed to load data", e);
      this.data = JSON.parse(localStorage.getItem('vm_admin_data') || '{}');
    }
  },

  saveData() {
    localStorage.setItem('vm_admin_data', JSON.stringify(this.data));
    alert('Data saved successfully!');
  },

  exportData() {
    const dataStr = JSON.stringify(this.data, null, 2);
    const blob = new Blob([dataStr], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vidyamandir_backup.json';
    a.click();
    URL.revokeObjectURL(url);
  },
};