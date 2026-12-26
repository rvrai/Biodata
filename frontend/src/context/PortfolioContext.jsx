import React, { createContext, useContext, useState, useEffect } from 'react';
import {withPublicFallbackMetadata} from '../components/organisms/projectRoleMetadata.mjs';
import {isRecoveryLocation} from '../lib/passwordRecovery.mjs';

const PortfolioContext = createContext();

export const usePortfolio = () => useContext(PortfolioContext);

const LOCAL_DATA = {
  profile: {
    name: "Raj Vaibhav Rai",
    title: "Senior Android Developer",
    bio: "Senior software developer with 7+ years of Android experience in Kotlin and Java. Built and shipped mobile applications for field sales, commerce and parental controls. Led cross-platform feature integrations and mentored junior Android developers.",
    location: "Noida, INDIA",
    phone: "+91-8423914735",
    email: "rvrai1998@gmail.com",
    github: "github.com/rvrai",
    linkedin: "linkedin.com/in/rvrai",
    portfolio: "rajvaibhavrai.in"
  },
  site_config: { enable_particles: true },
  sections: [
    { id: 1, section_type: 'hero', is_visible: true, name: 'Hero' },
    { id: 2, section_type: 'about', is_visible: true, name: 'About' },
    { id: 3, section_type: 'experience', is_visible: true, name: 'Experience' },
    { id: 4, section_type: 'skills', is_visible: true, name: 'Skills' },
    { id: 5, section_type: 'projects', is_visible: true, name: 'Projects' },
    { id: 6, section_type: 'education', is_visible: true, name: 'Education' },
    { id: 7, section_type: 'contact', is_visible: true, name: 'Contact' },
    { id: 8, section_type: 'footer', is_visible: true, name: 'Footer' }
  ],
  skills: [
    { id: 1, name: "Java", category: "Core" },
    { id: 2, name: "Kotlin", category: "Core" },
    { id: 3, name: "Jetpack Compose", category: "Android" },
    { id: 4, name: "Material Design", category: "Android" },
    { id: 5, name: "MVVM", category: "Architecture" },
    { id: 6, name: "Solid Principles", category: "Architecture" },
    { id: 7, name: "Clean Architecture", category: "Architecture" },
    { id: 8, name: "Coroutines", category: "Concurrency" },
    { id: 9, name: "Flow", category: "Concurrency" },
    { id: 10, name: "Dagger / Hilt", category: "DI" },
    { id: 11, name: "Rest API Integration", category: "Networking" },
    { id: 12, name: "Retrofit", category: "Networking" },
    { id: 13, name: "Room", category: "Database" },
    { id: 14, name: "DataStore", category: "Database" },
    { id: 15, name: "Firebase", category: "Cloud" },
    { id: 16, name: "GIT / Github", category: "Tools" },
    { id: 17, name: "JIRA / Figma", category: "Tools" },
    { id: 18, name: "Agile / Scrum", category: "Workflow" },
    { id: 19, name: "Android SDK", category: "Android" },
    { id: 20, name: "Android Jetpack", category: "Android" },
    { id: 21, name: "Crashlytics", category: "Cloud" }
  ],
  experience: [
    {
      id: 1, role: "Senior Software Developer", company: "Rupyz Fintech Private Limited", period: "May 2024 - Present", is_current: true,
      highlights: [
        "Built and shipped six Android field-sales modules: Beat, Expense (TA/DA/Other), Location Hierarchy, Customer Module, Dynamic Forms and Cart Module.",
        "Use AI-assisted development to shorten implementation-to-release for Android features."
      ]
    },
    {
      id: 2, role: "Android Developer", company: "TechAhead Software Private Limited", period: "Apr 2023 - May 2024", is_current: false,
      highlights: [
        "Designed and shipped five Kido Protect modules: Accessibility Service, Child Protection, Screen Monitoring, App Monitoring and Time-Slab Scheduling.",
        "Built and shipped the Dolled Up social shopping app and HappyMOB business directory from scratch."
      ]
    },
    {
      id: 3, role: "Android Developer", company: "CEDCOSS Technologies Private Limited", period: "Aug 2020 - Apr 2023", is_current: false,
      highlights: [
        "Integrated payment SDKs and search services.",
        "Debugged crashes, improved application performance and mentored junior Android developers.",
        "Led cross-platform third-party feature integrations for the MageNative Shopify mobile app builder."
      ]
    },
    {
      id: 4, role: "Android Developer", company: "Coding Brains Software Solutions Private Limited", period: "Sep 2019 - Aug 2020", is_current: false,
      highlights: [
        "Designed Android interfaces, developed features and resolved defects while working directly with clients."
      ]
    }
  ],
  projects: [
    {
      id: 'offline-rupyz', name: "Rupyz", project_icon:"/project-icons/rupyz.webp", project_url:"https://play.google.com/store/apps/details?id=com.app.rupyz", role:"Lead Developer", description:"Android field-sales and mobile ordering application. Built and shipped Beat, Expense (TA/DA/Other), Location Hierarchy, Customer Module, Dynamic Forms and Cart Module.", tech_stack:["Kotlin","Java","Android","Jetpack","MVVM"], is_featured:true
    },
    {
      id: 1, name: "HappyMob", project_icon:"/project-icons/happymob.webp", project_url:"https://play.google.com/store/apps/details?id=com.app.happy_mob", description: "Built and shipped the Android directory for minority-owned businesses from scratch, including business registration, user and business profiles, directory listings and nearby business search.",
      tech_stack: ["Android", "Kotlin"], is_featured: true
    },
    {
      id: 2, name: "Kido Protect Parental Control", project_icon:"/project-icons/kido-protect.webp", project_url:"https://play.google.com/store/apps/details?id=com.kidoprotect.app", description: "Parental control app. Designed and shipped Accessibility Service, Child Protection, Screen Monitoring, App Monitoring and Time-Slab Scheduling modules.",
      tech_stack: ["Kotlin", "Jetpack", "Firebase"], is_featured: true, playstore_url: "#"
    },
    {
      id: 3, name: "DolledUp", project_url:"https://play.google.com/store/apps/details?id=com.app.dolledup", description: "Built and shipped the Android social shopping app from scratch. Integrated products into posts and stories so shoppers could purchase items directly from content.",
      tech_stack: ["Kotlin", "MVVM", "Firebase", "REST APIs"], is_featured: true, playstore_url: "#"
    },
    {
      id: 4, name: "Magenative Shopify App", project_icon:"/project-icons/magenative-shopify.webp", project_url:"https://play.google.com/store/apps/details?id=com.magenative.app", description: "Led the team responsible for third-party feature integrations in the Shopify mobile app builder. Coordinated implementation across platforms.",
      tech_stack: ["Java", "Kotlin", "APIs", "Push Notifications"], is_featured: true, playstore_url: "#"
    },
    {
      id: 5, name: "MageNative WooCommerce", project_icon: "🛒", description: "Built the Android storefront app from scratch, including dynamic pages, wishlist, cart, checkout and payment modules. Integrated multiple payment gateways to offer shoppers a choice of payment methods.",
      tech_stack: [], is_featured: false, playstore_url: "#"
    },
    {
      id: 6, name: "Classical Archive", project_url:"https://play.google.com/store/apps/details?id=com.classicalarchives", project_icon:"/project-icons/classical-archives.webp", description: "Android classical music streaming application with a catalog of recorded works and playback.",
      tech_stack: ["Android", "Streaming"], is_featured: false, playstore_url: "#"
    }
  ].map(withPublicFallbackMetadata),
  education: [
    { id: 1, degree: "Bachelor of Technology", specialization: "Computer Science and Engineering", institution: "ITM School of Management Lucknow", grade: "7.4/10", year: 2022 },
    { id: "offline-diploma", degree: "Diploma", specialization: "Computer Science", institution: "Government Polytechnic Jaunpur", year: 2018 },
    { id: 2, degree: "12th", board: "CBSE", institution: "CBSE Board", grade: "60-64.9%", year: 2015 },
    { id: 3, degree: "10th", board: "CBSE", institution: "CBSE Board", grade: "65-69.9%", year: 2013 }
  ],
  social_links: [
    { id: 1, platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com/in/rvrai" },
    { id: 2, platform: "github", label: "GitHub", url: "https://github.com/rvrai" },
    { id: 3, platform: "email", label: "rvrai1998@gmail.com", url: "mailto:rvrai1998@gmail.com" }
  ]
};

export const PortfolioProvider = ({ children }) => {
  const [data, setData] = useState(LOCAL_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // No public content fetch is needed on a password recovery callback.
    if(isRecoveryLocation(window.location)){setLoading(false);return;}
    const fetchData = async () => {
      try {
        let entries = null;
        let sections = null;
        let sectionsFresh = false;
        let skillsData = null;
        let socialData = null;
        let certificatesData = null;

        try {
          const { supabase } = await import('../lib/supabase.js');
          
          const [entriesResult, sectionsResult, skillsResult, socialResult, certsResult] = await Promise.all([
            supabase.from('content_entries').select('*').eq('approved', true).is('deleted_at', null).order('order', { ascending: true }).order('id', { ascending: true }),
            supabase.from('sections').select('*').order('order', { ascending: true }),
            supabase.from('skills').select('*').eq('is_visible', true).order('order', { ascending: true }),
            supabase.from('social_links').select('*').eq('is_visible', true).order('order', { ascending: true }),
            supabase.from('certificates').select('*').order('order', { ascending: true }),
          ]);
          
          if (entriesResult.error) throw entriesResult.error;
          if (sectionsResult.error) throw sectionsResult.error;

          entries = entriesResult.data;
          sections = sectionsResult.data;
          sectionsFresh = true;
          skillsData = skillsResult.data || [];
          socialData = socialResult.data || [];
          certificatesData = certsResult.data || [];
        } catch (dbError) {
          console.warn('Supabase fetch failed, falling back to cache file:', dbError);
          try {
            const cacheRes = await fetch('/cache/data.json');
            if (cacheRes.ok) {
              const cacheData = await cacheRes.json();
              entries = cacheData.entries;
              sections = cacheData.sections;
            } else {
              console.warn('Fallback cache file returned not ok status. Using local static data.');
            }
          } catch (cacheError) {
            console.warn('Fallback cache file fetch failed as well, using LOCAL_DATA fallback:', cacheError);
          }
        }
        
        if (Array.isArray(entries)) {
          entries = entries.filter(entry => entry.approved === true && entry.deleted_at == null);
          const newProfile = entries.find(e => e.section === 'personal_info');
          const profile = newProfile ? {
            name: newProfile.name || LOCAL_DATA.profile.name,
            title: newProfile.title || LOCAL_DATA.profile.title,
            bio: newProfile.summary || LOCAL_DATA.profile.bio,
            location: LOCAL_DATA.profile.location, 
            phone: newProfile.contact_info || LOCAL_DATA.profile.phone,
            email: newProfile.email || LOCAL_DATA.profile.email,
            linkedin: newProfile.linkedin || LOCAL_DATA.profile.linkedin,
            github: LOCAL_DATA.profile.github,
            portfolio: LOCAL_DATA.profile.portfolio
          } : LOCAL_DATA.profile;

          const experience = entries.filter(e => e.section === 'experience').map((e, index) => ({
            id: e.id || index,
            role: e.position,
            company: e.company,
            period: e.duration,
            is_current: e.duration?.toLowerCase().includes('present') || false,
            highlights: e.responsibilities ? e.responsibilities.split('\n').map(h => h.trim()).filter(h => h !== '') : []
          }));

          const projects = entries.filter(e => e.section === 'project').map((e, index) => ({
            id: e.id || index,
            project_name: e.project_name,
            project_description: e.project_description,
            project_tags: e.project_tags || [],
            project_icon: e.project_icon,
            team_size: e.team_size,
            role: e.role,
            is_featured: true,
            project_url: e.project_url || '#'
          }));

          const education = entries.filter(e => e.section === 'education').map((e, index) => ({
            id: e.id || index,
            degree: e.degree,
            specialization: e.specialization,
            institution: e.institution,
            year: e.year,
            grade: e.grade
          }));

          setData({
            ...LOCAL_DATA,
            sections: sections && sections.length > 0 ? sections : LOCAL_DATA.sections,
            sectionsFresh,
            profile,
            experience: experience.length > 0 ? experience : LOCAL_DATA.experience,
            projects,
            education: education.length > 0 ? education : LOCAL_DATA.education,
            skills: skillsData && skillsData.length > 0 ? skillsData : LOCAL_DATA.skills,
            certificates: certificatesData || [],
            social_links: socialData && socialData.length > 0 ? socialData.map(s => ({
              id: s.id, platform: s.platform, label: s.label, url: s.url
            })) : LOCAL_DATA.social_links,
          });
        }
      } catch (err) {
        console.error('Error fetching data, using LOCAL_DATA fallback:', err);
        setData(LOCAL_DATA);
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, loading, error }}>
      {children}
    </PortfolioContext.Provider>
  );
};
