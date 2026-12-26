import { createClient } from '@supabase/supabase-js';
import { createReadOnlyPreviewAuth } from './readOnlyPreviewAuth.mjs';
import { selectBackendClient } from './publicBackendConfig.mjs';
import { ReadOnlyPreviewQueryBuilder } from './readOnlyPreviewQuery.mjs';
import {withPublicFallbackMetadata} from '../components/organisms/projectRoleMetadata.mjs';
import {isRecoveryLocation,recoveryAuthOptions,createRecoverySignal} from './passwordRecovery.mjs';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Seed initial data matching database.sql
const SEED_SECTIONS = [
  { id: 1, name: 'Hero', section_type: 'hero', is_visible: true, order: 1, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 2, name: 'About', section_type: 'about', is_visible: true, order: 2, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 5, name: 'Projects', section_type: 'projects', is_visible: true, order: 3, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 3, name: 'Experience', section_type: 'experience', is_visible: true, order: 4, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 4, name: 'Skills', section_type: 'skills', is_visible: true, order: 5, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 6, name: 'Education', section_type: 'education', is_visible: true, order: 6, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 7, name: 'Contact', section_type: 'contact', is_visible: true, order: 7, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 8, name: 'Footer', section_type: 'footer', is_visible: true, order: 8, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 9, name: 'Certificates', section_type: 'certificates', is_visible: false, order: 7, created_at: "2026-05-02T10:23:08.376732+00:00" }
];

const SEED_SKILLS = [
  { id: 1, name: 'Java', category: 'Core', order: 1, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 2, name: 'Kotlin', category: 'Core', order: 2, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 3, name: 'Jetpack Compose', category: 'Android', order: 3, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 4, name: 'Material Design', category: 'Android', order: 4, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 5, name: 'MVVM', category: 'Architecture', order: 5, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 6, name: 'Solid Principles', category: 'Architecture', order: 6, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 7, name: 'Clean Architecture', category: 'Architecture', order: 7, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 8, name: 'Coroutines', category: 'Concurrency', order: 8, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 9, name: 'Flow', category: 'Concurrency', order: 9, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 10, name: 'Dagger / Hilt', category: 'DI', order: 10, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 11, name: 'Rest API Integration', category: 'Networking', order: 11, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 12, name: 'Retrofit', category: 'Networking', order: 12, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 13, name: 'Room', category: 'Database', order: 13, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 14, name: 'DataStore', category: 'Database', order: 14, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 15, name: 'Firebase', category: 'Cloud', order: 15, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 16, name: 'GIT / Github', category: 'Tools', order: 16, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 17, name: 'JIRA / Figma', category: 'Tools', order: 17, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 18, name: 'Agile / Scrum', category: 'Workflow', order: 18, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 19, name: 'Android SDK', category: 'Android', order: 19, is_visible: true },
  { id: 20, name: 'Android Jetpack', category: 'Android', order: 20, is_visible: true },
  { id: 21, name: 'Crashlytics', category: 'Cloud', order: 21, is_visible: true }
];

