import { createClient } from '@supabase/supabase-js';
import { createReadOnlyPreviewAuth } from './readOnlyPreviewAuth.mjs';
import { selectBackendClient } from './publicBackendConfig.mjs';
import { ReadOnlyPreviewQueryBuilder } from './readOnlyPreviewQuery.mjs';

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
  { id: 8, name: 'Coroutine', category: 'Concurrency', order: 8, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 9, name: 'Flow', category: 'Concurrency', order: 9, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 10, name: 'Dagger / Hilt', category: 'DI', order: 10, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 11, name: 'Rest API Integration', category: 'Networking', order: 11, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 12, name: 'Retrofit', category: 'Networking', order: 12, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 13, name: 'Room', category: 'Database', order: 13, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 14, name: 'DataStore', category: 'Database', order: 14, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 15, name: 'Firebase', category: 'Cloud', order: 15, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 16, name: 'GIT / Github', category: 'Tools', order: 16, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 17, name: 'JIRA / Figma', category: 'Tools', order: 17, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" },
  { id: 18, name: 'Agile / Scrum', category: 'Workflow', order: 18, is_visible: true, created_at: "2026-05-02T10:23:08.376732+00:00" }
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
    summary: 'Senior Android Developer with 5+ years of experience building scalable, high-performance mobile applications using Kotlin and Java. Expertise in MVVM, Clean Architecture, Coroutines, Flow, Jetpack, Room, Hilt, Firebase, REST APIs, and modern Android development practices.',
    skills: ['Java','Kotlin','Jetpack Compose','Material Design','MVVM','Solid Principles','Clean Architecture','Coroutine','Flow','Dagger / Hilt','Rest API Integration','Retrofit','Room','DataStore','Firebase','GIT / Github','JIRA / Figma','Agile / Scrum'],
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-2',
    section: 'experience',
    locale: 'en',
    company: 'Rupyz Fintech Private Limited',
    position: 'Software Developer',
    duration: 'May 2024 - Present',
    responsibilities: 'Developed and maintained scalable Android applications using Kotlin and Java.\nImplemented MVVM architecture with Room, Hilt, Coroutines, and Flow.\nImproved performance, stability, and feature scalability across product modules.\nCollaborated with product, design, and QA teams in agile delivery cycles.',
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-3',
    section: 'experience',
    locale: 'en',
    company: 'Techahead Software Private Limited',
    position: 'Android Developer',
    duration: 'Apr 2023 - May 2024',
    responsibilities: 'Built advanced Android features improving user engagement and app performance.\nWorked on modern Android components including DataStore and Flow.\nContributed to scalable architecture and optimized code quality.\nCoordinated with cross-functional teams for production releases.',
    approved: true,
    order: 1,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-4',
    section: 'experience',
    locale: 'en',
    company: 'CEDCOSS Technologies Private Limited',
    position: 'Android Developer',
    duration: 'Aug 2020 - Apr 2023',
    responsibilities: 'Led Android development using MVVM, Room, Firebase, Dagger/Hilt, and Jetpack.\nIntegrated payment SDKs, search capabilities, and third-party services.\nImproved application stability through debugging and optimization.\nMentored junior developers and contributed to architectural decisions.',
    approved: true,
    order: 2,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-5',
    section: 'experience',
    locale: 'en',
    company: 'Coding Brains',
    position: 'Android Developer',
    duration: 'Sep 2019 - Aug 2020',
    responsibilities: 'Experienced in bug fixing, optimization, and new feature development.\nCapable of end-to-end app creation, including UI/UX design.\nAdept at client communication for delivering desired app functionality.',
    approved: true,
    order: 3,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  },
  {
    id: 'offline-entry-6',
    section: 'education',
    locale: 'en',
    degree: 'B.Tech/B.E.',
    institution: 'ITM School of Management Lucknow',
    year: 2022,
    grade: '7.4/10',
    approved: true,
    order: 0,
    created_at: "2026-05-02T09:58:39.754812+00:00"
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
    project_description: 'Mobile ordering and field-sales application.',
    project_url: 'https://play.google.com/store/apps/details?id=com.app.rupyz',
    project_icon: '/project-icons/rupyz.webp', project_tags: ['Android','Kotlin'], role: 'Lead Developer',
    approved: true, order: -1,
  },
  {
    id: 'offline-entry-9',
    section: 'project',
    locale: 'en',
    project_name: 'HappyMob',
    project_description: "Business directory for discovering and registering local businesses.",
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
    project_description: "Parental control app for managing screen time and app usage.",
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
    project_description: "Social shopping application connecting content and shopping.",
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
    project_description: "Mobile commerce app builder for Shopify stores.",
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
    project_name: 'WooCommerce mobile development',
    project_description: 'Commerce application development. Public project link not verified.',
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
  },
  {
    id: 'offline-entry-15',
    section: 'project',
    locale: 'en',
    project_name: 'Government software',
    project_description: "Not publicly available.",
    project_tags: [],
    approved: true,
    order: 6,
    created_at: "2026-05-02T09:58:39.754812+00:00"
  }
];

const SEED_ABOUT_CONFIG = [{
  id: 1,
  location: 'Noida, INDIA',
  tagline: 'Who I Am',
  bio: '',
  years_exp: '5+',
  apps_shipped: '8+',
  downloads: '1M+',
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
export const supabase = selectBackendClient({
  url: supabaseUrl, key: supabaseAnonKey,
  readOnly: import.meta.env.VITE_USE_LOCAL_MOCK === 'true',
}, { createReal: createClient, createPreview: () => new ReadOnlyPreviewClient() });
