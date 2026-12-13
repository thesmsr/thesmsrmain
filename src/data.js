export const SITE = "https://www.knowledgereview.org/";

export const canonicalServices = [
  {
    slug: "award",
    title: "Awards",
    summary: "Recognising excellence in education, research and academic leadership.",
    sort_order: 1
  },
  {
    slug: "merit_scholarship",
    title: "Merit Scholarship",
    summary: "Support for talented students who can’t pay tuition fees.",
    sort_order: 2
  },
  {
    slug: "membership",
    title: "Membership",
    summary: "Join our academic community as a student, faculty, or registered member.",
    sort_order: 3
  },
  {
    slug: "donation",
    title: "Donation",
    summary: "Support underprivileged students and educational experiments with tax-exempt contributions (80G/12A).",
    sort_order: 4
  },
  {
    slug: "research-journal",
    title: "Research Journal",
    summary: "Publish original peer-reviewed research across scientific disciplines.",
    sort_order: 5
  },
  {
    slug: "book-publication",
    title: "Book Publication",
    summary: "Take a manuscript all the way to a published book with ISBN.",
    sort_order: 6
  },
  {
    slug: "conference_workshop",
    title: "International Conferences",
    summary: "Host or attend international academic conferences and meet global peers.",
    sort_order: 7
  },
  {
    slug: "seminar_webinar",
    title: "FDP, Seminar, Webinar & Workshop",
    summary: "Practical programmes, virtual webinars and interactive workshops that strengthen pedagogy.",
    sort_order: 8
  },
  {
    slug: "research_guidance",
    title: "Research Guidance",
    summary: "One-to-one mentoring for your research project from start to finish.",
    sort_order: 9
  },
  {
    slug: "research_collaboration",
    title: "Research Collaboration",
    summary: "Cross-institutional partnerships and collaborative academic initiatives.",
    sort_order: 10
  },
  {
    slug: "gatepass",
    title: "Mathematics Study Hub",
    summary: "Gateway access to academic resources, exams and institutional opportunities.",
    sort_order: 11
  },
  {
    slug: "mock_test",
    title: "Mock Test",
    summary: "Practise under exam conditions before the real thing.",
    sort_order: 12
  },
  {
    slug: "intelligence_test",
    title: "IQ & EQ Test",
    summary: "Brain Fingerprinting Analysis (BFA) and Dermatoglyphics Multiple Intelligence Test (DMIT).",
    sort_order: 13
  },
  {
    slug: "upcoming_14",
    title: "Upcoming",
    summary: "Exciting new educational initiative launching soon.",
    sort_order: 14
  },
  {
    slug: "upcoming_15",
    title: "Upcoming",
    summary: "Exciting new academic initiative launching soon.",
    sort_order: 15
  },
  {
    slug: "upcoming_16",
    title: "Upcoming",
    summary: "Exciting new research initiative launching soon.",
    sort_order: 16
  },
  {
    slug: "career_counseling",
    title: "Career Counseling",
    summary: "Personalised career counselling, stream selection and professional path planning.",
    sort_order: 17
  },
  {
    slug: "teachers_association",
    title: "Teachers' Association",
    summary: "Connecting educators, institutions and researchers in a dedicated professional network.",
    sort_order: 18
  },
  {
    slug: "trading_academy",
    title: "Trading Academy",
    summary: "Educational programmes on financial markets, analytical strategies and quantitative methods.",
    sort_order: 19
  },
  {
    slug: "training_placement",
    title: "Internship, Training & Placement",
    summary: "Industry-focused training, corporate internships and career placement assistance.",
    sort_order: 20
  }
];

export const services = canonicalServices.map(s => [s.title, s.summary, s.slug + ".html"]);

export const people = [
  ["Dr. Ayan Shee", "Assistant Professor, Optometry, Eminent College of Management and Technology, Barasat", "Journal publication"],
  ["Soumen Santra", "Assistant Professor, MCA, Techno International New Town, Kolkata", "Book publication"],
  ["Dr. Bishnupada Das", "Secretary, Surendralal Das Teachers’ Training College, Howrah", "Workshop"],
  ["Dr. Paula Serdeira Azevedo", "Associate Professor, University of Algarve, Portugal", "Conference"],
  ["Jyoti Shaw", "Management Trainee, Tata Consultancy Services, Kolkata", "Training & placement"],
  ["Sushil Gupta", "Ex-Senior Vice President, Aditya Birla Group", "Career counselling"]
];
