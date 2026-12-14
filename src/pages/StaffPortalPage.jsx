import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  Lock,
  LogOut,
  Users,
  BookOpen,
  Settings,
  Save,
  CheckCircle2,
  User,
  Upload,
  FileText,
  Building2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useBranding } from '../context/BrandingContext';

function getApiBase() {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.port === '5173' || window.location.port === '3000') {
      return 'http://127.0.0.1:8000/api/v1';
    }
    return `${window.location.origin}/api/v1`;
  }
  return 'http://127.0.0.1:8000/api/v1';
}

export default function StaffPortalPage() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const { refreshBranding } = useBranding();
  const apiBase = getApiBase();

  const [token, setToken] = useState(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('tvet_portal_token') || '' : ''
  );
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('leadership');
  const [statusMsg, setStatusMsg] = useState('');

  // Leadership state
  const [staffList, setStaffList] = useState([]);
  const [offices, setOffices] = useState([]);
  const [newStaff, setNewStaff] = useState({
    office_id: '',
    full_name: '',
    role_title: '',
    qualifications: '',
    email: '',
    phone: '+254 746 525 252',
    bio: '',
    photoFile: null,
  });
  const [showAddStaff, setShowAddStaff] = useState(false);

  // Courses state
  const [programsList, setProgramsList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [expandedProgramId, setExpandedProgramId] = useState(null);
  const [showAddProgram, setShowAddProgram] = useState(false);
  const [newProgram, setNewProgram] = useState({
    department: '',
    code: '',
    title: '',
    qualification_level: 'Diploma',
    knqf_level: 'CBET Level 6',
    nita_grade: '',
    duration: '3 Years',
    exam_board: 'TVET CDACC',
    min_requirement: '',
    practical_ratio: '70% Practical / 30% Theory',
    pathways: '',
    overview: '',
    modulesText: '',
    careersText: '',
  });

  // Departments state
  const [newDept, setNewDept] = useState({ name: '', short_label: '', description: '', order: '0' });

  // Downloads state
  const [documentsList, setDocumentsList] = useState([]);
  const [downloadCategories, setDownloadCategories] = useState([]);
  const [newDoc, setNewDoc] = useState({
    category: '',
    title: '',
    code: '',
    description: '',
    published_date: '',
    file: null,
  });

  // Branding state
  const [brandingForm, setBrandingForm] = useState({
    admissions_notice: '',
    helpline_phone: '',
    whatsapp_number: '',
    email_info: '',
    email_principal: '',
  });

  const authHeaders = (isJson = true) => {
    const h = { Authorization: `Bearer ${token}` };
    if (isJson) h['Content-Type'] = 'application/json';
    return h;
  };

  const flashStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const loadPortalData = async (activeToken) => {
    const headers = { Authorization: `Bearer ${activeToken}` };
    try {
      const [staffRes, progRes, deptRes, dlRes, brandRes] = await Promise.all([
        fetch(`${apiBase}/portal/staff/`, { headers }),
        fetch(`${apiBase}/portal/programs/`, { headers }),
        fetch(`${apiBase}/portal/departments/`, { headers }),
        fetch(`${apiBase}/portal/downloads/`, { headers }),
        fetch(`${apiBase}/portal/branding/`, { headers }),
      ]);

      if (staffRes.status === 401 || staffRes.status === 403) {
        handleLogout();
        return;
      }

      if (staffRes.ok) {
        const sData = await staffRes.json();
        setStaffList(sData.staff || []);
        setOffices(sData.offices || []);
        if (sData.offices?.length && !newStaff.office_id) {
          setNewStaff((prev) => ({ ...prev, office_id: String(sData.offices[0].id) }));
        }
      }

      if (progRes.ok) {
        const pData = await progRes.json();
        const progs = (pData.programs || []).map((p) => ({
          ...p,
          modulesText: Array.isArray(p.modules) ? p.modules.join('\n') : '',
          careersText: Array.isArray(p.career_opportunities) ? p.career_opportunities.join('\n') : '',
          intakesText: Array.isArray(p.intakes) ? p.intakes.join(', ') : 'Jan, May, Sept',
        }));
        setProgramsList(progs);
      }

      if (deptRes.ok) {
        const dData = await deptRes.json();
        setDepartmentsList(Array.isArray(dData) ? dData : []);
        if (dData?.length && !newProgram.department) {
          setNewProgram((prev) => ({ ...prev, department: String(dData[0].id) }));
        }
      }

      if (dlRes.ok) {
        const dlData = await dlRes.json();
        setDocumentsList(dlData.documents || []);
        setDownloadCategories(dlData.categories || []);
        if (dlData.categories?.length && !newDoc.category) {
          setNewDoc((prev) => ({ ...prev, category: String(dlData.categories[0].id) }));
        }
      }

      if (brandRes.ok) {
        const bData = await brandRes.json();
        setBrandingForm({
          admissions_notice: bData.admissions_notice || '',
          helpline_phone: bData.helpline_phone || '',
          whatsapp_number: bData.whatsapp_number || '',
          email_info: bData.email_info || '',
          email_principal: bData.email_principal || '',
        });
      }
    } catch {
      setAuthError('Unable to reach backend API. Ensure Django server is running.');
    }
  };

  useEffect(() => {
    if (token) loadPortalData(token);
  }, [token]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const robots = document.head.querySelector('meta[name="robots"]');
    const prev = robots ? robots.getAttribute('content') : '';
    if (robots) robots.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (robots && prev) robots.setAttribute('content', prev);
    };
  }, []);

  const handleLogin = async () => {
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/portal/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.detail || 'Invalid staff credentials.');
      } else {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('tvet_portal_token', data.token);
        }
        setUser(data.user);
        setToken(data.token);
        setPassword('');
      }
    } catch {
      setAuthError('Network error connecting to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('tvet_portal_token');
    }
    setToken('');
    setUser(null);
  };

  // --- Leadership Handlers ---
  const updateStaffField = (id, field, value) => {
    setStaffList((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleSaveStaff = async (member, photoFile = null) => {
    const formData = new FormData();
    formData.append('office_id', String(member.office_id || ''));
    formData.append('full_name', member.full_name || '');
    formData.append('role_title', member.role_title || '');
    formData.append('qualifications', member.qualifications || '');
    formData.append('email', member.email || '');
    formData.append('phone', member.phone || '');
    formData.append('bio', member.bio || '');
    if (photoFile) formData.append('photo', photoFile);

    const res = await fetch(`${apiBase}/portal/staff/${member.id}/`, {
      method: 'PATCH',
      headers: authHeaders(false),
      body: formData,
    });
    if (res.ok) {
      const updated = await res.json();
      setStaffList((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      flashStatus(`Saved leadership profile: ${updated.full_name}`);
    } else {
      flashStatus('Failed to save leadership profile.');
    }
  };

  const handleCreateStaff = async () => {
    if (!newStaff.full_name.trim() || !newStaff.office_id) {
      flashStatus('Select an office and enter full name.');
      return;
    }
    const formData = new FormData();
    formData.append('office_id', newStaff.office_id);
    formData.append('full_name', newStaff.full_name);
    formData.append('role_title', newStaff.role_title);
    formData.append('qualifications', newStaff.qualifications);
    formData.append('email', newStaff.email);
    formData.append('phone', newStaff.phone);
    formData.append('bio', newStaff.bio);
    if (newStaff.photoFile) formData.append('photo', newStaff.photoFile);

    const res = await fetch(`${apiBase}/portal/staff/`, {
      method: 'POST',
      headers: authHeaders(false),
      body: formData,
    });
    if (res.ok) {
      const created = await res.json();
      setStaffList((prev) => [...prev, created]);
      setShowAddStaff(false);
      setNewStaff((prev) => ({ ...prev, full_name: '', role_title: '', qualifications: '', email: '', bio: '', photoFile: null }));
      flashStatus(`Added ${created.full_name}`);
    } else {
      flashStatus('Failed to add leadership profile.');
    }
  };

  // --- Program Handlers ---
  const updateProgramField = (id, field, value) => {
    setProgramsList((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleSaveProgram = async (prog, brochureFile = null) => {
    const formData = new FormData();
    formData.append('title', prog.title || '');
    formData.append('code', prog.code || '');
    formData.append('department', String(prog.department || ''));
    formData.append('qualification_level', prog.qualification_level || 'Diploma');
    formData.append('knqf_level', prog.knqf_level || 'CBET Level 6');
    formData.append('nita_grade', prog.nita_grade || '');
    formData.append('duration', prog.duration || '');
    formData.append('exam_board', prog.exam_board || 'TVET CDACC');
    formData.append('min_requirement', prog.min_requirement || '');
    formData.append('practical_ratio', prog.practical_ratio || '');
    formData.append('pathways', prog.pathways || '');
    formData.append('overview', prog.overview || '');
    formData.append(
      'intakes',
      JSON.stringify(
        (prog.intakesText || 'Jan, May, Sept').split(',').map((s) => s.trim()).filter(Boolean)
      )
    );
    formData.append(
      'modules',
      JSON.stringify((prog.modulesText || '').split('\n').map((s) => s.trim()).filter(Boolean))
    );
    formData.append(
      'career_opportunities',
      JSON.stringify((prog.careersText || '').split('\n').map((s) => s.trim()).filter(Boolean))
    );
    formData.append('is_active', String(Boolean(prog.is_active)));
    formData.append('is_featured', String(Boolean(prog.is_featured)));
    if (brochureFile) formData.append('brochure', brochureFile);

    const res = await fetch(`${apiBase}/portal/programs/${prog.id}/`, {
      method: 'PATCH',
      headers: authHeaders(false),
      body: formData,
    });
    if (res.ok) {
      const updated = await res.json();
      setProgramsList((prev) =>
        prev.map((p) =>
          p.id === updated.id
            ? {
                ...updated,
                modulesText: (updated.modules || []).join('\n'),
                careersText: (updated.career_opportunities || []).join('\n'),
                intakesText: (updated.intakes || []).join(', '),
              }
            : p
        )
      );
      flashStatus(`Saved programme details: ${updated.code}`);
    } else {
      flashStatus('Failed to save programme details.');
    }
  };

  const handleCreateProgram = async () => {
    if (!newProgram.title.trim() || !newProgram.code.trim() || !newProgram.department) {
      flashStatus('Code, Title, and Department are required.');
      return;
    }
    const res = await fetch(`${apiBase}/portal/programs/`, {
      method: 'POST',
      headers: authHeaders(true),
      body: JSON.stringify({
        ...newProgram,
        modules: newProgram.modulesText.split('\n').map((s) => s.trim()).filter(Boolean),
        career_opportunities: newProgram.careersText.split('\n').map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setProgramsList((prev) => [
        {
          ...created,
          modulesText: (created.modules || []).join('\n'),
          careersText: (created.career_opportunities || []).join('\n'),
          intakesText: (created.intakes || []).join(', '),
        },
        ...prev,
      ]);
      setShowAddProgram(false);
      setNewProgram((prev) => ({
        ...prev,
        code: '',
        title: '',
        nita_grade: '',
        min_requirement: '',
        pathways: '',
        overview: '',
        modulesText: '',
        careersText: '',
      }));
      flashStatus(`Created programme ${created.code}`);
    } else {
      flashStatus('Failed to create programme.');
    }
  };

  // --- Department Handlers ---
  const handleCreateDepartment = async () => {
    if (!newDept.name.trim()) return;
    const res = await fetch(`${apiBase}/portal/departments/`, {
      method: 'POST',
      headers: authHeaders(true),
      body: JSON.stringify(newDept),
    });
    if (res.ok) {
      const created = await res.json();
      setDepartmentsList((prev) => [...prev, created]);
      setNewDept({ name: '', short_label: '', description: '', order: '0' });
      flashStatus(`Added department: ${created.name}`);
    } else {
      flashStatus('Failed to create department.');
    }
  };

  const handleSaveDepartment = async (dept) => {
    const res = await fetch(`${apiBase}/portal/departments/${dept.id}/`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify({
        name: dept.name,
        short_label: dept.short_label,
        description: dept.description,
        order: dept.order,
        is_active: dept.is_active,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setDepartmentsList((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      flashStatus(`Saved department: ${updated.name}`);
    }
  };

  // --- Downloads Handlers ---
  const handleCreateDocument = async () => {
    if (!newDoc.title.trim() || !newDoc.category) {
      flashStatus('Category and Document Title are required.');
      return;
    }
    const formData = new FormData();
    formData.append('category', newDoc.category);
    formData.append('title', newDoc.title);
    formData.append('code', newDoc.code);
    formData.append('description', newDoc.description);
    formData.append('published_date', newDoc.published_date);
    if (newDoc.file) formData.append('file', newDoc.file);

    const res = await fetch(`${apiBase}/portal/downloads/`, {
      method: 'POST',
      headers: authHeaders(false),
      body: formData,
    });
    if (res.ok) {
      const created = await res.json();
      setDocumentsList((prev) => [created, ...prev]);
      setNewDoc((prev) => ({ ...prev, title: '', code: '', description: '', published_date: '', file: null }));
      flashStatus(`Uploaded document: ${created.title}`);
    } else {
      flashStatus('Failed to upload document.');
    }
  };

  const handleToggleDocument = async (doc) => {
    const res = await fetch(`${apiBase}/portal/downloads/${doc.id}/`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify({ is_active: !doc.is_active }),
    });
    if (res.ok) {
      const updated = await res.json();
      setDocumentsList((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      flashStatus(`Updated document status: ${updated.title}`);
    }
  };

  const handleDeleteDocument = async (docId) => {
    const res = await fetch(`${apiBase}/portal/downloads/${docId}/`, {
      method: 'DELETE',
      headers: authHeaders(false),
    });
    if (res.ok) {
      setDocumentsList((prev) => prev.filter((d) => d.id !== docId));
      flashStatus('Document removed.');
    }
  };

  // --- Branding Handler ---
  const handleSaveBranding = async () => {
    const res = await fetch(`${apiBase}/portal/branding/`, {
      method: 'PATCH',
      headers: authHeaders(true),
      body: JSON.stringify(brandingForm),
    });
    if (res.ok) {
      refreshBranding();
      flashStatus('Site announcement & contacts updated.');
    } else {
      flashStatus('Failed to update site settings.');
    }
  };

  if (!token) {
    return (
      <View style={styles.loginWrapper}>
        <View style={styles.loginCard}>
          <View style={styles.loginIcon}>
            <Lock size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.loginTitle}>Loima TVC Staff & Management Portal</Text>
          <Text style={styles.loginSub}>
            Sign in with your authorized staff credentials to manage leadership profiles, CBET courses, departments, downloads, and campus notices.
          </Text>

          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Staff Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>{loading ? 'Signing In...' : 'Sign In to Staff Portal'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.pageWrapper}>
      <View style={styles.headerBand}>
        <View style={styles.container}>
          <View style={[styles.headerRow, isMobile && styles.headerRowStack]}>
            <View>
              <Text style={styles.headerEyebrow}>AUTHORIZED ADMINISTRATION</Text>
              <Text style={styles.headerTitle}>
                Loima TVC Management Portal {user?.full_name ? `• ${user.full_name}` : ''}
              </Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <LogOut size={14} color="#14462E" />
              <Text style={styles.logoutBtnText}>Sign Out</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabsRow}>
            {[
              { id: 'leadership', label: 'Principals & Admin', icon: Users },
              { id: 'courses', label: 'Programmes & Details', icon: BookOpen },
              { id: 'departments', label: 'Departments', icon: Building2 },
              { id: 'downloads', label: 'Downloads & Docs', icon: FileText },
              { id: 'settings', label: 'Notice & Contacts', icon: Settings },
            ].map((tab) => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <IconComp size={15} color={active ? '#14462E' : '#FFFFFF'} />
                  <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{tab.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.container}>
        {statusMsg ? (
          <View style={styles.toastBox}>
            <CheckCircle2 size={16} color="#166534" />
            <Text style={styles.toastText}>{statusMsg}</Text>
          </View>
        ) : null}

        {/* TAB 1: PRINCIPALS & ADMINISTRATION */}
        {activeTab === 'leadership' && (
          <View style={styles.sectionList}>
            <View style={styles.sectionHeaderBar}>
              <Text style={styles.sectionHeading}>Principal, Deputies, Registrar, Dean & Administrator</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddStaff(!showAddStaff)}>
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addBtnText}>{showAddStaff ? 'Cancel' : 'Add Leadership Role'}</Text>
              </TouchableOpacity>
            </View>

            {showAddStaff && (
              <View style={styles.editorCard}>
                <Text style={styles.cardHeading}>Add New Administrator / Leadership Profile</Text>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Office / Position</Text>
                  <select
                    value={newStaff.office_id}
                    onChange={(e) => setNewStaff((p) => ({ ...p, office_id: e.target.value }))}
                    style={{ padding: 10, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 14 }}
                  >
                    {offices.map((o) => (
                      <option key={o.id} value={o.id}>{o.title}</option>
                    ))}
                  </select>
                </View>
                <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                      style={styles.input}
                      value={newStaff.full_name}
                      onChangeText={(v) => setNewStaff((p) => ({ ...p, full_name: v }))}
                      placeholder="e.g. Mr. / Dr. ..."
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Official Title</Text>
                    <TextInput
                      style={styles.input}
                      value={newStaff.role_title}
                      onChangeText={(v) => setNewStaff((p) => ({ ...p, role_title: v }))}
                      placeholder="e.g. Principal & CEO"
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Qualifications</Text>
                    <TextInput
                      style={styles.input}
                      value={newStaff.qualifications}
                      onChangeText={(v) => setNewStaff((p) => ({ ...p, qualifications: v }))}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Official Email</Text>
                    <TextInput
                      style={styles.input}
                      value={newStaff.email}
                      onChangeText={(v) => setNewStaff((p) => ({ ...p, email: v }))}
                    />
                  </View>
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Welcome Message & Office Details</Text>
                  <TextInput
                    style={[styles.input, { minHeight: 72 }]}
                    multiline
                    value={newStaff.bio}
                    onChangeText={(v) => setNewStaff((p) => ({ ...p, bio: v }))}
                  />
                </View>
                <View style={styles.uploadRow}>
                  <Upload size={14} color="#14462E" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewStaff((p) => ({ ...p, photoFile: e.target.files?.[0] || null }))}
                  />
                </View>
                <TouchableOpacity style={styles.saveBtn} onPress={handleCreateStaff}>
                  <Save size={15} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Create Profile</Text>
                </TouchableOpacity>
              </View>
            )}

            {staffList.map((member) => (
              <View key={member.id} style={styles.editorCard}>
                <View style={styles.editorTop}>
                  <View style={styles.avatarBox}>
                    {member.photo_url ? (
                      <Image source={{ uri: member.photo_url }} style={styles.avatarImg} resizeMode="cover" />
                    ) : (
                      <User size={28} color="#2E8B57" />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.officeTag}>{member.office_title}</Text>
                    <Text style={styles.cardHeading}>{member.full_name}</Text>
                    <View style={styles.uploadRow}>
                      <Upload size={13} color="#14462E" />
                      <Text style={{ fontSize: 12, color: '#475569' }}>Upload Portrait Picture:</Text>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleSaveStaff(member, file);
                        }}
                        style={{ fontSize: 12 }}
                      />
                    </View>
                  </View>
                </View>

                <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                      style={styles.input}
                      value={member.full_name}
                      onChangeText={(v) => updateStaffField(member.id, 'full_name', v)}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Role Title</Text>
                    <TextInput
                      style={styles.input}
                      value={member.role_title}
                      onChangeText={(v) => updateStaffField(member.id, 'role_title', v)}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Qualifications</Text>
                    <TextInput
                      style={styles.input}
                      value={member.qualifications || ''}
                      onChangeText={(v) => updateStaffField(member.id, 'qualifications', v)}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                      style={styles.input}
                      value={member.email || ''}
                      onChangeText={(v) => updateStaffField(member.id, 'email', v)}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Phone / Helpline</Text>
                    <TextInput
                      style={styles.input}
                      value={member.phone || ''}
                      onChangeText={(v) => updateStaffField(member.id, 'phone', v)}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Welcome Message & Office Details</Text>
                  <TextInput
                    style={[styles.input, { minHeight: 74 }]}
                    multiline
                    value={member.bio || ''}
                    onChangeText={(v) => updateStaffField(member.id, 'bio', v)}
                  />
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={() => handleSaveStaff(member)}>
                  <Save size={15} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save Profile & Message</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* TAB 2: PROGRAMMES & FULL COURSE DETAILS */}
        {activeTab === 'courses' && (
          <View style={styles.sectionList}>
            <View style={styles.sectionHeaderBar}>
              <Text style={styles.sectionHeading}>CBET Programmes & Course Details</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddProgram(!showAddProgram)}>
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addBtnText}>{showAddProgram ? 'Cancel' : 'Add Programme'}</Text>
              </TouchableOpacity>
            </View>

            {showAddProgram && (
              <View style={styles.editorCard}>
                <Text style={styles.cardHeading}>Add New TVET CDACC / CBET Programme</Text>
                <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Department</Text>
                    <select
                      value={newProgram.department}
                      onChange={(e) => setNewProgram((p) => ({ ...p, department: e.target.value }))}
                      style={{ padding: 10, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 14 }}
                    >
                      {departmentsList.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Course Code</Text>
                    <TextInput
                      style={styles.input}
                      value={newProgram.code}
                      placeholder="e.g. CHW6102"
                      onChangeText={(v) => setNewProgram((p) => ({ ...p, code: v }))}
                    />
                  </View>
                  <View style={[styles.formCol, { flex: 2 }]}>
                    <Text style={styles.label}>Programme Title</Text>
                    <TextInput
                      style={styles.input}
                      value={newProgram.title}
                      onChangeText={(v) => setNewProgram((p) => ({ ...p, title: v }))}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>CBET Level</Text>
                    <TextInput
                      style={styles.input}
                      value={newProgram.knqf_level}
                      onChangeText={(v) => setNewProgram((p) => ({ ...p, knqf_level: v }))}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>NITA Grade (Optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={newProgram.nita_grade}
                      onChangeText={(v) => setNewProgram((p) => ({ ...p, nita_grade: v }))}
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Duration</Text>
                    <TextInput
                      style={styles.input}
                      value={newProgram.duration}
                      onChangeText={(v) => setNewProgram((p) => ({ ...p, duration: v }))}
                    />
                  </View>
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Minimum Entry Requirement</Text>
                  <TextInput
                    style={styles.input}
                    value={newProgram.min_requirement}
                    onChangeText={(v) => setNewProgram((p) => ({ ...p, min_requirement: v }))}
                  />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Programme Overview</Text>
                  <TextInput
                    style={[styles.input, { minHeight: 70 }]}
                    multiline
                    value={newProgram.overview}
                    onChangeText={(v) => setNewProgram((p) => ({ ...p, overview: v }))}
                  />
                </View>
                <TouchableOpacity style={styles.saveBtn} onPress={handleCreateProgram}>
                  <Save size={15} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Create Programme</Text>
                </TouchableOpacity>
              </View>
            )}

            {programsList.map((prog) => {
              const isExpanded = expandedProgramId === prog.id;
              return (
                <View key={prog.id} style={styles.editorCard}>
                  <View style={styles.progHeader}>
                    <Text style={styles.officeTag}>
                      {prog.code} • {prog.department_name}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                      <TouchableOpacity
                        style={[styles.statusPill, prog.is_active ? styles.statusActive : styles.statusInactive]}
                        onPress={() => updateProgramField(prog.id, 'is_active', !prog.is_active)}
                      >
                        <Text style={styles.statusPillText}>{prog.is_active ? 'Active' : 'Inactive'}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.expandBtn}
                        onPress={() => setExpandedProgramId(isExpanded ? null : prog.id)}
                      >
                        {isExpanded ? <ChevronUp size={16} color="#14462E" /> : <ChevronDown size={16} color="#14462E" />}
                        <Text style={styles.expandBtnText}>{isExpanded ? 'Hide Details' : 'Edit Details'}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                    <View style={[styles.formCol, { flex: 2 }]}>
                      <Text style={styles.label}>Programme Title</Text>
                      <TextInput
                        style={styles.input}
                        value={prog.title}
                        onChangeText={(v) => updateProgramField(prog.id, 'title', v)}
                      />
                    </View>
                    <View style={styles.formCol}>
                      <Text style={styles.label}>CBET Level</Text>
                      <TextInput
                        style={styles.input}
                        value={prog.knqf_level || ''}
                        onChangeText={(v) => updateProgramField(prog.id, 'knqf_level', v)}
                      />
                    </View>
                    <View style={styles.formCol}>
                      <Text style={styles.label}>NITA Grade</Text>
                      <TextInput
                        style={styles.input}
                        value={prog.nita_grade || ''}
                        placeholder="e.g. NITA Grade III"
                        onChangeText={(v) => updateProgramField(prog.id, 'nita_grade', v)}
                      />
                    </View>
                  </View>

                  {isExpanded && (
                    <View style={{ gap: 12, marginTop: 6 }}>
                      <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>Duration</Text>
                          <TextInput
                            style={styles.input}
                            value={prog.duration || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'duration', v)}
                          />
                        </View>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>Exam / Assessment Board</Text>
                          <TextInput
                            style={styles.input}
                            value={prog.exam_board || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'exam_board', v)}
                          />
                        </View>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>Intakes (comma-separated)</Text>
                          <TextInput
                            style={styles.input}
                            value={prog.intakesText || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'intakesText', v)}
                          />
                        </View>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>Practical Ratio</Text>
                          <TextInput
                            style={styles.input}
                            value={prog.practical_ratio || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'practical_ratio', v)}
                          />
                        </View>
                      </View>

                      <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Minimum Entry Requirement</Text>
                        <TextInput
                          style={styles.input}
                          value={prog.min_requirement || ''}
                          onChangeText={(v) => updateProgramField(prog.id, 'min_requirement', v)}
                        />
                      </View>
                      <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Specializations / Pathways</Text>
                        <TextInput
                          style={styles.input}
                          value={prog.pathways || ''}
                          onChangeText={(v) => updateProgramField(prog.id, 'pathways', v)}
                        />
                      </View>
                      <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Programme Overview</Text>
                        <TextInput
                          style={[styles.input, { minHeight: 80 }]}
                          multiline
                          value={prog.overview || ''}
                          onChangeText={(v) => updateProgramField(prog.id, 'overview', v)}
                        />
                      </View>
                      <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>CBET Units of Competency (one per line)</Text>
                          <TextInput
                            style={[styles.input, { minHeight: 100 }]}
                            multiline
                            value={prog.modulesText || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'modulesText', v)}
                          />
                        </View>
                        <View style={styles.formCol}>
                          <Text style={styles.label}>Career Opportunities (one per line)</Text>
                          <TextInput
                            style={[styles.input, { minHeight: 100 }]}
                            multiline
                            value={prog.careersText || ''}
                            onChangeText={(v) => updateProgramField(prog.id, 'careersText', v)}
                          />
                        </View>
                      </View>
                      <View style={styles.uploadRow}>
                        <Upload size={14} color="#14462E" />
                        <Text style={{ fontSize: 12, color: '#475569' }}>Upload Course Brochure (PDF):</Text>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleSaveProgram(prog, file);
                          }}
                        />
                      </View>
                    </View>
                  )}

                  <TouchableOpacity style={styles.saveBtn} onPress={() => handleSaveProgram(prog)}>
                    <Save size={15} color="#FFFFFF" />
                    <Text style={styles.saveBtnText}>Save Programme</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* TAB 3: ACADEMIC DEPARTMENTS */}
        {activeTab === 'departments' && (
          <View style={styles.sectionList}>
            <View style={styles.editorCard}>
              <Text style={styles.cardHeading}>Add Academic Department</Text>
              <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Department Name</Text>
                  <TextInput
                    style={styles.input}
                    value={newDept.name}
                    placeholder="e.g. Community Health"
                    onChangeText={(v) => setNewDept((p) => ({ ...p, name: v }))}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Short Label</Text>
                  <TextInput
                    style={styles.input}
                    value={newDept.short_label}
                    placeholder="e.g. COMMUNITY HEALTH"
                    onChangeText={(v) => setNewDept((p) => ({ ...p, short_label: v }))}
                  />
                </View>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  value={newDept.description}
                  onChangeText={(v) => setNewDept((p) => ({ ...p, description: v }))}
                />
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateDepartment}>
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Create Department</Text>
              </TouchableOpacity>
            </View>

            {departmentsList.map((dept) => (
              <View key={dept.id} style={styles.editorCard}>
                <View style={styles.progHeader}>
                  <Text style={styles.officeTag}>Slug: {dept.slug} • {dept.program_count} Active Courses</Text>
                  <TouchableOpacity
                    style={[styles.statusPill, dept.is_active ? styles.statusActive : styles.statusInactive]}
                    onPress={() =>
                      setDepartmentsList((prev) =>
                        prev.map((d) => (d.id === dept.id ? { ...d, is_active: !d.is_active } : d))
                      )
                    }
                  >
                    <Text style={styles.statusPillText}>{dept.is_active ? 'Active' : 'Inactive'}</Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Name</Text>
                    <TextInput
                      style={styles.input}
                      value={dept.name}
                      onChangeText={(v) =>
                        setDepartmentsList((prev) => prev.map((d) => (d.id === dept.id ? { ...d, name: v } : d)))
                      }
                    />
                  </View>
                  <View style={styles.formCol}>
                    <Text style={styles.label}>Short Label</Text>
                    <TextInput
                      style={styles.input}
                      value={dept.short_label || ''}
                      onChangeText={(v) =>
                        setDepartmentsList((prev) => prev.map((d) => (d.id === dept.id ? { ...d, short_label: v } : d)))
                      }
                    />
                  </View>
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={styles.input}
                    value={dept.description || ''}
                    onChangeText={(v) =>
                      setDepartmentsList((prev) => prev.map((d) => (d.id === dept.id ? { ...d, description: v } : d)))
                    }
                  />
                </View>
                <TouchableOpacity style={styles.saveBtn} onPress={() => handleSaveDepartment(dept)}>
                  <Save size={15} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save Department</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* TAB 4: DOWNLOADS & OFFICIAL DOCUMENTS */}
        {activeTab === 'downloads' && (
          <View style={styles.sectionList}>
            <View style={styles.editorCard}>
              <Text style={styles.cardHeading}>Upload Official Document / Circular</Text>
              <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Category</Text>
                  <select
                    value={newDoc.category}
                    onChange={(e) => setNewDoc((p) => ({ ...p, category: e.target.value }))}
                    style={{ padding: 10, borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 14 }}
                  >
                    {downloadCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </View>
                <View style={[styles.formCol, { flex: 2 }]}>
                  <Text style={styles.label}>Document Title</Text>
                  <TextInput
                    style={styles.input}
                    value={newDoc.title}
                    placeholder="e.g. 2027 Fee Structure"
                    onChangeText={(v) => setNewDoc((p) => ({ ...p, title: v }))}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Document Code</Text>
                  <TextInput
                    style={styles.input}
                    value={newDoc.code}
                    placeholder="e.g. FEE-2027"
                    onChangeText={(v) => setNewDoc((p) => ({ ...p, code: v }))}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Published Date</Text>
                  <TextInput
                    style={styles.input}
                    value={newDoc.published_date}
                    placeholder="e.g. Jan 10, 2027"
                    onChangeText={(v) => setNewDoc((p) => ({ ...p, published_date: v }))}
                  />
                </View>
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  value={newDoc.description}
                  onChangeText={(v) => setNewDoc((p) => ({ ...p, description: v }))}
                />
              </View>
              <View style={styles.uploadRow}>
                <Upload size={14} color="#14462E" />
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setNewDoc((p) => ({ ...p, file: e.target.files?.[0] || null }))}
                />
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateDocument}>
                <Upload size={15} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Publish Document</Text>
              </TouchableOpacity>
            </View>

            {documentsList.map((doc) => (
              <View key={doc.id} style={styles.editorCard}>
                <View style={styles.progHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.officeTag}>
                      {doc.category_name} • {doc.code || doc.format} • {doc.size || 'PDF'}
                    </Text>
                    <Text style={styles.cardHeading}>{doc.title}</Text>
                    {doc.description ? <Text style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{doc.description}</Text> : null}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TouchableOpacity
                      style={[styles.statusPill, doc.is_active ? styles.statusActive : styles.statusInactive]}
                      onPress={() => handleToggleDocument(doc)}
                    >
                      <Text style={styles.statusPillText}>{doc.is_active ? 'Published' : 'Hidden'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteDocument(doc.id)}>
                      <Trash2 size={14} color="#B91C1C" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* TAB 5: GLOBAL NOTICE & CONTACTS */}
        {activeTab === 'settings' && (
          <View style={styles.editorCard}>
            <Text style={styles.cardHeading}>Global Admissions Notice & Contacts</Text>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Top Bar Admissions Notice</Text>
              <TextInput
                style={styles.input}
                value={brandingForm.admissions_notice}
                onChangeText={(v) => setBrandingForm((p) => ({ ...p, admissions_notice: v }))}
              />
            </View>
            <View style={[styles.formGrid, isMobile && styles.formGridStack]}>
              <View style={styles.formCol}>
                <Text style={styles.label}>Helpline Phone</Text>
                <TextInput
                  style={styles.input}
                  value={brandingForm.helpline_phone}
                  onChangeText={(v) => setBrandingForm((p) => ({ ...p, helpline_phone: v }))}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput
                  style={styles.input}
                  value={brandingForm.whatsapp_number}
                  onChangeText={(v) => setBrandingForm((p) => ({ ...p, whatsapp_number: v }))}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.label}>Official Info Email</Text>
                <TextInput
                  style={styles.input}
                  value={brandingForm.email_info}
                  onChangeText={(v) => setBrandingForm((p) => ({ ...p, email_info: v }))}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.label}>Principal Email</Text>
                <TextInput
                  style={styles.input}
                  value={brandingForm.email_principal}
                  onChangeText={(v) => setBrandingForm((p) => ({ ...p, email_principal: v }))}
                />
              </View>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveBranding}>
              <Save size={15} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Save Site Settings</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loginWrapper: { flex: 1, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', padding: 24, minHeight: 520 },
  loginCard: { width: '100%', maxWidth: 430, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 28, borderWidth: 1, borderColor: '#CBD5E1', gap: 14 },
  loginIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#14462E', justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
  loginTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  loginSub: { fontSize: 13.5, color: '#475569', textAlign: 'center', lineHeight: 20 },
  errorText: { color: '#B91C1C', backgroundColor: '#FEF2F2', padding: 10, borderRadius: 6, fontSize: 13, fontWeight: '600' },
  pageWrapper: { flex: 1, backgroundColor: '#F8FAFC', paddingBottom: 60 },
  headerBand: { backgroundColor: '#14462E', paddingTop: 28, paddingBottom: 20, marginBottom: 24 },
  container: { width: '100%', maxWidth: 1140, alignSelf: 'center', paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12 },
  headerRowStack: { flexDirection: 'column', alignItems: 'flex-start' },
  headerEyebrow: { fontSize: 11, fontWeight: '800', color: '#F59E0B', letterSpacing: 1 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  logoutBtnText: { color: '#14462E', fontSize: 12.5, fontWeight: '800' },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.12)' },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  tabBtnTextActive: { color: '#14462E' },
  toastBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#86EFAC', padding: 12, borderRadius: 8, marginBottom: 18 },
  toastText: { color: '#166534', fontSize: 13.5, fontWeight: '700' },
  sectionList: { gap: 18 },
  sectionHeaderBar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionHeading: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#14462E', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 8 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  editorCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#CBD5E1', gap: 14 },
  editorTop: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  avatarBox: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#ECFDF5', borderWidth: 2, borderColor: '#2E8B57', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImg: { width: 68, height: 68 },
  officeTag: { fontSize: 11.5, fontWeight: '800', color: '#D97706', textTransform: 'uppercase' },
  cardHeading: { fontSize: 17, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  uploadRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 6 },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  formGridStack: { flexDirection: 'column' },
  formCol: { flex: 1, minWidth: 220, gap: 5 },
  fieldGroup: { gap: 5 },
  label: { fontSize: 12, fontWeight: '700', color: '#475569' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, color: '#0F172A', backgroundColor: '#FFFFFF' },
  saveBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#2E8B57', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  saveBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  primaryBtn: { backgroundColor: '#2E8B57', borderRadius: 8, paddingVertical: 13, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  progHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusActive: { backgroundColor: '#DCFCE7' },
  statusInactive: { backgroundColor: '#FEE2E2' },
  statusPillText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  expandBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, backgroundColor: '#F1F5F9' },
  expandBtnText: { fontSize: 12, fontWeight: '700', color: '#14462E' },
  deleteBtn: { padding: 7, borderRadius: 6, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
});
