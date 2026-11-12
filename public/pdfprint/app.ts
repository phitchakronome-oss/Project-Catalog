// ==========================================
// TypeScript Interfaces & Types
// ==========================================

export interface StudentEntry {
  student_id: string;
  name: string;
  year: string;
  phone: string;
  email: string;
  gpa: string;
}

export type StudentFieldKey = keyof StudentEntry;

export interface ProgressRequestFormState {
  id: string | null;
  doc_date: string;
  exam_date: string;
  exam_time: string;
  exam_room: string;
  exam_building: string;
  exam_floor: string;
  project_title_th: string;
  project_title_en: string;
  students: StudentEntry[];
  advisor_main: string;
  advisor_co: string;
  advisor_sign_name: string;
  head_of_dept: string;
  committee_chair: string;
  committee_member: string;
  committee_secretary: string;
}

export type TextFieldStateKey = Exclude<keyof ProgressRequestFormState, 'id' | 'students'>;

export interface ProgressRequestDBRow extends Omit<ProgressRequestFormState, 'id'> {
  id: string;
  created_at?: string;
  updated_at?: string;
}

interface SupabaseQueryResult<T> {
  data: T | null;
  error: Error | null;
}

interface SupabaseTableQuery {
  insert(rows: Partial<ProgressRequestDBRow>[]): {
    select(): {
      single(): Promise<SupabaseQueryResult<ProgressRequestDBRow>>;
    };
  };
  select(columns: string): {
    order(column: string, opts: { ascending: boolean }): {
      limit(count: number): Promise<SupabaseQueryResult<ProgressRequestDBRow[]>>;
    };
  };
  delete(): {
    eq(column: string, value: string): Promise<SupabaseQueryResult<unknown>>;
  };
}

interface SupabaseClientInstance {
  from(table: string): SupabaseTableQuery;
}

declare global {
  interface Window {
    supabase?: {
      createClient(url: string, key: string): SupabaseClientInstance;
    };
    __toastTimer?: number;
  }
}

// ==========================================
// ค่าเริ่มต้นว่างทั้งหมด (Empty Default State)
// ==========================================

function createEmptyStudent(): StudentEntry {
  return {
    student_id: '',
    name: '',
    year: '',
    phone: '',
    email: '',
    gpa: ''
  };
}

function createEmptyFormState(): ProgressRequestFormState {
  return {
    id: null,
    doc_date: '',
    exam_date: '',
    exam_time: '',
    exam_room: '',
    exam_building: '',
    exam_floor: '',
    project_title_th: '',
    project_title_en: '',
    students: [
      createEmptyStudent(),
      createEmptyStudent(),
      createEmptyStudent()
    ],
    advisor_main: '',
    advisor_co: '',
    advisor_sign_name: '',
    head_of_dept: '',
    committee_chair: '',
    committee_member: '',
    committee_secretary: ''
  };
}

const THAI_MONTHS_SHORT: readonly string[] = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

let formState: ProgressRequestFormState = createEmptyFormState();
let supabaseClient: SupabaseClientInstance | null = null;
const SUPABASE_TABLE = 'project_progress_requests';
const DEFAULT_SUPABASE_URL = 'https://evliqfvfuisimpgcjbli.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_7PkdPKYWDG_uaBiE3JCY_A_kv_ib6oP';

// ==========================================
// Helper Functions
// ==========================================

function getEl<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Element #${id} not found`);
  }
  return el as T;
}

function setAllText(selector: string, text: string): void {
  document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    el.textContent = text;
  });
}

