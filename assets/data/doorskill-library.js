import { TECH_COURSES } from './library-tech.js';
import { CREATIVE_COURSES } from './library-creative.js';
import { GROWTH_COURSES } from './library-growth.js';

export const LIBRARY_SKILLS = [
  { id: 'ai-engineering', name: 'AI & AI Engineering', icon: '🤖', categoryId: 'ai-engineering', description: 'AI fundamentals, generative AI, ChatGPT, Gemini, prompt engineering, AI automation, AI agents, and APIs.' },
  { id: 'web-development', name: 'Web Development', icon: '🌐', categoryId: 'web-development', description: 'HTML, CSS, JavaScript, responsive design, Git, GitHub, React, backend APIs, databases, and deployment.' },
  { id: 'python-programming', name: 'Python Programming', icon: '🐍', categoryId: 'python-programming', description: 'Python fundamentals, variables, conditions, loops, functions, data structures, OOP, automation, and APIs.' },
  { id: 'graphic-design', name: 'Graphic Design', icon: '🎨', categoryId: 'graphic-design', description: 'Design fundamentals, typography, colors, layouts, Canva, GIMP/Photoshop, Inkscape/Illustrator, and branding.' },
  { id: 'ui-ux-design', name: 'UI/UX Design', icon: '📐', categoryId: 'ui-ux-design', description: 'UX fundamentals, user research, wireframes, Figma, prototypes, design systems, and usability testing.' },
  { id: 'digital-marketing', name: 'Digital Marketing', icon: '📣', categoryId: 'digital-marketing', description: 'Marketing fundamentals, SEO, keyword research, content, social media, Google Ads, analytics, and email.' },
  { id: 'freelancing', name: 'Freelancing & Online Earning', icon: '💼', categoryId: 'freelancing', description: 'Freelancing fundamentals, Fiverr, Upwork, portfolios, proposals, client communication, pricing, and remote work.' },
  { id: 'video-editing', name: 'Video Editing', icon: '🎬', categoryId: 'video-editing', description: 'Storytelling, cuts, transitions, audio, subtitles, CapCut, OpenShot/Premiere Pro, color correction, and shorts.' },
  { id: 'business-entrepreneurship', name: 'Business & Entrepreneurship', icon: '🚀', categoryId: 'business-entrepreneurship', description: 'Business planning, market research, customer acquisition, sales, branding, budgeting, and growth.' },
  { id: 'english-communication', name: 'English & Communication', icon: '🗣️', categoryId: 'english-communication', description: 'Grammar, vocabulary, speaking, listening, pronunciation, writing, presentations, and interviews.' }
];

export const LIBRARY_COURSES = [
  ...TECH_COURSES,
  ...CREATIVE_COURSES,
  ...GROWTH_COURSES
];

