import type {
  ArticleItem,
  CourseItem,
  NoteItem,
  PsychologistProfile,
  ResearchItem,
  ReviewItem,
  SpssTopic,
  WebinarItem,
} from '../types';

export const HERO_SANCTUARY_IMAGE =
  './src/assets/images/hero_psychology_sanctuary_1798386304806.jpg';
export const LEARNING_SPSS_IMAGE =
  './src/assets/images/learning_spss_research_1798386307152.jpg';
export const CHILD_PSYCHOLOGY_IMAGE =
  './src/assets/images/psychologist_dr_hamza_1798386306954.jpg';

export const SAMPLE_PSYCHOLOGISTS: PsychologistProfile[] = [
  {
    id: 'psy-ayesha-kamran',
    ownerUid: 'seed-psy-ayesha',
    fullName: 'Dr. Ayesha Kamran',
    title: 'Senior Clinical Psychologist',
    qualifications: 'PhD Clinical Psychology, MS Clinical Psychology',
    registrationNumber: 'Sample Registry · CP-2041 (Illustrative)',
    specialization: 'Clinical Psychologist',
    secondarySpecializations: ['Anxiety & Mood Disorders', 'Trauma-Informed Care', 'Cognitive Behavioural Therapy'],
    therapeuticApproaches: ['CBT', 'ACT (Acceptance & Commitment Therapy)', 'Mindfulness-Based Therapy'],
    experienceYears: 11,
    languages: ['English', 'Urdu', 'Punjabi'],
    location: 'Lahore, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    consultationTypes: ['online', 'in_person'],
    consultationFeePkr: 5000,
    consultationFeeUsd: 40,
    availabilitySlots: ['09:30 AM', '11:00 AM', '02:30 PM', '04:00 PM', '06:00 PM'],
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    photoUrl: './src/assets/images/psychologist_dr_ayesha_1798386305275.jpg',
    bio: 'Dr. Ayesha Kamran specializes in structured cognitive-behavioural therapy for adults managing generalized anxiety, depression, burnout, and life transitions. She also supervises clinical psychology trainees in diagnostic formulation.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
  {
    id: 'psy-tariq-mehmood',
    ownerUid: 'seed-psy-tariq',
    fullName: 'Dr. Tariq Mehmood',
    title: 'Counselling Psychologist & Academic Mentor',
    qualifications: 'PhD Counselling Psychology, MSc Applied Psychology',
    registrationNumber: 'Sample Registry · CO-1874 (Illustrative)',
    specialization: 'Counselling Psychologist',
    secondarySpecializations: ['Academic Stress', 'Grief Counselling', 'Career & Identity'],
    therapeuticApproaches: ['Person-Centred Therapy', 'Solution-Focused Brief Therapy', 'Psychodynamic Formulation'],
    experienceYears: 14,
    languages: ['English', 'Urdu'],
    location: 'Islamabad, Pakistan',
    city: 'Islamabad',
    country: 'Pakistan',
    consultationTypes: ['online', 'in_person'],
    consultationFeePkr: 4500,
    consultationFeeUsd: 35,
    availabilitySlots: ['10:00 AM', '12:00 PM', '03:00 PM', '05:30 PM'],
    availableDays: ['Mon', 'Wed', 'Thu', 'Sat'],
    photoUrl: './src/assets/images/psychologist_dr_tariq_1798386305654.jpg',
    bio: 'With over a decade of university teaching and counselling practice, Dr. Tariq Mehmood supports students, professionals, and couples navigating emotional resilience, career decisions, and interpersonal communication.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
  {
    id: 'psy-elena-novak',
    ownerUid: 'seed-psy-elena',
    fullName: 'Dr. Elena Novak',
    title: 'Consultant Neuropsychologist',
    qualifications: 'PsyD Clinical Neuropsychology, MSc Cognitive Neuroscience',
    registrationNumber: 'Sample Registry · NP-3019 (Illustrative)',
    specialization: 'Neuropsychologist',
    secondarySpecializations: ['Cognitive Assessment', 'ADHD & Executive Functioning', 'Memory Rehabilitation'],
    therapeuticApproaches: ['Neurocognitive Rehabilitation', 'CBT for Attention', 'Psychoeducation'],
    experienceYears: 9,
    languages: ['English', 'German'],
    location: 'London, United Kingdom',
    city: 'London',
    country: 'United Kingdom',
    consultationTypes: ['online'],
    consultationFeePkr: 14000,
    consultationFeeUsd: 85,
    availabilitySlots: ['10:00 AM', '01:00 PM', '04:00 PM', '07:00 PM'],
    availableDays: ['Tue', 'Wed', 'Thu', 'Fri'],
    photoUrl: './src/assets/images/psychologist_dr_elena_1798386305619.jpg',
    bio: 'Dr. Elena Novak conducts comprehensive online cognitive consultations focusing on attention regulation, working memory strategies, post-concussion recovery planning, and adult neurodevelopmental assessments.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
  {
    id: 'psy-hamza-farooq',
    ownerUid: 'seed-psy-hamza',
    fullName: 'Dr. Hamza Farooq',
    title: 'Child & Educational Psychologist',
    qualifications: 'MPhil Educational Psychology, Diploma in Child Therapy',
    registrationNumber: 'Sample Registry · ED-2290 (Illustrative)',
    specialization: 'Child Psychologist',
    secondarySpecializations: ['Educational Assessment', 'Learning Differences', 'Parenting Guidance'],
    therapeuticApproaches: ['Play-Informed Therapy', 'Positive Behaviour Support', 'Family Systems'],
    experienceYears: 8,
    languages: ['English', 'Urdu'],
    location: 'Karachi, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    consultationTypes: ['online', 'in_person'],
    consultationFeePkr: 4000,
    consultationFeeUsd: 32,
    availabilitySlots: ['09:00 AM', '11:30 AM', '03:30 PM', '05:00 PM'],
    availableDays: ['Mon', 'Tue', 'Thu', 'Sat'],
    photoUrl: './src/assets/images/psychologist_dr_hamza_1798386306954.jpg',
    bio: 'Dr. Hamza Farooq partners with parents, schools, and young learners to address school anxiety, emotional regulation, attention challenges, and developmental assessment plans.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
  {
    id: 'psy-sadia-hassan',
    ownerUid: 'seed-psy-sadia',
    fullName: 'Sadia Hassan, MPhil',
    title: 'Addiction & Recovery Specialist',
    qualifications: 'MPhil Clinical Psychology, Certified Addiction Counsellor',
    registrationNumber: 'Sample Registry · AD-1542 (Illustrative)',
    specialization: 'Addiction Specialist',
    secondarySpecializations: ['Substance Use Disorders', 'Relapse Prevention', 'Motivational Interviewing'],
    therapeuticApproaches: ['Motivational Interviewing', 'Relapse Prevention CBT', 'Family Recovery Coaching'],
    experienceYears: 10,
    languages: ['English', 'Urdu', 'Sindhi'],
    location: 'Karachi, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    consultationTypes: ['online', 'in_person'],
    consultationFeePkr: 4200,
    consultationFeeUsd: 34,
    availabilitySlots: ['11:00 AM', '02:00 PM', '04:30 PM', '06:30 PM'],
    availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    photoUrl: '',
    bio: 'Sadia Hassan works with individuals and families affected by substance use and behavioural addictions using structured, non-judgmental motivational interviewing and long-term relapse prevention frameworks.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
  {
    id: 'psy-omar-qureshi',
    ownerUid: 'seed-psy-omar',
    fullName: 'Omar Qureshi, MPhil',
    title: 'Marriage & Family Therapist',
    qualifications: 'MPhil Counselling Psychology, Certificate in Systemic Family Therapy',
    registrationNumber: 'Sample Registry · MF-1988 (Illustrative)',
    specialization: 'Marriage and Family Therapist',
    secondarySpecializations: ['Couples Communication', 'Pre-Marital Counselling', 'Family Conflict'],
    therapeuticApproaches: ['Emotionally Focused Therapy', 'Gottman-Informed Practice', 'Systemic Therapy'],
    experienceYears: 7,
    languages: ['English', 'Urdu', 'Pashto'],
    location: 'Lahore, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    consultationTypes: ['online'],
    consultationFeePkr: 4800,
    consultationFeeUsd: 38,
    availabilitySlots: ['10:30 AM', '01:30 PM', '05:00 PM', '07:30 PM'],
    availableDays: ['Tue', 'Wed', 'Fri', 'Sat'],
    photoUrl: '',
    bio: 'Omar Qureshi facilitates structured sessions for couples and multi-generational families seeking clearer communication patterns, trust rebuilding, and healthier boundary setting.',
    verificationStatus: 'verified',
    isSampleProfile: true,
  },
];

export const SAMPLE_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-sample-1',
    appointmentId: 'sample-appt-1',
    psychologistId: 'psy-ayesha-kamran',
    clientUid: 'sample-client',
    authorLabel: 'Sample Client Feedback (Development Preview)',
    rating: 5,
    comment:
      'Structured CBT worksheets and clear session summaries made it much easier to understand my anxiety patterns week by week.',
    createdAt: '2026-11-18',
    isSample: true,
  },
  {
    id: 'rev-sample-2',
    appointmentId: 'sample-appt-2',
    psychologistId: 'psy-tariq-mehmood',
    clientUid: 'sample-client',
    authorLabel: 'Sample Client Feedback (Development Preview)',
    rating: 5,
    comment:
      'Calm, practical guidance during a difficult academic transition. I felt genuinely heard without judgment.',
    createdAt: '2026-12-02',
    isSample: true,
  },
];

export const COURSES_DATA: CourseItem[] = [
  {
    id: 'course-intro-psych',
    title: 'Foundations of Modern Psychology',
    category: 'Introduction to Psychology',
    instructor: 'Dr. Tariq Mehmood',
    duration: '6 Weeks · 18 Lessons',
    level: 'Beginner',
    feeLabel: 'Free',
    feePkr: 0,
    summary:
      'Core psychological perspectives, biological bases of behaviour, perception, learning theory, memory systems, and motivation.',
    modules: [
      'Historical Schools & Contemporary Perspectives',
      'Brain, Neurons & Endocrine Foundations',
      'Classical & Operant Conditioning Applied',
      'Memory Architecture & Cognitive Bias',
    ],
    accentTheme: 'forest',
  },
  {
    id: 'course-clinical-foundations',
    title: 'Clinical Psychology & Case Formulation',
    category: 'Clinical Psychology',
    instructor: 'Dr. Ayesha Kamran',
    duration: '8 Weeks · 24 Lessons',
    level: 'Intermediate',
    feeLabel: 'PKR 4,500',
    feePkr: 4500,
    summary:
      'Biopsychosocial assessment interviews, risk screening, mental status examinations, and writing clear diagnostic formulations.',
    modules: [
      'Clinical Intake & Mental Status Exam',
      'Differential Formulation Models',
      'Treatment Goal Setting & Progress Monitoring',
      'Ethical Confidentiality & Referral Standards',
    ],
    accentTheme: 'sage',
  },
  {
    id: 'course-dsm5tr',
    title: 'DSM-5-TR Diagnostic Literacy',
    category: 'DSM-5-TR',
    instructor: 'Dr. Ayesha Kamran',
    duration: '5 Weeks · 15 Lessons',
    level: 'Advanced',
    feeLabel: 'PKR 5,500',
    feePkr: 5500,
    summary:
      'Structured review of mood, anxiety, trauma, neurodevelopmental, and personality disorder criteria with case vignettes.',
    modules: [
      'Key Updates from DSM-5 to DSM-5-TR',
      'Depressive & Bipolar Differential Criteria',
      'Anxiety, OCD & Trauma-Related Disorders',
      'Cultural Formulation Interviews',
    ],
    accentTheme: 'charcoal',
  },
  {
    id: 'course-spss-mastery',
    title: 'SPSS & Quantitative Research Statistics',
    category: 'SPSS and Statistics',
    instructor: 'Dr. Elena Novak',
    duration: '6 Weeks · 20 Lessons',
    level: 'Intermediate',
    feeLabel: 'Free',
    feePkr: 0,
    summary:
      'Practical data entry, coding, Cronbach’s Alpha reliability, t-tests, ANOVA, regression, and APA 7th table reporting.',
    modules: [
      'Variable View, Coding & Missing Values',
      'Descriptive Stats, Normality & Frequencies',
      'Correlation, Regression & Group Tests',
      'Reliability Analysis & Factor Structure',
    ],
    accentTheme: 'moss',
  },
  {
    id: 'course-psych-assessment',
    title: 'Psychological Assessment & Psychometrics',
    category: 'Psychometrics',
    instructor: 'Dr. Hamza Farooq',
    duration: '7 Weeks · 21 Lessons',
    level: 'Intermediate',
    feeLabel: 'PKR 3,800',
    feePkr: 3800,
    summary:
      'Standardization, validity, reliability coefficients, cognitive screening batteries, and ethical test report writing.',
    modules: [
      'Classical Test Theory & Error Variance',
      'Content, Construct & Criterion Validity',
      'Interpreting Z-Scores & Percentiles',
      'Structuring Clear Assessment Reports',
    ],
    accentTheme: 'forest',
  },
  {
    id: 'course-substance-use',
    title: 'Substance Use Disorders & Relapse Prevention',
    category: 'Substance Use Disorders',
    instructor: 'Sadia Hassan, MPhil',
    duration: '4 Weeks · 12 Lessons',
    level: 'Intermediate',
    feeLabel: 'PKR 3,200',
    feePkr: 3200,
    summary:
      'Neurobiology of addiction, motivational interviewing stages of change, harm reduction, and family recovery planning.',
    modules: [
      'DSM Criteria & Screening Instruments',
      'Motivational Interviewing Core Skills',
      'Identifying Triggers & Coping Plans',
      'Aftercare & Family Systems Support',
    ],
    accentTheme: 'sage',
  },
];

export const WEBINARS_DATA: WebinarItem[] = [
  {
    id: 'web-dsm-cases',
    title: 'Clinical Case Formulation with DSM-5-TR Vignettes',
    speaker: 'Dr. Ayesha Kamran',
    speakerRole: 'Senior Clinical Psychologist',
    speakerPhoto: './src/assets/images/psychologist_dr_ayesha_1798386305275.jpg',
    topic: 'Clinical Psychology',
    date: 'January 16, 2027',
    time: '06:00 PM PKT',
    duration: '90 min',
    status: 'upcoming',
    description:
      'Live walkthrough of three de-identified training cases illustrating differential diagnosis and structured treatment planning.',
  },
  {
    id: 'web-spss-thesis',
    title: 'Choosing the Right SPSS Test for Your Thesis',
    speaker: 'Dr. Elena Novak',
    speakerRole: 'Consultant Neuropsychologist',
    speakerPhoto: './src/assets/images/psychologist_dr_elena_1798386305619.jpg',
    topic: 'SPSS & Research',
    date: 'January 24, 2027',
    time: '07:00 PM PKT',
    duration: '75 min',
    status: 'upcoming',
    description:
      'Decision tree comparing t-test, ANOVA, Pearson/Spearman correlation, and multiple regression with live output examples.',
  },
  {
    id: 'web-student-career',
    title: 'Building Ethical Counselling Skills as a Graduate Trainee',
    speaker: 'Dr. Tariq Mehmood',
    speakerRole: 'Counselling Psychologist',
    speakerPhoto: './src/assets/images/psychologist_dr_tariq_1798386305654.jpg',
    topic: 'Counselling Psychology',
    date: 'December 12, 2026',
    time: '05:30 PM PKT',
    duration: '60 min',
    status: 'recorded',
    description:
      'Foundational active listening, confidentiality boundaries, supervision habits, and reflective journaling for trainees.',
  },
  {
    id: 'web-child-school',
    title: 'Supporting Neurodivergent Learners in the Classroom',
    speaker: 'Dr. Hamza Farooq',
    speakerRole: 'Child & Educational Psychologist',
    speakerPhoto: './src/assets/images/psychologist_dr_hamza_1798386306954.jpg',
    topic: 'Educational Psychology',
    date: 'November 28, 2026',
    time: '04:00 PM PKT',
    duration: '60 min',
    status: 'previous',
    description:
      'Practical classroom accommodations, parent-teacher alignment, and early screening indicators for learning support.',
  },
];

export const NOTES_DATA: NoteItem[] = [
  {
    id: 'note-cog-memory',
    title: 'Working Memory & Executive Attention Models',
    category: 'Cognitive Psychology',
    pages: 14,
    summary:
      'Concise study guide covering Baddeley’s multi-component model, central executive switching, and attentional blink experiments.',
    keyTakeaways: [
      'Phonological loop vs. visuospatial sketchpad capacity limits',
      'Episodic buffer as the integrative link to long-term memory',
      'Clinical relevance in ADHD and cognitive rehabilitation',
    ],
    contentPreview:
      'Working memory refers to the active workspace responsible for temporarily holding and manipulating information during reasoning, comprehension, and learning. Unlike passive short-term storage, Baddeley & Hitch proposed a dynamic system coordinated by the Central Executive...',
    updatedDate: 'December 2026',
  },
  {
    id: 'note-abnormal-anxiety',
    title: 'Differential Overview: Anxiety & Obsessive Disorders',
    category: 'Abnormal Psychology',
    pages: 18,
    summary:
      'Structured comparison tables separating GAD, panic disorder, social anxiety, specific phobias, and OCD symptom clusters.',
    keyTakeaways: [
      'Duration thresholds and functional impairment criteria',
      'Distinguishing intrusive obsessions from generalized worry',
      'First-line evidence-based psychotherapy options',
    ],
    contentPreview:
      'Accurate differentiation between anxiety disorders hinges on identifying the core fear cue, cognitive appraisals, avoidance behaviours, and duration criteria. In GAD, worry is pervasive across multiple domains for at least six months, whereas panic disorder centers on unexpected surges of autonomic arousal...',
    updatedDate: 'December 2026',
  },
  {
    id: 'note-psych-assess',
    title: 'Mental Status Examination (MSE) Checklist & Guide',
    category: 'Psychological Assessment',
    pages: 9,
    summary:
      'Practical clinical observation domains including appearance, speech, affect, thought process, cognition, and insight.',
    keyTakeaways: [
      'Objective reporting language vs. interpretive conclusions',
      'Differentiating mood (subjective) from affect (observed)',
      'Structured risk screening documentation prompts',
    ],
    contentPreview:
      'The Mental Status Examination provides a snapshot of a client’s current psychological functioning during the clinical interview. Clear documentation records observable facts—such as speech rate, eye contact, psychomotor agitation, and coherence of thought flow—before making diagnostic inferences...',
    updatedDate: 'November 2026',
  },
  {
    id: 'note-research-apa',
    title: 'Research Methods & APA 7th Reporting Essentials',
    category: 'Research Methods',
    pages: 16,
    summary:
      'Sampling strategies, internal vs. external validity threats, hypothesis framing, and APA 7th statistical notation.',
    keyTakeaways: [
      'When to use experimental, quasi-experimental, or correlational designs',
      'Formatting t, F, r, p, and Cohen’s d values accurately',
      'Ethical informed consent and debriefing protocols',
    ],
    contentPreview:
      'A defensible psychological study aligns its research question with the weakest possible threat to internal validity. Random assignment mitigates confounding variables in experiments, while correlational studies quantify strength and direction without establishing causation...',
    updatedDate: 'December 2026',
  },
  {
    id: 'note-dev-attachment',
    title: 'Attachment Theory Across the Lifespan',
    category: 'Developmental Psychology',
    pages: 12,
    summary:
      'Bowlby and Ainsworth’s Strange Situation paradigms translated into adolescent identity and adult relational patterns.',
    keyTakeaways: [
      'Secure, anxious-ambivalent, avoidant, and disorganized profiles',
      'Internal working models shaping emotional regulation',
      'Application in parenting interventions and couples therapy',
    ],
    contentPreview:
      'Attachment theory posits that early caregiver responsiveness establishes internal working models of self-worth and relational safety. These expectations guide emotion regulation under stress across childhood, adolescence, and adult intimate partnerships...',
    updatedDate: 'November 2026',
  },
  {
    id: 'note-psychotherapy-cbt',
    title: 'CBT Thought Records & Behavioural Activation',
    category: 'Psychotherapy',
    pages: 11,
    summary:
      'Session-ready explanation of cognitive distortions, Socratic questioning prompts, and activity scheduling templates.',
    keyTakeaways: [
      'Linking situations, automatic thoughts, emotions, and actions',
      'Generating balanced alternative appraisals with evidence',
      'Graded task assignment for low-mood avoidance cycles',
    ],
    contentPreview:
      'Cognitive Behavioural Therapy treats thoughts, feelings, and behaviours as mutually reinforcing elements. Thought records slow down automatic negative appraisals so clients can evaluate objective evidence before testing new behavioural responses...',
    updatedDate: 'December 2026',
  },
];

export const ARTICLES_DATA: ArticleItem[] = [
  {
    id: 'art-theory-practice',
    title: 'Bridging Psychological Theory and Everyday Clinical Practice',
    author: 'Dr. Ayesha Kamran',
    date: 'December 19, 2026',
    category: 'Clinical Education',
    readTime: '6 min read',
    featured: true,
    summary:
      'Why graduate students often feel overwhelmed transitioning from textbook chapters to real intake interviews—and how structured formulation closes that gap.',
    body: [
      'Most psychology curricula rightly emphasize foundational theory, research design, and diagnostic classification. Yet when trainees sit across from their first client, abstract concepts rarely arrive neatly labelled.',
      'Structured case formulation acts as the bridge between classroom learning and compassionate clinical care. Rather than memorizing symptom checklists in isolation, students learn to examine predisposing, precipitating, perpetuating, and protective factors together.',
      'Regular supervision, reflective notes, and evidence-based outcome measures gradually replace uncertainty with disciplined clinical reasoning.',
    ],
  },
  {
    id: 'art-sleep-cognition',
    title: 'Sleep Architecture and Emotional Regulation in University Students',
    author: 'Dr. Elena Novak',
    date: 'December 08, 2026',
    category: 'Neuropsychology',
    readTime: '5 min read',
    featured: true,
    summary:
      'Reviewing how REM disruption impairs prefrontal emotional buffering and memory consolidation during examination periods.',
    body: [
      'Chronic sleep restriction among university students does more than cause daytime fatigue. It measurably weakens prefrontal cortex oversight of amygdala reactivity, elevating perceived stress responses.',
      'Protecting consistent wake times, dimming evening screen light, and separating study spaces from sleeping areas yield measurable improvements in both recall accuracy and daytime mood stability.',
    ],
  },
  {
    id: 'art-spss-mistakes',
    title: 'Five Common SPSS Interpretation Mistakes in Student Dissertations',
    author: 'Dr. Tariq Mehmood',
    date: 'November 27, 2026',
    category: 'Research & Statistics',
    readTime: '7 min read',
    featured: false,
    summary:
      'Avoid misreading p-values, ignoring assumption checks, or reporting Cronbach’s Alpha without checking reverse-coded items.',
    body: [
      'One frequent dissertation error is forgetting to reverse-code negatively worded questionnaire items before running Reliability Analysis—causing artificially low or even negative Cronbach’s Alpha.',
      'Always inspect descriptive frequencies, missing-value codes, Levene’s test for equality of variances, and effect sizes alongside p-values so statistical significance translates cleanly into meaningful interpretation.',
    ],
  },
];

export const RESEARCH_DATA: ResearchItem[] = [
  {
    id: 'res-apa-guide',
    title: 'APA 7th Edition Reference & Statistical Table Guide',
    authors: 'The Psychology Stem Editorial Board',
    type: 'APA Referencing',
    year: '2026',
    abstract:
      'Complete quick-reference guide covering in-text citations, DOI formatting, reporting ANOVA/regression tables, and ethical participant descriptions.',
    status: 'published',
  },
  {
    id: 'res-thesis-proposal',
    title: 'Structuring an Undergraduate Psychology Research Proposal',
    authors: 'Dr. Tariq Mehmood',
    type: 'Research Proposal',
    year: '2026',
    abstract:
      'Template walking students through problem statements, operational definitions, sampling rationale, psychometric instrument selection, and IRB consent sheets.',
    status: 'published',
  },
  {
    id: 'res-telehealth-lit',
    title: 'Therapeutic Alliance in Online Video Consultations: A Literature Review',
    authors: 'Dr. Ayesha Kamran & Dr. Elena Novak',
    type: 'Literature Review',
    year: '2026',
    abstract:
      'Synthesis of peer-reviewed findings evaluating client satisfaction, privacy safeguards, and dropout rates across structured telepsychology interventions.',
    status: 'published',
  },
  {
    id: 'res-method-mixed',
    title: 'Mixed-Methods Methodology Guide for Mental Health Research',
    authors: 'Dr. Hamza Farooq',
    type: 'Methodology Guide',
    year: '2026',
    abstract:
      'Practical guide explaining convergent and explanatory sequential designs combining validated psychometric scales with thematic interview coding.',
    status: 'published',
  },
];

export const SPSS_TOPICS: SpssTopic[] = [
  {
    id: 'spss-intro',
    title: 'Introduction to SPSS, Data Entry & Variable View',
    group: 'Foundations',
    summary:
      'Configure variable names, labels, value codes (e.g., 1 = Strongly Disagree to 5 = Strongly Agree), missing values, and measurement scales (Nominal, Ordinal, Scale).',
    steps: [
      'Switch to Variable View and define short, space-free variable names (e.g., Age, Gender, PSS_1).',
      'Assign descriptive Labels and explicit Value Labels for categorical groups.',
      'Select exact Measure level: Nominal, Ordinal, or Scale before running any test.',
      'Reverse-code negatively worded items via Transform → Recode into Different Variables.',
    ],
    outputInterpretation:
      'Verify there are zero unexpected out-of-range values before moving to hypothesis testing.',
    sampleSyntax: `VALUE LABELS Gender 1 'Female' 2 'Male' 3 'Prefer not to say'.\nRECODE Item_3 (1=5) (2=4) (3=3) (4=2) (5=1) INTO Item_3_Rev.`,
  },
  {
    id: 'spss-descriptive',
    title: 'Descriptive Statistics & Frequencies',
    group: 'Descriptive',
    summary:
      'Summarize central tendency (mean, median, mode), dispersion (standard deviation, range, variance), and normality (skewness, kurtosis).',
    steps: [
      'Navigate to Analyze → Descriptive Statistics → Descriptives (or Frequencies for categories).',
      'Move continuous scale variables into Variable(s) and check Mean, Std. deviation, Skewness, and Kurtosis.',
      'Inspect histograms with a normal curve overlay to assess distribution symmetry.',
    ],
    outputInterpretation:
      'Skewness and kurtosis roughly between -2 and +2 indicate acceptable approximate normality for many parametric analyses.',
    sampleSyntax: `DESCRIPTIVES VARIABLES=Total_Anxiety Total_Stress\n  /STATISTICS=MEAN STDDEV MIN MAX KURTOSIS SKEWNESS.`,
  },
  {
    id: 'spss-correlation',
    title: 'Pearson Correlation & Linear Regression',
    group: 'Inferential',
    summary:
      'Quantify the linear strength and direction (r) between two continuous variables, and predict outcomes using linear regression (R², β, p).',
    steps: [
      'Run Analyze → Correlate → Bivariate and select Pearson (parametric) or Spearman (ordinal/non-normal).',
      'Check scatterplots first to confirm linearity and absence of extreme outliers.',
      'For prediction, use Analyze → Regression → Linear, inspect ANOVA F-value, R Square, and Coefficients table.',
    ],
    outputInterpretation:
      'Report r, n, and exact p-value (e.g., r(98) = .54, p < .001). Cohen’s guidelines: .10 small, .30 medium, .50 large.',
    sampleSyntax: `CORRELATIONS /VARIABLES=Academic_Stress Sleep_Quality\n  /PRINT=TWOTAIL NOSIG.`,
  },
  {
    id: 'spss-ttest',
    title: 'Independent & Paired Samples t-Tests',
    group: 'Inferential',
    summary:
      'Compare means across two separate groups (Independent) or the same group measured pre- and post-intervention (Paired).',
    steps: [
      'Analyze → Compare Means → Independent-Samples T Test (or Paired-Samples T Test).',
      'Check Levene’s Test for Equality of Variances first: if p > .05, read the top row; if p ≤ .05, read the bottom row.',
      'Calculate and report Cohen’s d alongside t, df, and p.',
    ],
    outputInterpretation:
      'Always report both group means and standard deviations alongside t(df), p, and 95% confidence interval.',
    sampleSyntax: `T-TEST GROUPS=Group(1 2)\n  /VARIABLES=Post_Score\n  /CRITERIA=CI(.95).`,
  },
  {
    id: 'spss-anova',
    title: 'One-Way ANOVA & Post-Hoc Tests',
    group: 'Inferential',
    summary:
      'Test mean differences across three or more independent groups while controlling Type I error inflation.',
    steps: [
      'Analyze → Compare Means → One-Way ANOVA; choose Post Hoc → Tukey HSD (equal variances).',
      'In Options, enable Descriptive and Homogeneity of variance test.',
      'Only inspect post-hoc pairwise comparisons when the omnibus F-test is statistically significant.',
    ],
    outputInterpretation:
      'Example APA style: F(2, 87) = 6.42, p = .003, η² = .13.',
    sampleSyntax: `ONEWAY Wellbeing BY Intervention_Group\n  /STATISTICS DESCRIPTIVES HOMOGENEITY\n  /POSTHOC=TUKEY ALPHA(0.05).`,
  },
  {
    id: 'spss-reliability',
    title: "Reliability Analysis, Cronbach's Alpha & Factor Analysis",
    group: 'Scale & Structure',
    summary:
      'Evaluate internal consistency of multi-item psychological scales and inspect latent construct structure using EFA.',
    steps: [
      'Analyze → Scale → Reliability Analysis; move all positively oriented items (with reverse-coded versions) into Items.',
      'Under Statistics, check Scale if item deleted and Inter-item correlations.',
      'For construct validity, run Analyze → Dimension Reduction → Factor with KMO and Bartlett’s Test.',
    ],
    outputInterpretation:
      'Cronbach’s α ≥ .70 is generally acceptable for research instruments, and α ≥ .80 reflects good internal consistency.',
    sampleSyntax: `RELIABILITY /VARIABLES=Q1 Q2 Q3_Rev Q4 Q5\n  /SCALE('Total Scale') ALL\n  /MODEL=ALPHA\n  /SUMMARY=TOTAL.`,
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: 't1',
    quote:
      'The Psychology Stem brings DSM-5-TR study notes and SPSS guides together in one calm, focused space. It saved me hours while preparing my BS Psychology thesis.',
    author: 'Sample Student Perspective',
    role: 'BS Psychology Final Year · Development Preview',
  },
  {
    id: 't2',
    quote:
      'Searching by language, consultation mode, and clinical specialty made it straightforward to find someone suited to my goals before scheduling an appointment.',
    author: 'Sample Client Perspective',
    role: 'Online Consultation User · Development Preview',
  },
  {
    id: 't3',
    quote:
      'Having appointment scheduling, transparent fee settings, and trainee supervision resources inside one platform supports ethical mental health access.',
    author: 'Sample Psychologist Perspective',
    role: 'Clinical Psychologist · Development Preview',
  },
];
