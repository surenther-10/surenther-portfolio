/**
 * ============================================================================
 * CENTRALIZED PORTFOLIO DATA
 * ============================================================================
 * Edit this single file to update your profile, photograph path, skills,
 * projects, experience, certifications, achievements, and contact links
 * without touching any React component files.
 *
 * Replace your portrait anytime by overwriting:
 *   public/images/profile.png
 * (or update `profile.photo` below if you use a different filename/format).
 */

export const portfolioData = {
  profile: {
    name: 'Surenther S',
    shortName: 'Surenther',
    monogram: 'SS',
    role: 'B.Tech CSBS Student | Aspiring Software Developer',
    headline: 'An Engineer in the Making.',
    degree: 'B.Tech in Computer Science and Business Systems',
    college: 'Sri Sairam Engineering College',
    tagline:
      "I'm a Computer Science and Business Systems student interested in software development, building practical projects and exploring how technology can solve real-world problems.",
    photo: '/images/profile-transparent.png',
    photoAlt: 'Portrait of Surenther S',
    locationLabel: 'Sri Sairam Engineering College',
    availabilityLabel: 'Open to Software Development Opportunities',
  },

  navLinks: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'experience', label: 'Experience' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'contact', label: 'Contact' },
  ],

  about: {
    eyebrow: 'About Me',
    title: 'Learning by building, grounded in fundamentals.',
    paragraphs: [
      "I'm a B.Tech Computer Science and Business Systems student at Sri Sairam Engineering College, interested in technology, programming and problem-solving.",
      'I enjoy exploring different technologies, experimenting with ideas and building practical projects. I believe in learning through hands-on experience and continuously improving my technical abilities.',
      'My goal is to grow as a software developer by gaining practical experience, developing useful solutions and taking on new challenges.',
    ],
    highlights: [
      {
        label: 'Education',
        title: 'B.Tech – Computer Science and Business Systems',
        subtitle: 'Sri Sairam Engineering College · 2024 – 2028 · CGPA: 8.32',
      },
      {
        label: 'Areas of Interest',
        title: 'Web Development & Problem Solving',
        subtitle:
          'Exploring web technologies and building practical solutions through code, creativity and continuous improvement.',
      },
      {
        label: 'Experience',
        title: 'Full Stack Developer Intern',
        subtitle: 'Softrate Technologies · Worked on RentFlow',
      },
    ],
    photoCaption: {
      label: 'Profile',
      title: 'Surenther S',
      subtitle: 'B.Tech CSBS Student · Sri Sairam Engineering College',
    },
  },

  /**
   * SKILLS
   * Add, rename, or remove skills in any category below.
   * Supported `level` examples: 'Learning', 'Foundational', 'Core', or '' (blank).
   * Supported `icon` keys are mapped inside Skills.jsx (falls back gracefully).
   */
  skills: {
    eyebrow: 'Capabilities',
    title: 'Skills & Technical Foundation',
    description:
      'A collection of programming languages, web technologies, databases and developer tools I work with across my technical projects.',
    categories: [
      {
        id: 'frontend',
        title: 'Frontend',
        subtitle: 'Web structure, styling and interactivity.',
        icon: 'layout',
        accent: '#74D3C9',
        items: [
          { name: 'HTML' },
          { name: 'CSS' },
          { name: 'JavaScript' },
        ],
      },
      {
        id: 'backend',
        title: 'Backend & Programming',
        subtitle: 'Programming languages and server-side development.',
        icon: 'terminal',
        accent: '#D9B4F8',
        items: [
          { name: 'C' },
          { name: 'Java' },
          { name: 'PHP' },
          { name: 'CodeIgniter 4' },
        ],
      },
      {
        id: 'database',
        title: 'Database',
        subtitle: 'Relational database management and data storage.',
        icon: 'database',
        accent: '#94A3B8',
        items: [
          { name: 'MySQL' },
        ],
      },
      {
        id: 'tools',
        title: 'Developer Tools',
        subtitle: 'Version control and development environments.',
        icon: 'wrench',
        accent: '#F0B6D9',
        items: [
          { name: 'Git' },
          { name: 'GitHub' },
          { name: 'VS Code' },
          { name: 'IntelliJ IDEA' },
          { name: 'XAMPP' },
        ],
      },
    ],

    exploredThroughProjects: {
      title: 'Technologies Explored Through Projects',
      description:
        'An overview of the technologies, frameworks and tools used across my academic and practical projects.',
      items: [
        {
          id: 'rentflow-exposure',
          project: 'RentFlow',
          roleLabel: 'Internship Project',
          title: 'RentFlow – Rental Property Management System',
          technologies: [
            'PHP',
            'CodeIgniter 4',
            'MySQL',
            'Bootstrap 5',
            'JavaScript',
            'jQuery',
            'AJAX',
          ],
          note:
            'Developed during my internship at Softrate Technologies, RentFlow is a rental property management system featuring property management, tenant management, rent tracking, maintenance workflows and user management.',
          achievement: '',
          accent: '#74D3C9',
        },
        {
          id: 'hearus-exposure',
          project: 'HearUs',
          roleLabel: '6-Member Team · Equal Contribution',
          title: 'HearUs – Smart ISL Translation Glove',
          technologies: [
            'Flutter',
            'Dart',
            'Flex Sensors',
            'Speech-to-Text',
            'Text-to-Speech',
          ],
          note:
            'A collaborative six-member team project exploring sensor-based gesture recognition and speech translation to improve communication accessibility for people using Indian Sign Language.',
          achievement:
            'Runner-Up at the National-Level Hackathon at Sri Venkateswara College of Engineering (SVCE).',
          accent: '#D9B4F8',
        },
        {
          id: 'citisphere-exposure',
          project: 'CitiSphere',
          roleLabel: '3-Member Team · Long-Term Project',
          title: 'CitiSphere – Workforce and HR Management Platform',
          technologies: [
            'JavaScript',
            'TypeScript',
            'React',
            'Next.js',
            'NestJS',
            'PostgreSQL',
            'Prisma ORM',
            'REST APIs',
            'RBAC',
          ],
          note:
            'A collaborative team project exploring a multi-tenant workforce and HR management platform with employee management, role-based access and workforce analytics.',
          achievement: '',
          accent: '#F0B6D9',
        },
      ],
    },
  },

  /**
   * PROJECTS
   * Add new project objects here to automatically render new cards and modals.
   * For screenshots, place images inside public/images/projects/ and reference
   * them like '/images/projects/rentflow-1.png'.
   */
  projects: [
    {
      id: 'rentflow',
      index: '01',
      title: 'RentFlow',
      subtitle: 'Rental Property Management System',
      category: 'Internship Project',
      tag: 'Internship Project',
      visualKey: 'rentflow',
      accent: '#74D3C9',
      summary:
        'A full-stack rental property management system developed during my internship at Softrate Technologies.',
      featuresLabel: 'Key Features',
      highlights: [
        'Property management',
        'Tenant management',
        'Rent tracking',
        'Maintenance request management',
        'User and role management',
        'Interactive dashboard',
      ],
      contribution:
        'Developed during my internship at Softrate Technologies.',
      contributionLabel: 'Softrate Internship',
      teamInfo: '',
      achievement: '',
      statusNote: '',
      technologies: [
        'PHP',
        'CodeIgniter 4',
        'MySQL',
        'Bootstrap 5',
        'JavaScript',
        'jQuery',
        'AJAX',
      ],
      screenshots: [
        { src: '/images/rentflow/rentflow1.png', caption: 'RentFlow — Screenshot 1' },
        { src: '/images/rentflow/rentflow2.png', caption: 'RentFlow — Screenshot 2' },
        { src: '/images/rentflow/rentflow3.png', caption: 'RentFlow — Screenshot 3' },
        { src: '/images/rentflow/rentflow4.png', caption: 'RentFlow — Screenshot 4' },
        { src: '/images/rentflow/rentflow5.png', caption: 'RentFlow — Screenshot 5' },
      ],
      links: {
        github: 'https://github.com/surenther-10/RentFlow',
        live: '',
      },
    },
    {
      id: 'hearus',
      index: '02',
      title: 'HearUs',
      subtitle: 'Smart ISL Translation Glove',
      category: 'Hackathon Project',
      tag: 'Hackathon Runner-Up',
      visualKey: 'hearus',
      accent: '#D9B4F8',
      summary:
        'A smart glove concept designed to translate Indian Sign Language gestures into speech using flex sensors, supporting accessible communication.',
      featuresLabel: 'Key Features',
      highlights: [
        'Flex sensor-based gesture detection',
        'Gesture-to-speech translation concept',
        'Speech output',
        'Multilingual communication concept',
      ],
      contribution: '',
      contributionLabel: '6-Member Team (Equal)',
      teamInfo: 'Six-member team with equal contributions.',
      achievement:
        'Runner-Up at the National-Level Hackathon at Sri Venkateswara College of Engineering (SVCE).',
      statusNote: '',
      technologies: [
        'Flutter',
        'Dart',
        'Flex Sensors',
        'Speech-to-Text',
        'Text-to-Speech',
      ],
      screenshots: [
        { src: '/images/hearus/hearUs1.jpeg', caption: 'HearUs — Image 1' },
        { src: '/images/hearus/hearUs2.jpeg', caption: 'HearUs — Image 2' },
      ],
      links: {
        github: '',
        live: '',
      },
    },
    {
      id: 'citisphere',
      index: '03',
      title: 'CitiSphere',
      subtitle: 'Smart Civic and Workforce Intelligence Platform',
      category: 'Long-Term Team Project',
      tag: 'Ongoing Team Project',
      visualKey: 'citisphere',
      accent: '#F0B6D9',
      summary:
        'A collaborative three-member team project exploring a workforce and HR management platform designed to support employee management, organizational operations and workforce analytics.',
      featuresLabel: 'Key Areas',
      highlights: [
        'Employee management',
        'Role-based access control',
        'Multi-tenant architecture',
        'Workforce analytics',
        'Organizational operations',
      ],
      contribution: '',
      contributionLabel: '3-Member Team · Ongoing',
      teamInfo: 'Three-member team.',
      achievement: '',
      statusNote:
        'Ongoing collaborative project — planned and exploratory areas are distinguished from completed implementation.',
      technologies: [
        'JavaScript',
        'TypeScript',
        'React',
        'Next.js',
        'NestJS',
        'PostgreSQL',
        'Prisma ORM',
        'REST APIs',
        'RBAC',
      ],
      screenshots: [
        { src: '/images/citisphere/citispher1.jpeg', caption: 'CitiSphere — Image 1' },
        { src: '/images/citisphere/citispher2.jpeg', caption: 'CitiSphere — Image 2' },
        { src: '/images/citisphere/citisphere3.jpeg', caption: 'CitiSphere — Image 3' },
      ],
      links: {
        github: '',
        live: '',
      },
    },
  ],

  /**
   * EXPERIENCE
   */
  experience: [
    {
      id: 'softrate',
      role: 'Full Stack Developer Intern',
      company: 'Softrate Technologies',
      duration: '10 June 2026 – 10 July 2026',
      location: 'Chennai, India',
      projectRef: 'RentFlow',
      projectId: 'rentflow',
      summary:
        'A rental property management system developed during my internship to manage properties, tenants, rent payments, maintenance requests and user access.',
      responsibilities: [
        'Worked on RentFlow — Rental Property Management System.',
      ],
      technologies: [
        'PHP',
        'CodeIgniter 4',
        'MySQL',
        'Bootstrap 5',
        'JavaScript',
        'jQuery',
        'AJAX',
      ],
    },
  ],

  /**
   * CERTIFICATIONS & ACHIEVEMENTS (34 verified PDFs across 6 categories)
   */
  certifications: {
    eyebrow: 'Credentials',
    title: 'Certifications & Achievements',
    description:
      'Verified course certifications, hackathons, internship credentials, industrial visits, and technical recognitions.',
    categories: [
      'All',
      'Coursera',
      'Hackathons',
      'Industrial Visit',
      'Internship',
      'NPTEL',
      'Others',
    ],
    items: [
      // --- Coursera (14) ---
      {
        id: 'coursera-ai',
        category: 'Coursera',
        title: 'Introduction to Artificial Intelligence (AI)',
        issuer: 'IBM (via Coursera)',
        date: 'Sep 30, 2026',
        description:
          'Online course authorized by IBM and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera AI.pdf',
        verifyUrl: 'https://coursera.org/verify/XDYQH9OOSAAO',
        isPlaceholder: false,
      },
      {
        id: 'coursera-backend',
        category: 'Coursera',
        title: 'Backend Development and API Creation',
        issuer: 'Packt (via Coursera)',
        date: 'Dec 24, 2026',
        description:
          'Online course authorized by Packt and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera Backend development.pdf',
        verifyUrl: 'https://coursera.org/verify/G3G90475FY0B',
        isPlaceholder: false,
      },
      {
        id: 'coursera-bigdata',
        category: 'Coursera',
        title: 'Big Data Modeling and Management Systems',
        issuer: 'University of California San Diego (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by University of California San Diego and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera BigData.pdf',
        verifyUrl: 'https://coursera.org/verify/T17UC9ST7770',
        isPlaceholder: false,
      },
      {
        id: 'coursera-datamodeling-powerbi',
        category: 'Coursera',
        title: 'Data Modeling in Power BI',
        issuer: 'Microsoft (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by Microsoft and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera Datamodeling powerBI.pdf',
        verifyUrl: 'https://coursera.org/verify/5QM6K1YY3ES7',
        isPlaceholder: false,
      },
      {
        id: 'coursera-deep-learning',
        category: 'Coursera',
        title: 'Introduction to Deep Learning & Neural Networks with Keras',
        issuer: 'IBM (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by IBM and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera Deep learning.pdf',
        verifyUrl: 'https://coursera.org/verify/7TG09DA9QMTU',
        isPlaceholder: false,
      },
      {
        id: 'coursera-digital-marketing',
        category: 'Coursera',
        title: 'Digital Marketing',
        issuer: 'Adobe (via Coursera)',
        date: 'Sep 30, 2026',
        description:
          'Online course authorized by Adobe and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera Digi market.pdf',
        verifyUrl: 'https://coursera.org/verify/OFVB1KM5NI79',
        isPlaceholder: false,
      },
      {
        id: 'coursera-dsa',
        category: 'Coursera',
        title: 'Data Structures and Algorithms',
        issuer: 'Amazon (via Coursera)',
        date: 'Oct 4, 2026',
        description:
          'Online course authorized by Amazon and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera DSA.pdf',
        verifyUrl: 'https://coursera.org/verify/I8U4Z9GPFPOQ',
        isPlaceholder: false,
      },
      {
        id: 'coursera-etl-powerbi',
        category: 'Coursera',
        title: 'Extract, Transform and Load Data in Power BI',
        issuer: 'Microsoft (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by Microsoft and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera extract PowerBI.pdf',
        verifyUrl: 'https://coursera.org/verify/FSRMPD69BDMD',
        isPlaceholder: false,
      },
      {
        id: 'coursera-hr',
        category: 'Coursera',
        title: 'Preparing to Manage Human Resources',
        issuer: 'University of Minnesota (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by University of Minnesota and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera HR.pdf',
        verifyUrl: 'https://coursera.org/verify/TONQFGDS9047',
        isPlaceholder: false,
      },
      {
        id: 'coursera-iot-embedded',
        category: 'Coursera',
        title: 'Introduction to the Internet of Things and Embedded Systems',
        issuer: 'University of California, Irvine (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by University of California, Irvine and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera IoT embedded.pdf',
        verifyUrl: 'https://coursera.org/verify/B3YJLEHNI9C5',
        isPlaceholder: false,
      },
      {
        id: 'coursera-excel',
        category: 'Coursera',
        title: 'Preparing Data for Analysis with Microsoft Excel',
        issuer: 'Microsoft (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by Microsoft and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera MicrosoftExcel.pdf',
        verifyUrl: 'https://coursera.org/verify/EL2VCVBEBWYN',
        isPlaceholder: false,
      },
      {
        id: 'coursera-ml-python',
        category: 'Coursera',
        title: 'Machine Learning with Python: Build Real-World ML Models',
        issuer: 'IBM (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by IBM and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera ML python.pdf',
        verifyUrl: 'https://coursera.org/verify/B327UEZFBPYY',
        isPlaceholder: false,
      },
      {
        id: 'coursera-mongodb',
        category: 'Coursera',
        title: 'Introduction to MongoDB',
        issuer: 'MongoDB Inc. (via Coursera)',
        date: 'Dec 24, 2026',
        description:
          'Online course authorized by MongoDB Inc. and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera MongoDB.pdf',
        verifyUrl: 'https://coursera.org/verify/6QTRSJG7FWJE',
        isPlaceholder: false,
      },
      {
        id: 'coursera-powerbi',
        category: 'Coursera',
        title: 'Harnessing the Power of Data with Power BI',
        issuer: 'Microsoft (via Coursera)',
        date: 'Dec 25, 2026',
        description:
          'Online course authorized by Microsoft and offered through Coursera.',
        image: '',
        fileUrl: '/certificates/Coursera/Coursera PowerBI.pdf',
        verifyUrl: 'https://coursera.org/verify/5LYKDD8410QN',
        isPlaceholder: false,
      },

      // --- Hackathons (4) ---
      {
        id: 'hack-b2g-evaluathon',
        category: 'Hackathons',
        title: 'Build2gether AI & Startup Evaluathon 2026',
        issuer: 'Sri Sairam Engineering College · Build2Gether',
        date: '13–16 Jul 2026',
        description:
          'Certificate of Achievement awarded for innovation, technical excellence, and performance in the Build2gether AI & Startup Evaluathon 2026.',
        image: '',
        fileUrl: '/certificates/Hackathons/B2G evaluathon.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'hack-sa-26',
        category: 'Hackathons',
        title: "SA-HACKATHON '26 (Certificate of Participation)",
        issuer: 'S.A. Engineering College (with Hexaware)',
        date: '25–26 Mar 2026',
        description:
          'National-level 36-hour hackathon themed "Engineering a Sustainable World".',
        image: '',
        fileUrl: '/certificates/Hackathons/SA hackathon.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'hack-svce-icube',
        category: 'Hackathons',
        title: 'The Fifth Edition of iCUBE — Special Mention (HearUs)',
        issuer: 'Sri Venkateswara College of Engineering (SVCE)',
        date: '2–3 Feb 2026',
        description:
          'National-level intercollegiate technical event organized by SVCE Science Club & Students’ Council under InnoWel / Idea-O-Lite (2-page PDF with Special Mention & Participation certificates).',
        image: '',
        fileUrl: '/certificates/Hackathons/SVCE Hackathon.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'hack-vit-vmedithon',
        category: 'Hackathons',
        title: 'VMedithon 3.0 (Certificate of Participation)',
        issuer: 'VIT Chennai (SCOPE)',
        date: '15–16 Sep 2026',
        description:
          'Participated with Team RadiX at MG Auditorium, VIT Chennai, building solutions at the intersection of technology and healthcare.',
        image: '',
        fileUrl: '/certificates/Hackathons/VIT hackathon.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },

      // --- Industrial Visit (3) ---
      {
        id: 'iv-aeroknotz',
        category: 'Industrial Visit',
        title: 'Industrial Visit — Robotics and Drone Technology',
        issuer: 'Aero Knotz Drones India Private Limited',
        date: '01 Sep 2025',
        description:
          'Certificate of Appreciation for exploring practical aspects of robotics and drone technology.',
        image: '',
        fileUrl: '/certificates/Industrial Visit/Aeroknotz IV.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'iv-codebind',
        category: 'Industrial Visit',
        title: 'Certificate of Industrial Visit (IV) — Web Development',
        issuer: 'CodeBind Technologies, Chennai',
        date: '25 Sep 2026',
        description:
          'Industrial visit program providing an introduction to content authoring for web development.',
        image: '',
        fileUrl: '/certificates/Industrial Visit/CodeBind IV.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'iv-redback',
        category: 'Industrial Visit',
        title: 'Certificate of Industrial Visit',
        issuer: 'Redback IT Solutions Private Limited, Vellore',
        date: '19 Feb 2026',
        description:
          'One-day industrial visit covering operational processes, tools, and technologies used in the company.',
        image: '',
        fileUrl: '/certificates/Industrial Visit/Redback IV.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },

      // --- Internship (1) ---
      {
        id: 'internship-softrate',
        category: 'Internship',
        title: 'Certificate of Internship Completion — Full Stack Web Development',
        issuer: 'Softrate Technologies (P) Ltd, Chennai',
        date: '10 Jun 2026 – 10 Jul 2026',
        description:
          'Completed Full Stack Web Development internship at Softrate Tech Park, Chennai.',
        image: '',
        fileUrl: '/certificates/Internship/Softrate Certificate.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },

      // --- NPTEL (5) ---
      {
        id: 'nptel-iot',
        category: 'NPTEL',
        title: 'Introduction to Internet of Things (Elite)',
        issuer: 'NPTEL · IIT Kharagpur',
        date: 'Jul–Oct 2026',
        description:
          '12-week online certification course completed with a consolidated score of 70%.',
        image: '',
        fileUrl: '/certificates/NPTEL/IOT NPTEL.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'nptel-java',
        category: 'NPTEL',
        title: 'Programming in Java',
        issuer: 'NPTEL · IIT Kharagpur',
        date: 'Jan–Apr 2026',
        description:
          '12-week online certification course completed with a consolidated score of 57%.',
        image: '',
        fileUrl: '/certificates/NPTEL/Java nptel.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'nptel-performance-reward',
        category: 'NPTEL',
        title: 'Performance and Reward Management (Elite)',
        issuer: 'NPTEL · IIT Kharagpur',
        date: 'Jul–Oct 2026',
        description:
          '12-week online certification course completed with a consolidated score of 94%.',
        image: '',
        fileUrl: '/certificates/NPTEL/Performance_Reward_management.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'nptel-python-joy',
        category: 'NPTEL',
        title: 'The Joy of Computing using Python',
        issuer: 'NPTEL · IIT Madras',
        date: 'Jul–Oct 2025',
        description:
          '12-week online certification course completed with a consolidated score of 55%.',
        image: '',
        fileUrl: '/certificates/NPTEL/The Joy of Computing using Python.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'nptel-un-sdg',
        category: 'NPTEL',
        title: 'United Nations Sustainable Development Goals (UN SDGs) (Elite)',
        issuer: 'NPTEL · IIT Hyderabad',
        date: 'Jan–Apr 2025',
        description:
          '12-week online certification course completed with a consolidated score of 60%.',
        image: '',
        fileUrl: '/certificates/NPTEL/UN SDG nptel.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },

      // --- Others (7) ---
      {
        id: 'other-ieee-tems',
        category: 'Others',
        title: 'Certificate of Recognition — IEEE TEMS Volunteering',
        issuer: 'IEEE TEMS Student Branch Chapter, Sri Sairam Engineering College',
        date: '',
        description:
          'Recognized for dedication, active volunteering, and contribution to the IEEE Technology & Engineering Management Society Student Branch Chapter.',
        image: '',
        fileUrl: '/certificates/Others/IEEE_TEMS.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-iit-bootstrap',
        category: 'Others',
        title: 'Certificate for the Completion of Bootstrap Training',
        issuer: 'EduPyramids, SINE, IIT Bombay (Spoken Tutorial)',
        date: '11 May 2026',
        description:
          'Bootstrap test completed at Sri Sairam Engineering College with a score of 92.50% (Credits: 2).',
        image: '',
        fileUrl: '/certificates/Others/IIT Bootstrap.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-iit-c',
        category: 'Others',
        title: 'Certificate for the Completion of C Training',
        issuer: 'EduPyramids, SINE, IIT Bombay (Spoken Tutorial)',
        date: '28 Feb 2025',
        description:
          'C test offered through SWAYAM Plus completed at Sri Sairam Engineering College with a score of 87.50% (Credits: 2).',
        image: '',
        fileUrl: '/certificates/Others/IIT C.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-iit-cpp',
        category: 'Others',
        title: 'Certificate for the Completion of Advanced Cpp Training',
        issuer: 'EduPyramids, SINE, IIT Bombay (Spoken Tutorial)',
        date: '01 Nov 2025',
        description:
          'Advanced Cpp test completed at Sri Sairam Engineering College with a score of 80.00% (Credits: 1).',
        image: '',
        fileUrl: '/certificates/Others/IIT Cpp.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-iit-css',
        category: 'Others',
        title: 'Certificate for the Completion of CSS Training',
        issuer: 'EduPyramids, SINE, IIT Bombay (Spoken Tutorial)',
        date: '13 Oct 2026',
        description:
          'CSS test offered through SWAYAM Plus completed at Sri Sairam Engineering College with a score of 97.50% (Credits: 2).',
        image: '',
        fileUrl: '/certificates/Others/IIT CSS.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-intemstellar',
        category: 'Others',
        title: 'INTEMSTELLAR Chapter 1 — Certificate of Recognition',
        issuer: 'IEEE TEMS Student Branch Chapter, Sri Sairam Engineering College',
        date: '06 Nov 2025',
        description:
          'Served as co-ordinator for the National Level Technical Fest "INTEMSTELLAR" Chapter 1.',
        image: '',
        fileUrl: '/certificates/Others/INTEMSTELLAR.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
      {
        id: 'other-saveetha-sympo',
        category: 'Others',
        title: 'SYMMETRON-I 2024 (Certificate of Participation)',
        issuer: 'SIMATS Engineering, Saveetha Institute of Medical and Technical Sciences',
        date: '09 Oct 2024',
        description:
          'Participated in the National Level Technical Symposium organized by the Department of Mathematical Studies.',
        image: '',
        fileUrl: '/certificates/Others/Saveetha_Sympo.pdf',
        verifyUrl: '',
        isPlaceholder: false,
      },
    ],
  },

  /**
   * CONTACT & SOCIAL LINKS
   * Fill in your real details below to activate direct links across the site.
   */
  contact: {
    eyebrow: 'Get in Touch',
    heading: "Let's build something meaningful.",
    description:
      'I am a B.Tech CSBS student and aspiring software developer open to connecting about learning opportunities, internships, and project collaborations.',
    email: 'surenthersiva68@gmail.com',
    phone: '+91 93846 52362',
    phoneHref: 'tel:+919384652362',
    linkedin: 'https://www.linkedin.com/in/surenther-s',
    github: 'https://github.com/surenther-10',
    resume: '/Surenther_Resume.pdf',
    // Optional: add a form endpoint (e.g., Formspree) for live form delivery.
    formEndpoint: '',
  },
};