function formatThaiDateShort(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length !== 3) return '';
  const yearBE = parseInt(parts[0], 10) + 543;
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${THAI_MONTHS_SHORT[monthIdx] ?? ''} ${yearBE}`;
}

function escapeHtml(str: string | null | undefined): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message: string): void {
  const toastEl = getEl<HTMLDivElement>('toast');
  toastEl.textContent = message;
  toastEl.classList.add('show');
  if (window.__toastTimer !== undefined) {
    window.clearTimeout(window.__toastTimer);
  }
  window.__toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

// ==========================================
// Supabase Initialization
// ==========================================

function initSupabase(): void {
  const url = (localStorage.getItem('SUPABASE_URL') || DEFAULT_SUPABASE_URL).trim();
  const key = (localStorage.getItem('SUPABASE_ANON_KEY') || DEFAULT_SUPABASE_KEY).trim();
  const badge = getEl<HTMLSpanElement>('dbStatusBadge');
  const sourceLabel = getEl<HTMLSpanElement>('recordsSourceLabel');

  if (url && key && window.supabase) {
    try {
      supabaseClient = window.supabase.createClient(url, key);
      badge.textContent = 'เชื่อมต่อ Supabase แล้ว';
      badge.classList.add('connected');
      sourceLabel.textContent = 'Supabase DB';
      return;
    } catch (err) {
      console.error('Supabase init error:', err);
    }
  }

  supabaseClient = null;
  badge.textContent = 'โหมด Local (ยังไม่ได้ตั้งค่า Supabase)';
  badge.classList.remove('connected');
  sourceLabel.textContent = 'Local Storage';
}

// ==========================================
// Form & 5-Page Preview Rendering
// ==========================================

function syncInputsFromState(): void {
  getEl<HTMLInputElement>('inputDocDateText').value = formState.doc_date;
  getEl<HTMLInputElement>('inputExamDateText').value = formState.exam_date;
  getEl<HTMLInputElement>('inputExamTime').value = formState.exam_time;
  getEl<HTMLInputElement>('inputExamRoom').value = formState.exam_room;
  getEl<HTMLInputElement>('inputExamBuilding').value = formState.exam_building;
  getEl<HTMLInputElement>('inputExamFloor').value = formState.exam_floor;
  getEl<HTMLInputElement>('inputTitleTh').value = formState.project_title_th;
  getEl<HTMLInputElement>('inputTitleEn').value = formState.project_title_en;
  getEl<HTMLInputElement>('inputAdvisorMain').value = formState.advisor_main;
  getEl<HTMLInputElement>('inputAdvisorCo').value = formState.advisor_co;
  getEl<HTMLInputElement>('inputAdvisorSignName').value = formState.advisor_sign_name;
  getEl<HTMLInputElement>('inputHeadOfDept').value = formState.head_of_dept;
  getEl<HTMLInputElement>('inputCommitteeChair').value = formState.committee_chair;
  getEl<HTMLInputElement>('inputCommitteeMember').value = formState.committee_member;
  getEl<HTMLInputElement>('inputCommitteeSecretary').value = formState.committee_secretary;

  renderStudentsForm();
  renderDocumentPreview();
}

function renderStudentsForm(): void {
  const container = getEl<HTMLDivElement>('studentsFormContainer');
  container.innerHTML = '';

  formState.students.forEach((st: StudentEntry, idx: number) => {
    const card = document.createElement('div');
    card.className = 'student-item';
    card.innerHTML = `
      <div class="student-item-header">
        <span>ผู้จัดทำคนที่ ${idx + 1}</span>
        ${
          formState.students.length > 1
            ? `<button type="button" class="btn-danger-sm" data-remove-idx="${idx}">ลบ</button>`
            : ''
        }
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>รหัสนักศึกษา</label>
          <input type="text" data-idx="${idx}" data-field="student_id" value="${escapeHtml(st.student_id)}" placeholder="05655020xxxx-x" />
        </div>
        <div class="form-group">
          <label>ชื่อ-นามสกุล</label>
          <input type="text" data-idx="${idx}" data-field="name" value="${escapeHtml(st.name)}" placeholder="ชื่อ - นามสกุล" />
        </div>
      </div>
      <div class="form-grid-student-meta">
        <div class="form-group">
          <label>ชั้นปี</label>
          <input type="text" data-idx="${idx}" data-field="year" value="${escapeHtml(st.year)}" placeholder="2" />
        </div>
        <div class="form-group">
          <label>เบอร์โทรศัพท์</label>
          <input type="text" data-idx="${idx}" data-field="phone" value="${escapeHtml(st.phone)}" placeholder="08x-xxx-xxxx" />
        </div>
        <div class="form-group">
          <label>GPA</label>
          <input type="text" data-idx="${idx}" data-field="gpa" value="${escapeHtml(st.gpa)}" placeholder="3.xx" />
        </div>
      </div>
      <div class="form-group full" style="margin-bottom:0;">
        <label>e-mail</label>
        <input type="email" data-idx="${idx}" data-field="email" value="${escapeHtml(st.email)}" placeholder="student@rmut.ac.th" />
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll<HTMLInputElement>('input[data-idx]').forEach((input) => {
    input.addEventListener('input', (e: Event) => {
      const target = e.currentTarget as HTMLInputElement;
      const i = parseInt(target.getAttribute('data-idx') ?? '0', 10);
      const field = target.getAttribute('data-field') as StudentFieldKey | null;
      if (field && formState.students[i]) {
        formState.students[i][field] = target.value;
        renderDocumentPreview();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('button[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', (e: Event) => {
      const target = e.currentTarget as HTMLButtonElement;
      const i = parseInt(target.getAttribute('data-remove-idx') ?? '0', 10);
      formState.students.splice(i, 1);
      renderStudentsForm();
      renderDocumentPreview();
    });
  });
}

function renderDocumentPreview(): void {
  // อัปเดตข้อความทุกหน้าพร้อมกัน
  setAllText('.pv-doc-date', formState.doc_date);
  setAllText('.pv-exam-date', formState.exam_date);
  setAllText('.pv-exam-time', formState.exam_time);
  setAllText('.pv-exam-room', formState.exam_room);
  setAllText('.pv-exam-building', formState.exam_building);
  setAllText('.pv-exam-floor', formState.exam_floor);

  setAllText('.pv-title-th', formState.project_title_th);
  setAllText('.pv-title-en', formState.project_title_en);

  setAllText('.pv-advisor-main', formState.advisor_main);
  setAllText('.pv-advisor-co', formState.advisor_co);

  setAllText('.pv-committee-chair', formState.committee_chair);
  setAllText('.pv-committee-member', formState.committee_member);
  setAllText('.pv-committee-secretary', formState.committee_secretary);

  const advSign = formState.advisor_sign_name.trim();
  setAllText('.pv-advisor-sign-name', advSign ? `(${advSign})` : '( )');

  const headSign = formState.head_of_dept.trim();
  setAllText('.pv-head-of-dept', headSign ? `(${headSign})` : '( )');

  // สร้าง HTML แถวตารางผู้จัดทำโครงงานสำหรับทุกหน้า
  const rowsHtml = formState.students
    .map(
      (st: StudentEntry, idx: number) => `
      <tr>
        <td class="center">${idx + 1}</td>
        <td class="center">${escapeHtml(st.student_id)}</td>
        <td>${escapeHtml(st.name)}</td>
        <td class="center">${escapeHtml(st.year)}</td>
        <td class="center">${escapeHtml(st.phone)}</td>
        <td>${escapeHtml(st.email)}</td>
        <td class="center">${escapeHtml(st.gpa)}</td>
      </tr>
    `
    )
    .join('');

  document.querySelectorAll<HTMLTableSectionElement>('.pv-students-tbody').forEach((tbody) => {
    tbody.innerHTML = rowsHtml;
  });

  // สร้าง HTML ลายมือชื่อนักศึกษาด้านขวาล่างสำหรับทุกหน้า
  const emptyBracket =
    '( \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0 )';

  const sigHtml = formState.students
    .map((st: StudentEntry) => {
      const displayName = st.name.trim();
      const bracketText = displayName ? `( ${escapeHtml(displayName)} )` : emptyBracket;
      return `
        <div class="student-sig-item">
          <div class="student-sig-line">
            <span class="student-sig-label">ลายมือชื่อนักศึกษา</span>
            <span class="student-sig-dots"></span>
          </div>
          <div class="student-sig-name">${bracketText}</div>
        </div>
      `;
    })
    .join('');

  document.querySelectorAll<HTMLDivElement>('.pv-student-signatures').forEach((sigContainer) => {
    sigContainer.innerHTML = sigHtml;
  });
}

// ==========================================
// Supabase / LocalStorage CRUD
// ==========================================

async function saveRecord(): Promise<void> {
  const payload: Omit<ProgressRequestDBRow, 'id'> = {
    doc_date: formState.doc_date,
    exam_date: formState.exam_date,
    exam_time: formState.exam_time,
    exam_room: formState.exam_room,
    exam_building: formState.exam_building,
    exam_floor: formState.exam_floor,
    project_title_th: formState.project_title_th,
    project_title_en: formState.project_title_en,
    students: formState.students,
    advisor_main: formState.advisor_main,
    advisor_co: formState.advisor_co,
    advisor_sign_name: formState.advisor_sign_name,
    head_of_dept: formState.head_of_dept,
    committee_chair: formState.committee_chair,
    committee_member: formState.committee_member,
    committee_secretary: formState.committee_secretary,
    updated_at: new Date().toISOString()
  };

  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(SUPABASE_TABLE)
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      if (data) {
        formState.id = data.id;
      }
      showToast('บันทึกข้อมูลลง Supabase เรียบร้อยแล้ว');
      await loadRecordsList();
      return;
    } catch (err) {
      console.error('Supabase insert error:', err);
      showToast('เกิดข้อผิดพลาดกับ Supabase: บันทึกลงเครื่องแทนชั่วคราว');
    }
  }

  const localRecords: ProgressRequestDBRow[] = JSON.parse(
    localStorage.getItem('LOCAL_PROGRESS_RECORDS') ?? '[]'
  );
  const newRecord: ProgressRequestDBRow = {
    id: 'local_' + Date.now(),
    ...payload,
    created_at: new Date().toISOString()
  };
  localRecords.unshift(newRecord);
  localStorage.setItem('LOCAL_PROGRESS_RECORDS', JSON.stringify(localRecords));
  showToast('บันทึกข้อมูลเรียบร้อยแล้ว (Local Storage)');
  await loadRecordsList();
}