export const LIBRARY_SOURCES = [
  { repo: 'ashleymcnamara/learn_to_code', url: 'https://github.com/ashleymcnamara/learn_to_code', accessible: true, license: 'No root LICENSE (Curated links only)', skills: ['ai-engineering', 'freelancing'], importMode: 'links_only' },
  { repo: 'microsoft/ai-agents-for-beginners', url: 'https://github.com/microsoft/ai-agents-for-beginners', accessible: true, license: 'MIT', skills: ['ai-engineering'], importMode: 'adapted_curriculum' },
  { repo: 'dair-ai/Prompt-Engineering-Guide', url: 'https://github.com/dair-ai/Prompt-Engineering-Guide', accessible: true, license: 'MIT', skills: ['ai-engineering'], importMode: 'adapted_curriculum' },
  { repo: 'freeCodeCamp/freeCodeCamp', url: 'https://github.com/freeCodeCamp/freeCodeCamp', accessible: true, license: 'BSD-3-Clause', skills: ['web-development'], importMode: 'adapted_curriculum' },
  { repo: 'mdn/learning-area', url: 'https://github.com/mdn/learning-area', accessible: true, license: 'CC0-1.0', skills: ['web-development'], importMode: 'adapted_curriculum' },
  { repo: 'TheOdinProject/curriculum', url: 'https://github.com/TheOdinProject/curriculum', accessible: true, license: 'No root LICENSE (Curated links only)', skills: ['web-development'], importMode: 'links_only' },
  { repo: 'UniversityOfHelsinkiTKK/Python-MOOC', url: 'https://github.com/UniversityOfHelsinkiTKK/Python-MOOC', accessible: false, license: 'Unreachable (404)', skills: ['python-programming'], importMode: 'unavailable' },
  { repo: 'atbswp/atbswp', url: 'https://github.com/atbswp/atbswp', accessible: false, license: 'Unreachable (404)', skills: ['python-programming'], importMode: 'unavailable' },
  { repo: 'Asabeneh/30-Days-Of-Python', url: 'https://github.com/Asabeneh/30-Days-Of-Python', accessible: true, license: 'Check README / Educational attribution', skills: ['python-programming'], importMode: 'adapted_curriculum' },
  { repo: 'bradtraversy/design-resources-for-developers', url: 'https://github.com/bradtraversy/design-resources-for-developers', accessible: true, license: 'MIT', skills: ['graphic-design', 'ui-ux-design'], importMode: 'adapted_curriculum' },
  { repo: 'inkscape/inkscape', url: 'https://github.com/inkscape/inkscape', accessible: true, license: 'CC-BY-SA / GPL (External tool link)', skills: ['graphic-design'], importMode: 'links_only' },
  { repo: 'GNOME/gimp', url: 'https://github.com/GNOME/gimp', accessible: true, license: 'GPL (External tool link)', skills: ['graphic-design'], importMode: 'links_only' },
  { repo: 'sindresorhus/awesome', url: 'https://github.com/sindresorhus/awesome', accessible: true, license: 'No root LICENSE (CC0/curated links)', skills: ['ui-ux-design'], importMode: 'links_only' },
  { repo: 'uxdesigncc/laws-of-ux', url: 'https://github.com/uxdesigncc/laws-of-ux', accessible: false, license: 'Unreachable (404)', skills: ['ui-ux-design'], importMode: 'unavailable' },
  { repo: 'coreyhaines31/marketingskills', url: 'https://github.com/coreyhaines31/marketingskills', accessible: true, license: 'MIT', skills: ['digital-marketing'], importMode: 'adapted_curriculum' },
  { repo: 'marketingtoolslist/awesome-marketing', url: 'https://github.com/marketingtoolslist/awesome-marketing', accessible: true, license: 'MIT', skills: ['digital-marketing'], importMode: 'adapted_curriculum' },
  { repo: 'lukasz-madon/awesome-remote-job', url: 'https://github.com/lukasz-madon/awesome-remote-job', accessible: true, license: 'No root LICENSE (Curated links only)', skills: ['freelancing'], importMode: 'links_only' },
  { repo: 'krzemienski/awesome-video', url: 'https://github.com/krzemienski/awesome-video', accessible: true, license: 'CC0-1.0', skills: ['video-editing'], importMode: 'adapted_curriculum' },
  { repo: 'OpenShot/openshot-qt', url: 'https://github.com/OpenShot/openshot-qt', accessible: true, license: 'GPL (External tool link)', skills: ['video-editing'], importMode: 'links_only' },
  { repo: 'FFmpeg/FFmpeg', url: 'https://github.com/FFmpeg/FFmpeg', accessible: true, license: 'GPL/LGPL (External tool link)', skills: ['video-editing'], importMode: 'links_only' },
  { repo: 'KrishMunot/awesome-startup', url: 'https://github.com/KrishMunot/awesome-startup', accessible: true, license: 'MIT', skills: ['business-entrepreneurship'], importMode: 'adapted_curriculum' },
  { repo: 'practical-tutorials/project-based-learning', url: 'https://github.com/practical-tutorials/project-based-learning', accessible: true, license: 'MIT', skills: ['business-entrepreneurship', 'python-programming'], importMode: 'adapted_curriculum' },
  { repo: 'first20hours/google-10000-english', url: 'https://github.com/first20hours/google-10000-english', accessible: true, license: 'MIT', skills: ['english-communication'], importMode: 'adapted_curriculum' },
  { repo: 'matteofigus/awesome-speaking', url: 'https://github.com/matteofigus/awesome-speaking', accessible: true, license: 'MIT', skills: ['english-communication'], importMode: 'adapted_curriculum' }
];

export function getLibraryStats() {
  const modules = LIBRARY_COURSES.reduce((acc, c) => acc + (c.modules?.length || 0), 0);
  const lessons = LIBRARY_COURSES.reduce((acc, c) => acc + (c.lessons?.length || 0), 0);
  const exercises = LIBRARY_COURSES.reduce((acc, c) => acc + (c.exercises?.length || 0), 0);
  const quizzes = LIBRARY_COURSES.reduce((acc, c) => acc + (c.quizzes?.length || 0), 0);
  const projects = LIBRARY_COURSES.filter(c => Boolean(c.project)).length;
  const needsReview = LIBRARY_COURSES.filter(c => c.needsEditorialReview).length;
  return {
    skills: LIBRARY_SKILLS.length,
    courses: LIBRARY_COURSES.length,
    modules,
    lessons,
    exercises,
    quizzes,
    projects,
    needsReview
  };
}
