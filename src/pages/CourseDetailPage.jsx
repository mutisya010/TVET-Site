import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Linking,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { colors } from '../theme/colors';
import { allCatalogCourses as fallbackCourses } from '../data/coursesData';
import { fetchPrograms } from '../services/api';
import { useBranding } from '../context/BrandingContext';

export default function CourseDetailPage({
  courseSlug,
  initialCourse = null,
  onBackToCourses,
  onSelectCourse,
  onApplyCourse,
}) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isDesktop = width >= 1024;
  const { helplinePhone, whatsappNumber } = useBranding();
  const rawWhatsApp = (whatsappNumber || helplinePhone || '+254746525252').replace(/[^0-9]/g, '');

  const [courses, setCourses] = useState(fallbackCourses);

  useEffect(() => {
    let mounted = true;
    fetchPrograms()
      .then((data) => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setCourses(data);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const course = useMemo(() => {
    if (initialCourse && (!courseSlug || initialCourse.slug === courseSlug || initialCourse.id === courseSlug)) {
      return initialCourse;
    }
    const found = courses.find((c) => c.slug === courseSlug || c.id === courseSlug);
    return found || initialCourse || courses[0];
  }, [courses, courseSlug, initialCourse]);

  const relatedCourses = useMemo(() => {
    if (!course) return [];
    return courses
      .filter((c) => c.department === course.department && (c.slug || c.id) !== (course.slug || course.id))
      .slice(0, 3);
  }, [courses, course]);

  useEffect(() => {
    if (!course || typeof document === 'undefined') return;
    document.title = `${course.title} (${course.code}) | Loima TVC`;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute(
        'content',
        `${course.title} (${course.cbetLevel || course.knqfLevel || course.qualificationLevel}) at Loima Technical and Vocational College — ${course.duration}, ${course.examBoard}. ${course.minRequirement}`
      );
    }
    const slug = course.slug || course.id;
    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag && slug) {
      canonicalTag.setAttribute('href', `https://loima-tvc.ac.ke/courses/${slug}/`);
    }
  }, [course]);

  if (!course) return null;

  const cbetLabel = course.cbetLevel || course.knqfLevel || course.qualificationLevel;
  const intakesText = Array.isArray(course.intakes) && course.intakes.length > 0
    ? course.intakes.join(', ')
    : 'Jan, May, Sept';

  const handleWhatsAppEnquiry = () => {
    const msg = encodeURIComponent(
      `Hello Loima TVC Admissions, I would like to enquire about ${course.title} (${course.code}).`
    );
    Linking.openURL(`https://wa.me/${rawWhatsApp}?text=${msg}`);
  };

  return (
    <View style={styles.pageWrapper}>
      {/* Hero Banner */}
      <View style={styles.heroBand}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => onBackToCourses && onBackToCourses()}
            activeOpacity={0.8}
            className="tvet-clickable"
            dataSet={{ class: 'tvet-clickable' }}
          >
            <ArrowLeft size={15} color="#FFFFFF" />
            <Text style={styles.backBtnText}>Back to All Courses</Text>
          </TouchableOpacity>

          <View style={styles.badgesRow}>
            <View style={styles.deptBadge}>
              <Text style={styles.deptBadgeText}>
                {course.deptLabel || (course.department || 'PROGRAMME').toUpperCase()}
              </Text>
            </View>
            <View style={styles.cbetBadge}>
              <Award size={13} color="#14462E" />
              <Text style={styles.cbetBadgeText}>{cbetLabel}</Text>
            </View>
            {course.nitaGrade ? (
              <View style={styles.nitaBadge}>
                <ShieldCheck size={13} color="#FFFFFF" />
                <Text style={styles.nitaBadgeText}>{course.nitaGrade}</Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
            {course.title}
          </Text>

          <View style={styles.heroMetaRow}>
            <View style={styles.heroMetaPill}>
              <Layers size={14} color="#FFA500" />
              <Text style={styles.heroMetaText}>Code: {course.code}</Text>
            </View>
            <View style={styles.heroMetaPill}>
              <Clock size={14} color="#FFA500" />
              <Text style={styles.heroMetaText}>Duration: {course.duration}</Text>
            </View>
            <View style={styles.heroMetaPill}>
              <ShieldCheck size={14} color="#FFA500" />
              <Text style={styles.heroMetaText}>{course.examBoard || 'TVET CDACC'}</Text>
            </View>
            <View style={styles.heroMetaPill}>
              <Calendar size={14} color="#FFA500" />
              <Text style={styles.heroMetaText}>Intakes: {intakesText}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.container}>
        <View style={[styles.contentGrid, !isDesktop && styles.contentGridStack]}>
          {/* Left Column */}
          <View style={styles.mainCol}>
            {/* Programme Overview */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <BookOpen size={18} color={colors.green} />
                <Text style={styles.sectionTitle}>Programme Overview</Text>
              </View>
              <Text style={styles.overviewText}>{course.overview}</Text>
              {course.pathways ? (
                <View style={styles.pathwaysBox}>
                  <Text style={styles.pathwaysTitle}>Key Specialization & Pathways</Text>
                  <Text style={styles.pathwaysText}>{course.pathways}</Text>
                </View>
              ) : null}
            </View>

            {/* CBET Units of Competency */}
            {Array.isArray(course.modules) && course.modules.length > 0 && (
              <View style={styles.card}>
                <View style={styles.sectionHeader}>
                  <Sparkles size={18} color={colors.orange} />
                  <Text style={styles.sectionTitle}>CBET Units of Competency & Curriculum</Text>
                </View>
                <View style={styles.listGrid}>
                  {course.modules.map((mod, idx) => (
                    <View key={idx} style={styles.listRow}>
                      <CheckCircle2 size={16} color={colors.green} style={styles.listIcon} />
                      <Text style={styles.listText}>{mod}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Career Opportunities */}
            {Array.isArray(course.careerOpportunities) && course.careerOpportunities.length > 0 && (
              <View style={styles.card}>
                <View style={styles.sectionHeader}>
                  <Briefcase size={18} color={colors.greenDeep} />
                  <Text style={styles.sectionTitle}>Career & Self-Employment Opportunities</Text>
                </View>
                <View style={styles.listGrid}>
                  {course.careerOpportunities.map((job, idx) => (
                    <View key={idx} style={styles.listRow}>
                      <ArrowRight size={15} color={colors.orange} style={styles.listIcon} />
                      <Text style={styles.listText}>{job}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Right Sidebar */}
          <View style={[styles.sideCol, !isDesktop && styles.sideColStack]}>
            <View style={styles.actionCard}>
              <Text style={styles.actionCardTitle}>Admissions & Requirements</Text>

              <View style={styles.infoBlock}>
                <View style={styles.infoLabelRow}>
                  <GraduationCap size={15} color={colors.green} />
                  <Text style={styles.infoLabel}>Minimum Entry Requirement</Text>
                </View>
                <Text style={styles.infoValue}>{course.minRequirement}</Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Training Methodology</Text>
                <Text style={styles.infoValue}>
                  {course.practicalRatio || '70% Practical / 30% Theory'}
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Assessment & Certification</Text>
                <Text style={styles.infoValue}>
                  {course.examBoardDetail || course.examBoard || 'TVET CDACC (CBET Accredited)'}
                  {course.nitaGrade ? ` • ${course.nitaGrade}` : ''}
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Intake Windows</Text>
                <Text style={styles.infoValue}>{intakesText} (KUCCPS & Direct Entry)</Text>
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => onApplyCourse && onApplyCourse(course)}
                activeOpacity={0.85}
                className="tvet-btn-primary"
                dataSet={{ class: 'tvet-btn-primary' }}
              >
                <Text style={styles.primaryBtnText}>Apply for This Programme</Text>
                <ArrowRight size={16} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.whatsappBtn}
                onPress={() => onApplyCourse && onApplyCourse(course)}
                activeOpacity={0.85}
                className="tvet-btn-secondary"
                dataSet={{ class: 'tvet-btn-secondary' }}
              >
                <MessageCircle size={16} color={colors.greenDeep} />
                <Text style={styles.whatsappBtnText}>Enquire About This Programme</Text>
              </TouchableOpacity>

              {course.brochure_url ? (
                <TouchableOpacity
                  style={styles.brochureBtn}
                  onPress={() => Linking.openURL(course.brochure_url)}
                  activeOpacity={0.8}
                >
                  <Download size={15} color={colors.textDark} />
                  <Text style={styles.brochureBtnText}>Download Course Brochure (PDF)</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>

        {/* Related Programmes */}
        {relatedCourses.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedHeading}>Other Levels in This Department</Text>
            <View style={styles.relatedGrid}>
              {relatedCourses.map((rel) => {
                const relSlug = rel.slug || rel.id;
                return (
                  <TouchableOpacity
                    key={relSlug}
                    style={[styles.relatedCard, isMobile && styles.relatedCardMobile]}
                    onPress={() => onSelectCourse && onSelectCourse(rel)}
                    activeOpacity={0.85}
                    className="tvet-card-interactive"
                    dataSet={{ class: 'tvet-card-interactive' }}
                  >
                    <Text style={styles.relatedLevel}>
                      {rel.cbetLevel || rel.knqfLevel || rel.qualificationLevel}
                    </Text>
                    <Text style={styles.relatedTitle} numberOfLines={2}>
                      {rel.title}
                    </Text>
                    <Text style={styles.relatedMeta}>
                      {rel.duration} • {rel.examBoard}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageWrapper: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingBottom: 64,
  },
  heroBand: {
    backgroundColor: '#14462E',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomWidth: 3,
    borderBottomColor: '#F59E0B',
  },
  container: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginBottom: 18,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  deptBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  deptBadgeText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  cbetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  cbetBadgeText: {
    color: '#14462E',
    fontSize: 11,
    fontWeight: '800',
  },
  nitaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0F766E',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  nitaBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 40,
    marginBottom: 18,
  },
  heroTitleMobile: {
    fontSize: 24,
    lineHeight: 32,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  heroMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  contentGrid: {
    flexDirection: 'row',
    gap: 28,
    marginTop: 32,
    alignItems: 'flex-start',
  },
  contentGridStack: {
    flexDirection: 'column',
  },
  mainCol: {
    flex: 2,
    gap: 20,
    width: '100%',
  },
  sideCol: {
    flex: 1,
    minWidth: 300,
    width: '100%',
  },
  sideColStack: {
    minWidth: '100%',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  overviewText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#334155',
  },
  pathwaysBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#2E8B57',
  },
  pathwaysTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14462E',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  pathwaysText: {
    fontSize: 14,
    color: '#1E293B',
    lineHeight: 20,
  },
  listGrid: {
    gap: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  listIcon: {
    marginTop: 3,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: '#334155',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 16,
  },
  actionCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#14462E',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 12,
  },
  infoBlock: {
    gap: 4,
  },
  infoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: '#2E8B57',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  whatsappBtn: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#2E8B57',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  whatsappBtnText: {
    color: '#14462E',
    fontSize: 14,
    fontWeight: '700',
  },
  brochureBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  brochureBtnText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  relatedSection: {
    marginTop: 40,
  },
  relatedHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  relatedCard: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  relatedCardMobile: {
    minWidth: '100%',
  },
  relatedLevel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
    textTransform: 'uppercase',
  },
  relatedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 21,
  },
  relatedMeta: {
    fontSize: 12,
    color: '#64748B',
  },
});