async function loadRecordsList(): Promise<void> {
  const listEl = getEl<HTMLDivElement>('recordsListContainer');
  listEl.innerHTML =
    '<div style="font-size:0.82rem;color:#64748b;text-align:center;padding:12px;">กำลังโหลดข้อมูล...</div>';

  let records: ProgressRequestDBRow[] = [];

  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from(SUPABASE_TABLE)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      records = data ?? [];
    } catch (err) {
      console.error('Supabase load error:', err);
      records = JSON.parse(localStorage.getItem('LOCAL_PROGRESS_RECORDS') ?? '[]');
    }
  } else {
    records = JSON.parse(localStorage.getItem('LOCAL_PROGRESS_RECORDS') ?? '[]');
  }

  if (records.length === 0) {
    listEl.innerHTML =
      '<div style="font-size:0.82rem;color:#64748b;text-align:center;padding:12px;">ยังไม่มีรายการที่บันทึก</div>';
    return;
  }

  listEl.innerHTML = '';
  records.forEach((rec: ProgressRequestDBRow) => {
    const firstStudent =
      Array.isArray(rec.students) && rec.students[0] && rec.students[0].name
        ? rec.students[0].name
        : '-';
    const row = document.createElement('div');
    row.className = 'record-item';
    row.innerHTML = `
      <div class="record-info">
        <div class="record-title">${escapeHtml(rec.project_title_th || 'ไม่ระบุชื่อโครงงาน')}</div>
        <div class="record-meta">วันที่: ${escapeHtml(rec.doc_date || '-')} | ผู้จัดทำ: ${escapeHtml(firstStudent)} | อ.ที่ปรึกษา: ${escapeHtml(rec.advisor_main || '-')}</div>
      </div>
      <div class="record-actions">
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;font-size:0.78rem;" data-load-id="${rec.id}">เลือก</button>
        <button type="button" class="btn-danger-sm" data-delete-id="${rec.id}">ลบ</button>
      </div>
    `;
    listEl.appendChild(row);
  });

  listEl.querySelectorAll<HTMLButtonElement>('button[data-load-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-load-id');
      const found = records.find((r) => String(r.id) === String(id));
      if (found) {
        formState = {
          id: found.id,
          doc_date: found.doc_date ?? '',
          exam_date: found.exam_date ?? '',
          exam_time: found.exam_time ?? '',
          exam_room: found.exam_room ?? '',
          exam_building: found.exam_building ?? '',
          exam_floor: found.exam_floor ?? '',
          project_title_th: found.project_title_th ?? '',
          project_title_en: found.project_title_en ?? '',
          students:
            Array.isArray(found.students) && found.students.length > 0
              ? JSON.parse(JSON.stringify(found.students))
              : [createEmptyStudent()],
          advisor_main: found.advisor_main ?? '',
          advisor_co: found.advisor_co ?? '',
          advisor_sign_name: found.advisor_sign_name ?? '',
          head_of_dept: found.head_of_dept ?? '',
          committee_chair: found.committee_chair ?? '',
          committee_member: found.committee_member ?? '',
          committee_secretary: found.committee_secretary ?? ''
        };
        syncInputsFromState();
        showToast('ดึงข้อมูลลงแบบฟอร์มครบทั้ง 5 หน้าแล้ว พร้อมสั่งพิมพ์ PDF');
      }
    });
  });

  listEl.querySelectorAll<HTMLButtonElement>('button[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-delete-id') ?? '';
      if (supabaseClient && !id.startsWith('local_')) {
        await supabaseClient.from(SUPABASE_TABLE).delete().eq('id', id);
      } else {
        const localRecords: ProgressRequestDBRow[] = JSON.parse(
          localStorage.getItem('LOCAL_PROGRESS_RECORDS') ?? '[]'
        );
        const filtered = localRecords.filter((r) => String(r.id) !== String(id));
        localStorage.setItem('LOCAL_PROGRESS_RECORDS', JSON.stringify(filtered));
      }
      showToast('ลบรายการเรียบร้อยแล้ว');
      await loadRecordsList();
    });
  });
}

