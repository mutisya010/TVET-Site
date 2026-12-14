import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
} from 'react-native';
import {
  X,
  GraduationCap,
  MessageCircle,
  Mail,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useBranding } from '../../context/BrandingContext';

export default function CourseInquiryModal({ visible, course, onClose }) {
  const { helplinePhone, whatsappNumber, emailInfo } = useBranding();
  const rawWhatsApp = (whatsappNumber || helplinePhone || '+254746525252').replace(/[^0-9]/g, '');
  const targetEmail = emailInfo || 'info@loima-tvc.ac.ke';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [grade, setGrade] = useState('');
  const [intake, setIntake] = useState('January');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (visible) {
      setSubmitted(false);
    }
  }, [visible, course]);

  if (!course) return null;

  const courseLabel = `${course.title} (${course.code || ''})`.trim();
  const cbetLabel = course.cbetLevel || course.knqfLevel || course.qualificationLevel || 'CBET';

  const buildMessage = () => {
    return [
      `Hello Loima TVC Admissions,`,
      `I would like to apply / enquire about: ${courseLabel} [${cbetLabel}]`,
      `Name: ${fullName || 'Prospective Trainee'}`,
      `Phone: ${phone || 'Not provided'}`,
      email ? `Email: ${email}` : null,
      grade ? `KCSE/KCPE Grade: ${grade}` : null,
      `Preferred Intake: ${intake}`,
      notes ? `Message: ${notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleWhatsAppSubmit = () => {
    if (!fullName.trim() || !phone.trim()) {
      alert('Please enter your full name and phone number.');
      return;
    }
    const text = encodeURIComponent(buildMessage());
    Linking.openURL(`https://wa.me/${rawWhatsApp}?text=${text}`);
    setSubmitted(true);
  };

  const handleEmailSubmit = () => {
    if (!fullName.trim() || !phone.trim()) {
      alert('Please enter your full name and phone number.');
      return;
    }
    const subject = encodeURIComponent(`Course Application / Enquiry: ${courseLabel}`);
    const body = encodeURIComponent(buildMessage());
    Linking.openURL(`mailto:${targetEmail}?subject=${subject}&body=${body}`);
    setSubmitted(true);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <GraduationCap size={14} color="#F59E0B" />
                <Text style={styles.eyebrow}>COURSE APPLICATION & ENQUIRY</Text>
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {course.title}
              </Text>
              <Text style={styles.subTitle}>
                {course.code} • {cbetLabel} • {course.duration}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.8}>
              <X size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={{ gap: 12 }} showsVerticalScrollIndicator={false}>
            {submitted ? (
              <View style={styles.successBox}>
                <CheckCircle2 size={36} color="#2E8B57" />
                <Text style={styles.successTitle}>Application / Enquiry Ready!</Text>
                <Text style={styles.successText}>
                  Your details for {course.title} have been prepared. Our Admissions Office (+254 746 525 252) will assist you with KUCCPS or direct campus registration.
                </Text>
                <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                  <Text style={styles.doneBtnText}>Close Window</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.reqBanner}>
                  <Text style={styles.reqLabel}>Minimum Entry Requirement:</Text>
                  <Text style={styles.reqValue}>{course.minRequirement}</Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="e.g. Jane Akiru"
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Phone Number *</Text>
                    <TextInput
                      style={styles.input}
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="+254 7XX XXX XXX"
                      keyboardType="phone-pad"
                    />
                  </View>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.label}>KCSE / KCPE Grade</Text>
                    <TextInput
                      style={styles.input}
                      value={grade}
                      onChangeText={setGrade}
                      placeholder="e.g. C-, D, KCPE"
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Email Address (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Preferred Intake</Text>
                  <View style={styles.intakeRow}>
                    {['January', 'May', 'September'].map((opt) => {
                      const active = intake === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.intakePill, active && styles.intakePillActive]}
                          onPress={() => setIntake(opt)}
                        >
                          <Text style={[styles.intakeText, active && styles.intakeTextActive]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Additional Questions / Note (Optional)</Text>
                  <TextInput
                    style={[styles.input, { minHeight: 68 }]}
                    multiline
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Ask about fees, boarding, HELB/HEF, or reporting dates..."
                  />
                </View>

                <View style={styles.actionsCol}>
                  <TouchableOpacity
                    style={styles.whatsappBtn}
                    onPress={handleWhatsAppSubmit}
                    activeOpacity={0.85}
                  >
                    <MessageCircle size={17} color="#FFFFFF" />
                    <Text style={styles.whatsappBtnText}>Submit Application via WhatsApp</Text>
                    <Send size={14} color="#FFFFFF" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.emailBtn}
                    onPress={handleEmailSubmit}
                    activeOpacity={0.85}
                  >
                    <Mail size={16} color="#14462E" />
                    <Text style={styles.emailBtnText}>Send Enquiry via Email</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  header: {
    backgroundColor: '#14462E',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderBottomWidth: 3,
    borderBottomColor: '#F59E0B',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  eyebrow: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  subTitle: {
    color: '#CBD5E1',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 4,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  body: {
    padding: 20,
  },
  reqBanner: {
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#2E8B57',
    padding: 10,
    borderRadius: 6,
    gap: 2,
  },
  reqLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#14462E',
    textTransform: 'uppercase',
  },
  reqValue: {
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  fieldGroup: {
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  intakeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  intakePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  intakePillActive: {
    backgroundColor: '#14462E',
    borderColor: '#14462E',
  },
  intakeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  intakeTextActive: {
    color: '#FFFFFF',
  },
  actionsCol: {
    gap: 10,
    marginTop: 6,
    paddingBottom: 10,
  },
  whatsappBtn: {
    backgroundColor: '#2E8B57',
    borderRadius: 8,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  whatsappBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  emailBtn: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#2E8B57',
    borderRadius: 8,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emailBtnText: {
    color: '#14462E',
    fontSize: 14,
    fontWeight: '700',
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#14462E',
  },
  successText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 21,
  },
  doneBtn: {
    backgroundColor: '#14462E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
