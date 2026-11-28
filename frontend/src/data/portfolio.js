export const portfolio = {
  name: 'Aditya',
  role: 'Aspiring AI & GenAI Engineer',
  headline: 'Building useful software with code and AI.',
  intro:
    'I am a computer science graduate who enjoys building practical software, exploring Generative AI, and turning complex ideas into clear, user-friendly products.',
  location: 'India',
  email: 'singhaditya2139@gmail.com', // Replace with your professional email.
  github: 'https://github.com/aditya-singh-2003', // Replace with your GitHub profile.
  linkedin: 'https://www.linkedin.com/in/aditya-singh2003', // Replace with your LinkedIn profile.
  resumeUrl: '/resume.pdf', // Put your resume in frontend/public/resume.pdf.
};

export const skills = [
  { name: 'Python', category: 'Programming', detail: 'Scripting, problem solving and backend logic' },
  { name: 'Generative AI', category: 'AI', detail: 'LLMs, prompt design and RAG fundamentals' },
  { name: 'React', category: 'Frontend', detail: 'Reusable components and responsive interfaces' },
  { name: 'Node.js & Express', category: 'Backend', detail: 'REST APIs and server-side development' },
  { name: 'MongoDB & SQL', category: 'Data', detail: 'Data modeling and querying' },
  { name: 'Git & GitHub', category: 'Tools', detail: 'Version control and collaboration' },
];

export const projects = [
  {
    number: '01',
    title: 'Security Log Analyzer',
    category: 'Python · Security',
    description: 'A Python project to parse system logs and flag suspicious patterns such as repeated failed login attempts.',
    tags: ['Python', 'Regex', 'CSV / JSON'],
    icon: 'shield',
    status: 'Existing project · AI enhancements planned',
    github: '',
  },
  {
    number: '02',
    title: 'Car Rental Management System',
    category: 'Full-stack application',
    description: 'A web application concept for managing car listings, bookings, authentication and rental workflows.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB'],
    icon: 'car',
    status: 'Existing project · Update links and implemented features',
    github: 'https://github.com/aditya-singh-2003/Wheelsy-car-rental.git',
  },
  {
    number: '03',
    title: 'Accessible Opportunity Portal',
    category: 'Accessibility · Web',
    description: 'A portal concept to help people discover job opportunities and government schemes with accessibility features.',
    tags: ['React', 'Accessibility', 'APIs'],
    icon: 'accessibility',
    status: 'Existing project · Verify live features before publishing',
    github: 'https://github.com/aditya-singh-2003/Parmarth-Platform.git',
  },

  
];

export const workflow = [
  { step: '01', title: 'Understand', description: 'Clarify the user problem, requirements and success criteria.' },
  { step: '02', title: 'Plan', description: 'Break the work into components, data models and API contracts.' },
  { step: '03', title: 'Build', description: 'Implement small, testable features and keep code under version control.' },
  { step: '04', title: 'Test & debug', description: 'Reproduce errors, inspect logs, test edge cases and fix root causes.' },
  { step: '05', title: 'Ship & improve', description: 'Deploy, document limitations, collect feedback and iterate.' },
];