// ==========================================
// DOM Event Listeners
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  initSupabase();
  syncInputsFromState();
  void loadRecordsList();

  getEl<HTMLInputElement>('inputDocDatePicker').addEventListener('change', (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    const formatted = formatThaiDateShort(target.value);
    if (formatted) {
      formState.doc_date = formatted;
      getEl<HTMLInputElement>('inputDocDateText').value = formatted;
      renderDocumentPreview();
    }
  });

  getEl<HTMLInputElement>('inputExamDatePicker').addEventListener('change', (e: Event) => {
    const target = e.currentTarget as HTMLInputElement;
    const formatted = formatThaiDateShort(target.value);
    if (formatted) {
      formState.exam_date = formatted;
      getEl<HTMLInputElement>('inputExamDateText').value = formatted;
      renderDocumentPreview();
    }
  });

  const bindText = (inputId: string, stateKey: TextFieldStateKey): void => {
    getEl<HTMLInputElement>(inputId).addEventListener('input', (e: Event) => {
      const target = e.currentTarget as HTMLInputElement;
      formState[stateKey] = target.value;
      renderDocumentPreview();
    });
  };

  bindText('inputDocDateText', 'doc_date');
  bindText('inputExamDateText', 'exam_date');
  bindText('inputExamTime', 'exam_time');
  bindText('inputExamRoom', 'exam_room');
  bindText('inputExamBuilding', 'exam_building');
  bindText('inputExamFloor', 'exam_floor');
  bindText('inputTitleTh', 'project_title_th');
  bindText('inputTitleEn', 'project_title_en');
  bindText('inputAdvisorMain', 'advisor_main');
  bindText('inputAdvisorCo', 'advisor_co');
  bindText('inputAdvisorSignName', 'advisor_sign_name');
  bindText('inputHeadOfDept', 'head_of_dept');
  bindText('inputCommitteeChair', 'committee_chair');
  bindText('inputCommitteeMember', 'committee_member');
  bindText('inputCommitteeSecretary', 'committee_secretary');

  // ระบบเลือกแสดง/ซ่อนหน้ากระดาษ (1-5)
  document.querySelectorAll<HTMLInputElement>('input[data-toggle-page]').forEach((checkbox) => {
    checkbox.addEventListener('change', (e: Event) => {
      const target = e.currentTarget as HTMLInputElement;
      const pageNum = target.getAttribute('data-toggle-page');
      if (!pageNum) return;
      const pageEl = document.getElementById(`docPage${pageNum}`);
      const chipEl = document.querySelector<HTMLElement>(`[data-chip-page="${pageNum}"]`);
      if (pageEl) {
        pageEl.classList.toggle('hidden-page', !target.checked);
      }
      if (chipEl) {
        chipEl.classList.toggle('active', target.checked);
      }
    });
  });

  getEl<HTMLButtonElement>('btnSelectAllPages').addEventListener('click', () => {
    document.querySelectorAll<HTMLInputElement>('input[data-toggle-page]').forEach((cb) => {
      cb.checked = true;
      const pageNum = cb.getAttribute('data-toggle-page');
      if (pageNum) {
        document.getElementById(`docPage${pageNum}`)?.classList.remove('hidden-page');
        document.querySelector<HTMLElement>(`[data-chip-page="${pageNum}"]`)?.classList.add('active');
      }
    });
    showToast('เปิดแสดงผลครบทั้ง 5 หน้าแล้ว');
  });

  getEl<HTMLButtonElement>('btnAddStudent').addEventListener('click', () => {
    formState.students.push(createEmptyStudent());
    renderStudentsForm();
    renderDocumentPreview();
  });

  getEl<HTMLButtonElement>('btnResetForm').addEventListener('click', () => {
    formState = createEmptyFormState();
    getEl<HTMLInputElement>('inputDocDatePicker').value = '';
    getEl<HTMLInputElement>('inputExamDatePicker').value = '';
    syncInputsFromState();
    showToast('ล้างข้อมูลทั้งหมดเป็นค่าว่างเรียบร้อยแล้ว');
  });

  getEl<HTMLButtonElement>('btnSaveRecord').addEventListener('click', () => {
    void saveRecord();
  });

  getEl<HTMLButtonElement>('btnRefreshRecords').addEventListener('click', () => {
    void loadRecordsList();
  });

  getEl<HTMLButtonElement>('btnPrintPdf').addEventListener('click', () => {
    window.print();
  });

  const modal = getEl<HTMLDivElement>('supabaseModal');
  getEl<HTMLButtonElement>('btnOpenSupabaseModal').addEventListener('click', () => {
    getEl<HTMLInputElement>('inputSupabaseUrl').value =
      localStorage.getItem('SUPABASE_URL') || DEFAULT_SUPABASE_URL;
    getEl<HTMLInputElement>('inputSupabaseKey').value =
      localStorage.getItem('SUPABASE_ANON_KEY') || DEFAULT_SUPABASE_KEY;
    modal.classList.add('open');
  });

  getEl<HTMLButtonElement>('btnCloseSupabaseModal').addEventListener('click', () => {
    modal.classList.remove('open');
  });

  getEl<HTMLButtonElement>('btnSaveSupabaseConfig').addEventListener('click', async () => {
    const url = getEl<HTMLInputElement>('inputSupabaseUrl').value.trim();
    const key = getEl<HTMLInputElement>('inputSupabaseKey').value.trim();
    localStorage.setItem('SUPABASE_URL', url);
    localStorage.setItem('SUPABASE_ANON_KEY', key);
    modal.classList.remove('open');
    initSupabase();
    await loadRecordsList();
    showToast(
      url && key ? 'เชื่อมต่อ Supabase เรียบร้อยแล้ว' : 'เปลี่ยนกลับเป็นโหมด Local Storage'
    );
  });
});