const SEED_SOCIAL_LINKS = [
  { id: 1, platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/rvrai', is_visible: true, order: 1, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 2, platform: 'github', label: 'GitHub', url: 'https://github.com/rvrai', is_visible: true, order: 2, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 3, platform: 'email', label: 'rvrai1998@gmail.com', url: 'mailto:rvrai1998@gmail.com', is_visible: true, order: 3, created_at: "2026-05-02T10:23:08.376732+00:00" }
];

const SEED_HERO_CONFIG = [
  {
    id: 1,
    greeting: "Hello! I'm",
    subtitle: "A passionate Senior Android Developer",
    tagline: "Building scalable, high-performance mobile applications using modern Android architecture and practices.",
    cta_text: "Download Resume",
    cta_link: "/Raj_Vaibhav_Rai_Android.pdf",
    updated_at: "2026-05-22T06:32:52Z"
  }
];

const SEED_HERO_SLIDER_TITLES = [
  { id: 1, title: 'ANDROID', order: 1, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 2, title: 'PROGRAMMER', order: 2, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 3, title: 'DEVELOPER', order: 3, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 4, title: 'ENGINEER', order: 4, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" }
];

const SEED_HERO_BUBBLES = [
  { id: 1, label: 'Kotlin', icon: 'Kt', color: '#7F52FF', pos_x: '-300px', pos_y: '-200px', is_visible: true, order: 1, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 2, label: 'Android', icon: '🤖', color: '#3DDC84', pos_x: '280px', pos_y: '-280px', is_visible: true, order: 2, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 3, label: 'Jetpack', icon: '📦', color: '#4285F4', pos_x: '-380px', pos_y: '60px', is_visible: true, order: 3, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 4, label: 'Firebase', icon: '🔥', color: '#FFCA28', pos_x: '400px', pos_y: '-40px', is_visible: true, order: 4, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 5, label: 'Java', icon: '☕', color: '#f89820', pos_x: '-300px', pos_y: '250px', is_visible: true, order: 5, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 6, label: 'Room DB', icon: '🗄️', color: '#00B0FF', pos_x: '310px', pos_y: '230px', is_visible: true, order: 6, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 7, label: 'Hilt/Dagger', icon: '🗡️', color: '#D81B60', pos_x: '-130px', pos_y: '360px', is_visible: true, order: 7, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 8, label: 'Figma', icon: '🎨', color: '#F24E1E', pos_x: '150px', pos_y: '380px', is_visible: true, order: 8, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 9, label: 'Git', icon: '◆', color: '#f34f29', pos_x: '0px', pos_y: '480px', is_visible: true, order: 9, created_at: "2026-05-02T10:23:08.376732+00:00" }
];

const SEED_CONTENT_ENTRIES = [
  {
    id: 'offline-entry-1',
    section: 'personal_info',
    locale: 'en',
    name: 'Raj Vaibhav Rai',
    title: 'Senior Android Developer',
    contact_info: '+91-8423914735',
    email: 'rvrai1998@gmail.com',
    linkedin: 'linkedin.com/in/rvrai',
    summary: "Senior software developer with 7+ years of Android experience in Kotlin and Java. Built and shipped mobile applications for field sales, commerce and parental controls. Led cross-platform feature integrations and mentored junior Android developers.",
    skills: ['Java','Kotlin','Jetpack Compose','Material Design','MVVM','Solid Principles','Clean Architecture','Coroutines','Flow','Dagger / Hilt','Rest API Integration','Retrofit','Room','DataStore','Firebase','GIT / Github','JIRA / Figma','Agile / Scrum','Android SDK','Android Jetpack','Crashlytics'],
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-2',
    section: 'experience',
    locale: 'en',
    company: "Rupyz Fintech Private Limited",
    position: "Senior Software Developer",
    duration: 'May 2024 - Present',
    responsibilities: "Built and shipped six Android field-sales modules: Beat, Expense (TA/DA/Other), Location Hierarchy, Customer Module, Dynamic Forms and Cart Module.\nUse AI-assisted development to shorten implementation-to-release for Android features.",
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-3',
    section: 'experience',
    locale: 'en',
    company: "TechAhead Software Private Limited",
    position: "Android Developer",
    duration: 'Apr 2023 - May 2024',
    responsibilities: "Designed and shipped five Kido Protect modules: Accessibility Service, Child Protection, Screen Monitoring, App Monitoring and Time-Slab Scheduling.\nBuilt and shipped the Dolled Up social shopping app and HappyMOB business directory from scratch.",
    approved: true,
    order: 1,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-4',
    section: 'experience',
    locale: 'en',
    company: "CEDCOSS Technologies Private Limited",
    position: "Android Developer",
    duration: 'Aug 2020 - Apr 2023',
    responsibilities: "Integrated payment SDKs and search services.\nDebugged crashes, improved application performance and mentored junior Android developers.\nLed cross-platform third-party feature integrations for the MageNative Shopify mobile app builder.",
    approved: true,
    order: 2,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-5',
    section: 'experience',
    locale: 'en',
    company: "Coding Brains Software Solutions Private Limited",
    position: "Android Developer",
    duration: 'Sep 2019 - Aug 2020',
    responsibilities: "Designed Android interfaces, developed features and resolved defects while working directly with clients.",
    approved: true,
    order: 3,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-6',
    section: 'education',
    locale: 'en',
    degree: 'Bachelor of Technology',
    specialization: 'Computer Science and Engineering',
    institution: 'ITM School of Management Lucknow',
    year: 2022,
    grade: '7.4/10',
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-diploma',
    section: 'education',
    locale: 'en',
    degree: 'Diploma',
    specialization: 'Computer Science',
    institution: 'Government Polytechnic Jaunpur',
    year: 2018,
    approved: true,
    order: 0.5,
  },
  {
    id: 'offline-entry-7',
    section: 'education',
    locale: 'en',
    degree: '12th',
    institution: 'CBSE Board',
    year: 2015,
    grade: '60-64.9%',
    approved: true,
    order: 1,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-8',
    section: 'education',
    locale: 'en',
    degree: '10th',
    institution: 'CBSE Board',
    year: 2013,
    grade: '65-69.9%',
    approved: true,
    order: 2,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    // Static public fallback only; this identifier is intentionally not a remote row ID.
    id: 'offline-rupyz', section: 'project', locale: 'en', project_name: 'Rupyz',
    project_description: 'Android field-sales and mobile ordering application. Built and shipped Beat, Expense (TA/DA/Other), Location Hierarchy, Customer Module, Dynamic Forms and Cart Module.',
    project_url: 'https://play.google.com/store/apps/details?id=com.app.rupyz',
    project_icon: '/project-icons/rupyz.webp', project_tags: ['Kotlin','Java','Android','Jetpack','MVVM'], role: 'Lead Developer',
    approved: true, order: -1,
  },
  {
    id: 'offline-entry-9',
    section: 'project',
    locale: 'en',
    project_name: 'HappyMob',
    project_description: "Built and shipped the Android directory for minority-owned businesses from scratch, including business registration, user and business profiles, directory listings and nearby business search.",
    project_url: "https://play.google.com/store/apps/details?id=com.app.happy_mob",
    project_icon: "/project-icons/happymob.webp",
    project_tags: ['Android','Kotlin'],
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-10',
    section: 'project',
    locale: 'en',
    project_name: 'Kido Protect Parental Control',
    project_description: "Parental control app. Designed and shipped Accessibility Service, Child Protection, Screen Monitoring, App Monitoring and Time-Slab Scheduling modules.",
    project_url: "https://play.google.com/store/apps/details?id=com.kidoprotect.app",
    project_icon: "/project-icons/kido-protect.webp",
    project_tags: ['Kotlin','Jetpack','Firebase'],
    approved: true,
    order: 1,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-11',
    section: 'project',
    locale: 'en',
    project_name: 'DolledUp',
    project_description: "Built and shipped the Android social shopping app from scratch. Integrated products into posts and stories so shoppers could purchase items directly from content.",
    project_url: "https://play.google.com/store/apps/details?id=com.app.dolledup",
    project_tags: ['Kotlin','MVVM','Firebase','REST APIs'],
    approved: true,
    order: 2,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-12',
    section: 'project',
    locale: 'en',
    project_name: 'Magenative Shopify App',
    project_description: "Led the team responsible for third-party feature integrations in the Shopify mobile app builder. Coordinated implementation across platforms.",
    project_url: "https://play.google.com/store/apps/details?id=com.magenative.app",
    project_icon: "/project-icons/magenative-shopify.webp",
    project_tags: ['Java','Kotlin','APIs','Push Notifications'],
    approved: true,
    order: 3,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-13',
    section: 'project',
    locale: 'en',
    project_name: 'MageNative WooCommerce',
    project_icon: '🛒',
    project_description: 'Built the Android storefront app from scratch, including dynamic pages, wishlist, cart, checkout and payment modules. Integrated multiple payment gateways to offer shoppers a choice of payment methods.',
    project_url: '#',
    project_tags: [],
    approved: true,
    order: 4,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-14',
    section: 'project',
    locale: 'en',
    project_name: 'Classical Archive',
    project_description: "Android classical music streaming application with a catalog of recorded works and playback.",
    project_url: "https://play.google.com/store/apps/details?id=com.classicalarchives",
    project_icon: "/project-icons/classical-archives.webp",
    project_tags: ['Android','Streaming'],
    approved: true,
    order: 5,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  }
].map(entry=>entry.section==='project'?withPublicFallbackMetadata(entry):entry);

const SEED_ABOUT_CONFIG = [{
  id: 1,
  location: 'Noida, INDIA',
  tagline: 'Who I Am',
  bio: '',
  years_exp: '7+',
  apps_shipped: '—',
  downloads: '—',
  focus_area: 'Android · Kotlin',
  pillars: [
    { title: 'Growth', desc: 'Constant learning and exploring new paradigms.' },
    { title: 'Focus', desc: 'Deep work on efficiency and precision in every layer built.' },
    { title: 'Craft', desc: 'Discipline and dedication in every single line of code.' }
  ],
  updated_at: '2026-05-02T10:23:08.376732+00:00'
}];

class ReadOnlyPreviewClient {
  constructor() {
    this.auth = createReadOnlyPreviewAuth();
    // Public, read-only preview content only. Avoid synchronous localStorage
    // writes/JSON parse during startup and never simulate an admin session.
    this.tables = Object.freeze({
      sections: SEED_SECTIONS, skills: SEED_SKILLS, social_links: SEED_SOCIAL_LINKS,
      hero_config: SEED_HERO_CONFIG, hero_slider_titles: SEED_HERO_SLIDER_TITLES,
      hero_bubbles: SEED_HERO_BUBBLES, content_entries: SEED_CONTENT_ENTRIES,
      certificates: [], about_config: SEED_ABOUT_CONFIG,
    });
  }
  getTableData(tableName) { return this.tables[tableName] || []; }
  from(tableName) { return new ReadOnlyPreviewQueryBuilder(tableName, this); }
}

// Only public browser credentials can be supplied to a real provider. Invalid,
// absent or intentionally disconnected configuration stays anonymous/read-only.
export const recoveryMode=typeof window!=='undefined'&&isRecoveryLocation(window.location);
let recoverySignalInstance=null;
export const supabase = selectBackendClient({
  url: supabaseUrl, key: supabaseAnonKey,
  readOnly: import.meta.env.VITE_USE_LOCAL_MOCK === 'true',
}, { createReal: (url,key)=>{
  if(!recoveryMode)return createClient(url,key);
  const client=createClient(url,key,{auth:recoveryAuthOptions()});
  recoverySignalInstance=createRecoverySignal(client);
  return client;
}, createPreview: () => new ReadOnlyPreviewClient() });
export const recoverySignal=recoverySignalInstance;
