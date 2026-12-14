import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  Linking, 
  useWindowDimensions 
} from 'react-native';
import { MessageCircle } from 'lucide-react';

import TopBar from './components/TopBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import StatsBar from './components/StatsBar';
import RegulatoryRibbon from './components/RegulatoryRibbon';
import CoursesSection from './components/CoursesSection';
import WhyTrainSection from './components/WhyTrainSection';
import CampusShowcaseSection from './components/CampusShowcaseSection';
import NoticesSection from './components/NoticesSection';
import AdmissionsCTASection from './components/AdmissionsCTASection';
import FooterSection from './components/FooterSection';
import NoticeModal from './components/NoticeModal';
import CourseInquiryModal from './components/courses/CourseInquiryModal';
import ScrollReveal from './components/common/ScrollReveal';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import DownloadsPage from './pages/DownloadsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import StaffPortalPage from './pages/StaffPortalPage';

import { noticesData } from './data/noticesData';
import { useBranding } from './context/BrandingContext';

export const pagePaths = {
  home: '/',
  about: '/about/',
  courses: '/courses/',
  downloads: '/downloads/',
  contact: '/contact/',
  'staff-portal': '/staff-portal/',
};

export const pageSeo = {
  home: {
    title: 'Loima Technical and Vocational College | Best TVET in Turkana, North Rift & Kenya',
    description: 'Loima Technical and Vocational College (Loima TVC) — a premier, top-ranked public TVET institution in Turkana County, the North Rift, and Kenya. Accredited TVET CDACC CBET training in Community Health, Engineering, ICT, Agriculture, and Hospitality.',
  },
  about: {
    title: 'About Loima TVC | Leading TVET Institution in Turkana & North Rift, Kenya',
    description: 'Discover why Loima TVC is a flagship TVET institution in Turkana, the North Rift, and Kenya—featuring modern workshops, TVETA accreditation, TVET CDACC CBET assessment, and dedicated leadership in Lorugum.',
  },
  courses: {
    title: 'TVET CDACC & CBET Courses | Community Health, Engineering & ICT — Loima TVC',
    description: 'Enroll in career-ready TVET CDACC CBET Diploma, Certificate, and Artisan courses at one of the best TVET colleges in Turkana, North Rift, and Kenya—including Community Health, Electrical & Solar, Automotive, Building, ICT, Agriculture, and Hospitality.',
  },
  downloads: {
    title: 'Downloads & Admission Documents | Loima TVC — Turkana, North Rift, Kenya',
    description: 'Download official admission forms, Ministry of Education fee structures, and TVET CDACC assessment calendars from Loima Technical and Vocational College.',
  },
  contact: {
    title: 'Contact & Admissions | Loima TVC — Turkana County, North Rift, Kenya',
    description: 'Contact Loima TVC Admissions (+254 746 525 252) to join one of the best TVET institutions in Turkana, North Rift, and Kenya. Located in Lorugum, Turkana County.',
  },
  'staff-portal': {
    title: 'Staff & Management Portal | Loima Technical and Vocational College',
    description: 'Authorized Loima TVC Staff & Management Portal for updating leadership profiles, CBET courses, downloads, and institutional announcements.',
  },
};

