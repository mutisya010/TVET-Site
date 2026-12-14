import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  useWindowDimensions 
} from 'react-native';
import { 
  CheckCircle2, 
  Info, 
  MapPin, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Award, 
  Building2, 
  Camera,
  User,
  Mail,
  Phone
} from 'lucide-react';
import { aboutItems as fallbackAboutItems } from '../data/aboutData';
import { fetchDepartments } from '../services/api';
import { colors, typography } from '../theme/colors';
import ScrollReveal from '../components/common/ScrollReveal';
import collegeBannerImg from '../assets/Loima Technical College Façade.webp';

export default function AboutPage({ initialOptionId = 'our-history', onNavigate, onOpenInquiry }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 960;

  const [selectedId, setSelectedId] = useState(initialOptionId);
  const [liveItems, setLiveItems] = useState(fallbackAboutItems);

  useEffect(() => {
    let mounted = true;
    fetchDepartments()
      .then((data) => {
        if (!mounted || !Array.isArray(data) || data.length === 0) return;
        const bySlug = new Map(data.map((d) => [d.slug || d.id, d]));
        setLiveItems(
          fallbackAboutItems.map((item) => {
            const remote = bySlug.get(item.id);
            if (!remote) return item;
            return {
              ...item,
              staff: Array.isArray(remote.staff) && remote.staff.length > 0 ? remote.staff : item.staff,
              description: remote.description || item.description,
              subtitle: remote.subtitle || item.subtitle,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // If initialOptionId changes externally, update selectedId
  useEffect(() => {
    if (initialOptionId) {
      setSelectedId(initialOptionId);
    }
  }, [initialOptionId]);

  const adminOffices = useMemo(
    () => liveItems.filter((i) => i.categoryId === 'administrators'),
    [liveItems]
  );

  // Active item details
  const activeItem = useMemo(() => {
    const found = liveItems.find((i) => i.id === selectedId);
    return found || liveItems[0];
  }, [selectedId, liveItems]);

  const handleActionClick = () => {
    if (activeItem.actionRoute === 'courses') {
      if (onNavigate) onNavigate('courses');
    } else if (activeItem.actionRoute === 'downloads') {
      if (onNavigate) onNavigate('downloads');
    } else if (activeItem.actionRoute === 'home') {
      if (onNavigate) onNavigate('home');
    } else {
      if (onOpenInquiry) onOpenInquiry();
      else if (onNavigate) onNavigate('home');
    }
  };

  return (
    <View style={styles.pageWrapper}>
      <View style={styles.container}>
        
        {/* ========================================================================= */}
        {/* FIRST SECTION: INSTITUTIONAL HERO BANNER WITH CAMPUS IMAGE */}
        {/* ========================================================================= */}
        <ScrollReveal animation="fade-up" duration={500}>
          <View style={[styles.heroBanner, isMobile && styles.heroBannerMobile]}>
            {/* Ambient Background with subtle blur of the authentic campus banner */}
            <Image
              source={collegeBannerImg }
              style={styles.heroBannerBgImage}
              resizeMode="cover"
              blurRadius={10}
            />
            {/* Deep institutional gradient overlay */}
            <View style={styles.heroBannerOverlay} />

            {/* Split Content: Narrative on Left + Real Photo Showcase on Right */}
            <View style={[styles.heroBannerInner, isMobile && styles.heroBannerInnerMobile]}>
              
              {/* Left Column: Heading, Badges, Details */}
              <View style={[styles.heroBannerLeft, isMobile && styles.heroBannerLeftMobile]}>
                <View style={styles.bannerTagRow}>
                  <View style={styles.bannerGovTag}>
                    <View style={styles.bannerGovDot} />
                    <Text style={styles.bannerGovTagText}>
                      MINISTRY OF EDUCATION • STATE DEPARTMENT FOR TVET
                    </Text>
                  </View>
                  <View style={styles.bannerLocationTag}>
                    <MapPin size={12} color={colors.orange} />
                    <Text style={styles.bannerLocationText}>Lorugum, Loima Sub-County, Turkana County</Text>
                  </View>
                </View>

                <Text style={[styles.bannerMainTitle, isMobile && styles.bannerMainTitleMobile]}>
                  About Loima TVC
                </Text>

                <Text style={[styles.bannerSubtitle, isMobile && styles.bannerSubtitleMobile]}>
                  A premier national centre of technical and vocational excellence established to empower 
                  youth with competency-based craftsmanship, industrial innovation, and self-reliance.
                </Text>

                {/* Institutional Key Fact Badges */}
                <View style={[styles.bannerBadgesRow, isMobile && styles.bannerBadgesRowMobile]}>
                  <View style={styles.bannerBadgeItem}>
                    <ShieldCheck size={14} color={colors.orange} />
                    <Text style={styles.bannerBadgeText}>TVETA/PUBLIC/TVC/0005/2023</Text>
                  </View>
                  <View style={styles.bannerBadgeItem}>
                    <Award size={14} color={colors.orange} />
                    <Text style={styles.bannerBadgeText}>CBET Levels 4, 5 & 6</Text>
                  </View>
                  <View style={styles.bannerBadgeItem}>
                    <CheckCircle2 size={14} color={colors.orange} />
                    <Text style={styles.bannerBadgeText}>CDACC Centre: 02300008</Text>
                  </View>
                  <View style={styles.bannerBadgeItem}>
                    <Building2 size={14} color={colors.orange} />
                    <Text style={styles.bannerBadgeText}>Spacious Campus Complex</Text>
                  </View>
                </View>
              </View>

              {/* Right Column: Featured Authentic Photo Card */}
              <View style={[styles.heroBannerPhotoCol, isMobile && styles.heroBannerPhotoColMobile]}>
                <View style={styles.heroPhotoFrame}>
                  <Image
                    source={collegeBannerImg }
                    style={styles.heroPhotoImg}
                    resizeMode="cover"
                  />
                  {/* Amber bottom accent line */}
                  <View style={styles.heroPhotoAccentBar} />

                  <View style={styles.heroPhotoCaption}>
                    <Camera size={12} color={colors.orange} />
                    <Text style={styles.heroPhotoCaptionText} numberOfLines={1}>
                      Loima TVC Administration Block & Trainees
                    </Text>
                  </View>
                </View>
              </View>

            </View>
          </View>
        </ScrollReveal>

        {/* ========================================================================= */}
        {/* DETAILED INSTITUTIONAL SHOWCASE & MANDATE (FULL WIDTH) */}
        {/* ========================================================================= */}
        <ScrollReveal animation="fade-up" duration={600} style={[styles.contentCol, isMobile && styles.contentColMobile]}>
            
          {/* Header of Active Item */}
          <View style={styles.activeHeader}>
            <View style={styles.badgeRow}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {activeItem.categoryName}
                </Text>
              </View>

              <View style={styles.codeBadge}>
                <Sparkles size={11} color={colors.charcoal} />
                <Text style={styles.codeBadgeText}>Verified Loima TVC Section</Text>
              </View>
            </View>

            <Text style={styles.detailTitle}>{activeItem.title}</Text>
            <Text style={styles.detailSubtitle}>{activeItem.subtitle}</Text>
          </View>

          {/* Administrators Quick Switcher */}
          {activeItem.categoryId === 'administrators' && adminOffices.length > 0 && (
            <View style={styles.adminSwitcherRow}>
              {adminOffices.map((office) => {
                const isCurrent = office.id === activeItem.id;
                const shortLabel = office.title
                  .replace('Office of the ', '')
                  .replace('Office of ', '');
                return (
                  <TouchableOpacity
                    key={office.id}
                    style={[styles.adminTab, isCurrent && styles.adminTabActive]}
                    onPress={() => setSelectedId(office.id)}
                    activeOpacity={0.8}
                    className="tvet-clickable"
                    dataSet={{ class: 'tvet-clickable' }}
                  >
                    <Text style={[styles.adminTabText, isCurrent && styles.adminTabTextActive]}>
                      {shortLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Leadership / Office Holder Profile Card(s) */}
          {Array.isArray(activeItem.staff) && activeItem.staff.length > 0 && (
            <View style={styles.leadershipGrid}>
              {activeItem.staff.map((leader, idx) => (
                <View key={leader.id || idx} style={[styles.leaderCard, isMobile && styles.leaderCardMobile]}>
                  <View style={styles.leaderPhotoWrap}>
                    {leader.photo_url ? (
                      <Image
                        source={{ uri: leader.photo_url }}
                        style={styles.leaderPhoto}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.leaderPhotoPlaceholder}>
                        <User size={38} color="#2E8B57" />
                        <Text style={styles.leaderPlaceholderLabel}>Photo</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.leaderInfo}>
                    <Text style={styles.leaderRole}>{leader.role_title}</Text>
                    <Text style={styles.leaderName}>{leader.full_name}</Text>
                    {leader.qualifications ? (
                      <Text style={styles.leaderQuals}>{leader.qualifications}</Text>
                    ) : null}
                    {leader.bio ? (
                      <Text style={styles.leaderBio}>{leader.bio}</Text>
                    ) : null}
                    <View style={styles.leaderContactRow}>
                      {leader.email ? (
                        <View style={styles.leaderContactItem}>
                          <Mail size={13} color={colors.green} />
                          <Text style={styles.leaderContactText}>{leader.email}</Text>
                        </View>
                      ) : null}
                      {leader.phone ? (
                        <View style={styles.leaderContactItem}>
                          <Phone size={13} color={colors.orange} />
                          <Text style={styles.leaderContactText}>{leader.phone}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Photo Gallery Grid with Captions (Rendered only if images exist) */}
          {activeItem.images && activeItem.images.length > 0 && (
            <View style={styles.gallerySection}>
              <View style={[styles.galleryGrid, isMobile && styles.galleryGridMobile]}>
                {activeItem.images.map((img, idx) => (
                  <View 
                    key={idx} 
                    style={[
                      styles.galleryCard, 
                      activeItem.images.length === 1 && styles.galleryCardFull,
                      idx === 0 && activeItem.images.length === 3 && styles.galleryCardLarge
                    ]}
                    className="tvet-card-interactive"
                  >
                    <Image
                      source={typeof img.url === "string" ? { uri: img.url } : img.url}
                      style={styles.galleryImage}
                      resizeMode="cover"
                    />
                    <View style={styles.galleryCaptionBox}>
                      <Text style={styles.galleryCaptionText}>{img.caption}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Detailed Explanation Text */}
          <View style={styles.explanationSection}>
            <Text style={styles.sectionHeading}>Overview & Mandate</Text>
            <Text style={styles.descriptionParagraph}>
              {activeItem.description}
            </Text>
          </View>

          {/* Key Mandates & Statutory Objectives */}
          <View style={styles.mandatesSection}>
            <Text style={styles.sectionHeading}>Core Responsibilities & Objectives</Text>
            <View style={styles.mandatesList}>
              {activeItem.mandates.map((m, idx) => (
                <View key={idx} style={styles.mandateCard} className="tvet-card-interactive">
                  <CheckCircle2 size={16} color={colors.green} style={styles.mandateIcon} />
                  <Text style={styles.mandateText}>{m}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Quick Facts / Specifications Grid */}
          <View style={styles.highlightsSection}>
            <Text style={styles.sectionHeading}>Key Facts & Standards</Text>
            <View style={styles.highlightsGrid}>
              {activeItem.highlights.map((h, idx) => (
                <View key={idx} style={styles.highlightCard} className="tvet-card-interactive">
                  <Text style={styles.highlightLabel}>{h.label}</Text>
                  <Text style={styles.highlightVal}>{h.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Contact & Contextual Action Footer Card */}
          <View style={styles.contactActionCard}>
            <View style={styles.contactLeft}>
              <View style={styles.contactHeaderRow}>
                <Info size={16} color={colors.orange} />
                <Text style={styles.contactCardTitle}>Direct Office Liaison</Text>
              </View>
              <Text style={styles.contactDetailsText}>
                {activeItem.contactInfo}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={handleActionClick}
              activeOpacity={0.85}
              className="tvet-btn-primary"
              dataSet={{ class: 'tvet-btn-primary' }}
            >
              <Text style={styles.actionBtnText}>{activeItem.actionText}</Text>
              <ArrowRight size={15} color={colors.white} />
            </TouchableOpacity>
          </View>

        </ScrollReveal>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageWrapper: {
    backgroundColor: colors.white,
    flexGrow: 1,
    paddingVertical: 32,
  },
  container: {
    maxWidth: 1240,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  /* First Section: Hero Banner with Authentic Campus Image */
  heroBanner: {
    position: 'relative',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 24,
    minHeight: 310,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
    elevation: 4,
    backgroundColor: colors.greenDeep,
    justifyContent: 'center',
  },
  heroBannerMobile: {
    minHeight: 280,
    borderRadius: 10,
    marginBottom: 18,
  },
  heroBannerBgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.18,
  },
  heroBannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(14, 48, 32, 0.92)',
    // @ts-ignore
    backgroundImage: 'linear-gradient(135deg, rgba(14, 48, 32, 0.96) 0%, rgba(20, 70, 46, 0.90) 50%, rgba(15, 23, 42, 0.94) 100%)',
  },
  heroBannerInner: {
    position: 'relative',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 28,
    paddingHorizontal: 32,
    gap: 28,
  },
  heroBannerInnerMobile: {
    flexDirection: 'column',
    paddingVertical: 20,
    paddingHorizontal: 16,
    gap: 20,
  },
  heroBannerLeft: {
    flex: 1.25,
    minWidth: 300,
  },
  heroBannerLeftMobile: {
    minWidth: '100%',
  },
  bannerTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  bannerGovTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bannerGovDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  bannerGovTagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
    fontFamily: typography.labelFont,
  },
  bannerLocationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bannerLocationText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.orange,
    fontFamily: typography.labelFont,
  },
  bannerMainTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 10,
    fontFamily: typography.headlineFont,
    // @ts-ignore
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  bannerMainTitleMobile: {
    fontSize: 23,
    marginBottom: 8,
    lineHeight: 28,
  },
  bannerSubtitle: {
    fontSize: 14.5,
    lineHeight: 22,
    color: '#E2E8F0',
    maxWidth: 760,
    marginBottom: 18,
    fontFamily: typography.bodyFont,
  },
  bannerSubtitleMobile: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  bannerBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  bannerBadgesRowMobile: {
    gap: 8,
  },
  bannerBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  bannerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
    fontFamily: typography.labelFont,
  },

  /* Right Column: Authentic Photo Showcase Frame */
  heroBannerPhotoCol: {
    flex: 0.95,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  heroBannerPhotoColMobile: {
    width: '100%',
    marginTop: 4,
  },
  heroPhotoFrame: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(245, 158, 11, 0.55)',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
    backgroundColor: '#0E3020',
  },
  heroPhotoImg: {
    width: '100%',
    height: 220,
    aspectRatio: 1.5,
  },
  heroPhotoAccentBar: {
    height: 3,
    backgroundColor: colors.orange,
    width: '100%',
  },
  heroPhotoCaption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(10, 30, 20, 0.92)',
  },
  heroPhotoCaptionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
    fontFamily: typography.labelFont,
  },
  contentCol: {
    width: '100%',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 30,
    shadowColor: colors.charcoal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginTop: 8,
  },
  contentColMobile: {
    width: '100%',
    padding: 18,
    marginTop: 4,
  },
  activeHeader: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    paddingBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: colors.orangeLight,
    borderWidth: 1,
    borderColor: colors.orangeMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.charcoal,
    letterSpacing: 0.4,
    fontFamily: typography.labelFont,
  },
  codeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  codeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.charcoal,
    fontFamily: typography.labelFont,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.charcoal,
    marginBottom: 6,
    lineHeight: 30,
    fontFamily: typography.headlineFont,
  },
  detailSubtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.textSecondary,
    fontFamily: typography.bodyFont,
  },
  gallerySection: {
    marginBottom: 24,
  },
  galleryGrid: {
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
  },
  galleryGridMobile: {
    flexDirection: 'column',
  },
  galleryCard: {
    flex: 1,
    minWidth: 220,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  galleryCardFull: {
    minWidth: '100%',
  },
  galleryCardLarge: {
    minWidth: '100%',
  },
  galleryImage: {
    width: '100%',
    height: 180,
  },
  galleryCaptionBox: {
    padding: 8,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  galleryCaptionText: {
    fontSize: 11,
    lineHeight: 15,
    color: colors.textSecondary,
    fontFamily: typography.bodyFont,
  },
  explanationSection: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.charcoal,
    marginBottom: 10,
    letterSpacing: -0.2,
    fontFamily: typography.headlineFont,
  },
  descriptionParagraph: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.charcoalLight,
    fontFamily: typography.bodyFont,
  },
  mandatesSection: {
    marginBottom: 24,
  },
  mandatesList: {
    gap: 8,
  },
  mandateCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 6,
    padding: 10,
  },
  mandateIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  mandateText: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.charcoal,
    fontFamily: typography.bodyFont,
    flex: 1,
  },
  highlightsSection: {
    marginBottom: 24,
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  highlightCard: {
    flex: 1,
    minWidth: 130,
    backgroundColor: colors.greenLight,
    borderWidth: 1,
    borderColor: colors.greenMuted,
    borderRadius: 8,
    padding: 12,
  },
  highlightLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: typography.labelFont,
  },
  highlightVal: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.greenDeep,
    fontFamily: typography.headlineFont,
  },
  contactActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.greenDeep,
    borderRadius: 10,
    padding: 16,
    gap: 16,
    flexWrap: 'wrap',
  },
  contactLeft: {
    flex: 1,
    minWidth: 220,
  },
  contactHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  contactCardTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.white,
    fontFamily: typography.headlineFont,
  },
  contactDetailsText: {
    fontSize: 11.5,
    lineHeight: 16,
    color: 'rgba(255, 255, 255, 0.85)',
    fontFamily: typography.bodyFont,
  },
  actionBtn: {
    backgroundColor: colors.orange,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    cursor: 'pointer',
  },
  actionBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.white,
    fontFamily: typography.labelFont,
  },
  adminSwitcherRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  adminTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  adminTabActive: {
    backgroundColor: '#14462E',
    borderColor: '#14462E',
  },
  adminTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
  },
  adminTabTextActive: {
    color: '#FFFFFF',
  },
  leadershipGrid: {
    gap: 16,
    marginBottom: 24,
  },
  leaderCard: {
    flexDirection: 'row',
    gap: 20,
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  leaderCardMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  leaderPhotoWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#2E8B57',
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderPhoto: {
    width: 112,
    height: 112,
  },
  leaderPhotoPlaceholder: {
    width: 112,
    height: 112,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  leaderPlaceholderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#14462E',
  },
  leaderInfo: {
    flex: 1,
    gap: 5,
  },
  leaderRole: {
    fontSize: 12,
    fontWeight: '800',
    color: '#D97706',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  leaderName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  leaderQuals: {
    fontSize: 13,
    fontWeight: '600',
    color: '#14462E',
  },
  leaderBio: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#475569',
    marginTop: 2,
  },
  leaderContactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 6,
  },
  leaderContactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  leaderContactText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
});