const getCourseSlugFromPath = (pathname) => {
  const match = (pathname || '').match(/^\/courses\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
};

const getPageFromPath = (pathname) => {
  if (getCourseSlugFromPath(pathname)) return 'course-detail';
  return Object.keys(pagePaths).find((page) => pagePaths[page] === pathname.replace(/\/?$/, '/')) || 'home';
};

export default function App({ initialPage } = {}) {
  const { width } = useWindowDimensions();
  const { helplinePhone, whatsappNumber } = useBranding();
  const rawWhatsApp = (whatsappNumber || helplinePhone || '+254746525252').replace(/[^0-9]/g, '');

  // Active page route: 'home' | 'about' | 'courses' | 'downloads' | 'contact'
  const [currentPage, setCurrentPage] = useState(() => (
    initialPage || (typeof window !== 'undefined' ? getPageFromPath(window.location.pathname) : 'home')
  ));

  // Selected option for About Page
  const [selectedAboutOptionId, setSelectedAboutOptionId] = useState('our-history');

  // Selected course for CourseDetailPage
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState(() => (
    typeof window !== 'undefined' ? getCourseSlugFromPath(window.location.pathname) : null
  ));

  const [selectedNotice, setSelectedNotice] = useState(null);
  const [noticeModalVisible, setNoticeModalVisible] = useState(false);

  const [inquiryCourse, setInquiryCourse] = useState(null);
  const [inquiryModalVisible, setInquiryModalVisible] = useState(false);

  const scrollViewRef = useRef(null);

  const navigateToPage = (page) => {
    const path = pagePaths[page];
    if (!path) return;

    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPage(page);
  };

  useEffect(() => {
    const handlePopState = () => {
      const slug = getCourseSlugFromPath(window.location.pathname);
      if (slug) {
        setSelectedCourseSlug(slug);
        setCurrentPage('course-detail');
      } else {
        setCurrentPage(getPageFromPath(window.location.pathname));
      }
      window.scrollTo({ top: 0 });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (currentPage === 'course-detail') return;
    const seo = pageSeo[currentPage] || pageSeo.home;
    const canonicalUrl = `https://loima-tvc.ac.ke${pagePaths[currentPage] || '/'}`;
    document.title = seo.title;

    const setMeta = (selector, attribute, value, content) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, value);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'Loima Technical and Vocational College',
      alternateName: 'Loima TVC',
      url: 'https://loima-tvc.ac.ke/',
      logo: 'https://loima-tvc.ac.ke/logo.png',
      telephone: '+254746525252',
      email: 'info@loima-tvc.ac.ke',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Lorugum',
        addressRegion: 'Turkana County',
        addressCountry: 'KE',
      },
    };
    let structuredDataScript = document.getElementById('institution-structured-data');
    if (!structuredDataScript) {
      structuredDataScript = document.createElement('script');
      structuredDataScript.id = 'institution-structured-data';
      structuredDataScript.type = 'application/ld+json';
      document.head.appendChild(structuredDataScript);
    }
    structuredDataScript.textContent = JSON.stringify(structuredData);
  }, [currentPage]);

  const scrollToTop = () => {
    if (scrollViewRef.current && scrollViewRef.current.scrollTo) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (sectionId) => {
    if (typeof document !== 'undefined') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleNavigate = (navId, extraId) => {
    if (pagePaths[navId]) {
      navigateToPage(navId);
      if (navId === 'about' && extraId) {
        setSelectedAboutOptionId(extraId);
      }
      scrollToTop();
    }
  };

  const handleOpenInquiry = () => {
    if (currentPage !== 'home') {
      navigateToPage('home');
      setTimeout(() => scrollToSection('admissions-section'), 120);
    } else {
      scrollToSection('admissions-section');
    }
  };

  const handleOpenCoursePage = (course) => {
    const slug = course?.slug || course?.id;
    if (!slug) return;
    setSelectedCourse(course);
    setSelectedCourseSlug(slug);
    const targetPath = `/courses/${slug}/`;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPage('course-detail');
    scrollToTop();
  };

  const handleApplyCourse = (course) => {
    if (course) {
      setInquiryCourse(course);
      setInquiryModalVisible(true);
      return;
    }
    if (currentPage !== 'home') {
      navigateToPage('home');
      setTimeout(() => scrollToSection('admissions-section'), 120);
    } else {
      scrollToSection('admissions-section');
    }
  };

  const handleOpenNotice = (noticeOrId) => {
    if (typeof noticeOrId === 'string') {
      const found = noticesData.find((n) => n.id === noticeOrId);
      setSelectedNotice(found || noticesData[0]);
    } else {
      setSelectedNotice(noticeOrId);
    }
    setNoticeModalVisible(true);
  };

  const handleDownloadDoc = (doc) => {
    handleOpenNotice('notice-2');
  };

  const handleBookVisit = () => {
    Linking.openURL(`https://wa.me/${rawWhatsApp}?text=Hello%20Loima%20TVC,%20I%20would%20like%20to%20book%20a%20guided%20campus%20visit`);
  };

  const handleFloatingWhatsApp = () => {
    Linking.openURL(`https://wa.me/${rawWhatsApp}?text=Hello%20Loima%20TVC%20Admissions,%20I%20have%20an%20enquiry`);
  };

  return (
    <View style={styles.rootContainer}>
      {/* 1. Top Announcement / Helpline Bar */}
      <TopBar onOpenInquiry={handleOpenInquiry} />

      {/* 2. Main Navigation Bar with About Us & Courses Mega-Menus */}
      <Navbar 
        currentPage={currentPage === 'course-detail' ? 'courses' : currentPage}
        onNavigate={handleNavigate} 
        onOpenInquiry={handleOpenInquiry} 
        onSelectCourse={handleOpenCoursePage}
      />

      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollArea} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Render page based on currentPage */}
        {currentPage === 'home' && (
          <>
            {/* Hero Section (staggered entrance internally) */}
            <HeroSection 
              onExploreCourses={() => {
                navigateToPage('courses');
                scrollToTop();
              }}
              onApplyNow={handleOpenInquiry}
            />

            {/* Key Metrics & Stats Bar (staggered cards internally) */}
            <StatsBar />

            {/* Accredited Regulatory Ribbon */}
            <ScrollReveal animation="fade-up" delay={50} duration={600}>
              <RegulatoryRibbon />
            </ScrollReveal>

            {/* Featured Programme Categories (staggered cards internally) */}
            <CoursesSection 
              onSelectCourse={handleOpenCoursePage}
              onApplyCourse={handleApplyCourse}
              onViewAllCourses={() => {
                navigateToPage('courses');
                scrollToTop();
              }}
            />

            {/* Institutional Advantages: Why Train with Loima TVC (staggered feature cards internally) */}
            <WhyTrainSection onInquire={handleOpenInquiry} />

            {/* Campus Life & Workshop Showcase (staggered cards internally) */}
            <CampusShowcaseSection 
              onBookVisit={handleBookVisit}
              onViewWorkshops={() => {
                navigateToPage('courses');
                scrollToTop();
              }}
            />

            {/* Academic Registry Notices & Circulars (staggered cards internally) */}
            <NoticesSection onOpenNotice={handleOpenNotice} />

            {/* Ready to Build Career CTA Section */}
            <ScrollReveal animation="fade-up" delay={60} duration={700}>
              <AdmissionsCTASection onApplySuccess={handleOpenInquiry} />
            </ScrollReveal>
          </>
        )}

        {currentPage === 'about' && (
          <AboutPage 
            initialOptionId={selectedAboutOptionId}
            onNavigate={handleNavigate}
            onOpenInquiry={handleOpenInquiry}
          />
        )}

        {currentPage === 'courses' && (
          <CoursesPage 
            onViewCourseDetails={handleOpenCoursePage}
            onApplyCourse={handleApplyCourse}
            onStartApplication={handleOpenInquiry}
          />
        )}

        {currentPage === 'course-detail' && (
          <CourseDetailPage
            courseSlug={selectedCourseSlug}
            initialCourse={selectedCourse}
            onBackToCourses={() => {
              navigateToPage('courses');
              scrollToTop();
            }}
            onSelectCourse={handleOpenCoursePage}
            onApplyCourse={handleApplyCourse}
          />
        )}

        {currentPage === 'downloads' && (
          <DownloadsPage
            onDownloadDoc={handleDownloadDoc}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage 
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'staff-portal' && (
          <StaffPortalPage />
        )}

        {/* Footer & Regulatory Sub-footer */}
        <FooterSection 
          onNavigate={handleNavigate}
          onOpenInquiry={handleOpenInquiry}
          onOpenNotice={handleOpenNotice}
        />
      </ScrollView>

      {/* Floating WhatsApp Action Pill */}
      <TouchableOpacity 
        style={styles.floatingWhatsApp}
        onPress={handleFloatingWhatsApp}
        activeOpacity={0.85}
        className="tvet-fab-whatsapp"
        dataSet={{ class: 'tvet-fab-whatsapp' }}
        accessibilityLabel="Chat with Loima TVC Admissions on WhatsApp"
        accessibilityRole="button"
      >
        <MessageCircle size={22} color="#ffffff" />
      </TouchableOpacity>

      {/* Interactive Notice Circular Modal */}
      <NoticeModal 
        visible={noticeModalVisible}
        notice={selectedNotice}
        onClose={() => setNoticeModalVisible(false)}
      />

      {/* Universal Course Apply / Enquire Modal */}
      <CourseInquiryModal
        visible={inquiryModalVisible}
        course={inquiryCourse}
        onClose={() => setInquiryModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    minHeight: '100%',
    width: '100%',
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  scrollArea: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
  },
  floatingWhatsApp: {
    position: 'fixed',
    bottom: 24,
    right: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2E8B57',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
    cursor: 'pointer',
  },
});
