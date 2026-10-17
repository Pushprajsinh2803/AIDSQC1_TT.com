import { TimetableItem, SubjectDetail, DayKey, BatchPreference, ScheduleMode } from '../types';

export const DAYS: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export const DAY_NAMES: string[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Regular Timetable for Section QC 1 (CSE-AIDS)
 * This is the standard live timetable for AIDS QC 1.
 */
export const TIMETABLE_DATA: Record<DayKey, TimetableItem[]> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", type: "Lecture", room: "N-207", teacher: "Rajesh Narendra Salvi", initials: "RNS", code: "03019101BS03" },
    { start: "10:25", end: "11:20", subject: "EEE", type: "Lecture", room: "N-207", teacher: "Zankana Joshi", initials: "ZJ", code: "03010601ES02" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "14:10", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "PE", type: "Lecture", room: "N-208", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
    { start: "15:25", end: "16:20", subject: "WD", type: "Lecture", room: "N-208", teacher: "Banoth Ravindar", initials: "BR", code: "03010501PC01" },
  ],
  tuesday: [
    { start: "09:30", end: "11:20", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "WD Lab / EEE Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "WD Lab", room: "LAB-213", teacher: "Banoth Ravindar" },
        { id: "QC 1.2", sub: "EEE Lab", room: "A-226", teacher: "Zankana Joshi" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "WD", type: "Lecture", room: "N-207", teacher: "Banoth Ravindar", initials: "BR", code: "03010501PC01" },
    { start: "15:25", end: "16:20", subject: "PPS", type: "Lecture", room: "N-207", teacher: "DR. SYED IBAD ALI", initials: "SIA", code: "03010501ES01" },
  ],
  wednesday: [
    { start: "09:30", end: "16:20", subject: "HOLIDAY", type: "Holiday" }
  ],
  thursday: [
    { start: "09:30", end: "10:25", subject: "MIS 1", type: "Lecture", room: "N-208", teacher: "Rajesh Narendra Salvi", initials: "RNS", code: "03019101BS03" },
    { start: "10:25", end: "11:20", subject: "EEE", type: "Lecture", room: "N-208", teacher: "Zankana Joshi", initials: "ZJ", code: "03010601ES02" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "MIS 1", type: "Lecture", room: "N-208", teacher: "Rajesh Narendra Salvi", initials: "RNS", code: "03019101BS03" },
    { start: "13:15", end: "14:10", subject: "PPS", type: "Lecture", room: "N-208", teacher: "DR. SYED IBAD ALI", initials: "SIA", code: "03010501ES01" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "16:20", subject: "LIBRARY/SELF STUDY", type: "Self" },
  ],
  friday: [
    { start: "09:30", end: "11:20", subject: "PCS", type: "Lecture", room: "N-207", teacher: "Mr Bhavesh Mishra", initials: "BM", code: "03010001HM01" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "PPS Lab / WD Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "PPS Lab", room: "LAB-207", teacher: "Dr. NILESH KUMAR JAIN" },
        { id: "QC 1.2", sub: "WD Lab", room: "LAB-208", teacher: "Banoth Ravindar" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "WD", type: "Lecture", room: "N-208", teacher: "Banoth Ravindar", initials: "BR", code: "03010501PC01" },
    { start: "15:25", end: "16:20", subject: "PPS", type: "Lecture", room: "N-208", teacher: "DR. SYED IBAD ALI", initials: "SIA", code: "03010501ES01" },
  ],
  saturday: [
    { 
      start: "09:30", end: "11:20", subject: "EEE Lab / PPS Lab", type: "Lab", 
      batches: [
        { id: "QC 1.1", sub: "EEE Lab", room: "A-208", teacher: "Zankana Joshi" },
        { id: "QC 1.2", sub: "PPS Lab", room: "LAB-206", teacher: "Dr. NILESH KUMAR JAIN" }
      ]
    },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "PE", type: "Lecture", room: "N-209", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
    { start: "13:15", end: "14:10", subject: "MIS 1", type: "Lecture", room: "N-209", teacher: "Rajesh Narendra Salvi", initials: "RNS", code: "03019101BS03" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "PE", type: "Lecture", room: "N-208", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
    { start: "15:25", end: "16:20", subject: "EEE", type: "Lecture", room: "N-208", teacher: "Zankana Joshi", initials: "ZJ", code: "03010601ES02" },
  ],
  sunday: []
};

/**
 * Division 1B_CSE-AIDS 6 Timetable
 * For students not eligible for Mid Sem examinations starting 24 September.
 * Reference: 1B_CSE AIDS 6_SHAIKH MOHD MAAZ NAIMODDIN.pdf
 */
export const CSE_AIDS_6_TIMETABLE_DATA: Record<DayKey, TimetableItem[]> = {
  monday: [
    { start: "09:30", end: "10:25", subject: "WD", type: "Lecture", room: "N-108", teacher: "Binisha Makwana", initials: "BM", code: "03010501PC01" },
    { start: "10:25", end: "11:20", subject: "EEE", type: "Lecture", room: "N-108", teacher: "Mahit Jain", initials: "MJ", code: "03010601ES02" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { 
      start: "12:20", end: "14:10", subject: "LIBRARY / WD Lab", type: "Lab",
      batches: [
        { id: "QC 1.1", sub: "LIBRARY/SELF STUDY", room: "Library", teacher: "Self Study" },
        { id: "QC 1.2", sub: "WD Lab", room: "LAB-210", teacher: "Banoth Ravindar" }
      ]
    },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "Calculus", type: "Lecture", room: "N-109", teacher: "L1", initials: "L1", code: "03019101BS01" },
    { start: "15:25", end: "16:20", subject: "PE", type: "Lecture", room: "N-109", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
  ],
  tuesday: [
    { start: "09:30", end: "11:20", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "PPS", type: "Lecture", room: "N-109", teacher: "Dr. NILESH KUMAR JAIN", initials: "NKJ", code: "03010501ES01" },
    { start: "13:15", end: "14:10", subject: "Calculus", type: "Lecture", room: "N-109", teacher: "L1", initials: "L1", code: "03019101BS01" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "16:20", subject: "PCS TUTO", type: "Tutorial", room: "N-109", teacher: "Mrs. Sonal Tiwari", initials: "ST", code: "03010001HM01" },
  ],
  wednesday: [
    { 
      start: "09:30", end: "11:20", subject: "WD Lab / EEE Lab", type: "Lab",
      batches: [
        { id: "QC 1.1", sub: "WD Lab", room: "LAB-210", teacher: "Banoth Ravindar" },
        { id: "QC 1.2", sub: "EEE Lab", room: "A-208", teacher: "Mahit Jain" }
      ]
    },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "14:10", subject: "LIBRARY/SELF STUDY", type: "Self" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { start: "14:30", end: "15:25", subject: "PPS", type: "Lecture", room: "N-109", teacher: "Dr. NILESH KUMAR JAIN", initials: "NKJ", code: "03010501ES01" },
    { start: "15:25", end: "16:20", subject: "Calculus", type: "Lecture", room: "N-109", teacher: "L1", initials: "L1", code: "03019101BS01" },
  ],
  thursday: [
    { start: "09:30", end: "10:25", subject: "PPS", type: "Lecture", room: "N-107", teacher: "Dr. NILESH KUMAR JAIN", initials: "NKJ", code: "03010501ES01" },
    { start: "10:25", end: "11:20", subject: "PE", type: "Lecture", room: "N-107", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "EEE", type: "Lecture", room: "N-108", teacher: "Mahit Jain", initials: "MJ", code: "03010601ES02" },
    { start: "13:15", end: "14:10", subject: "WD", type: "Lecture", room: "N-108", teacher: "Binisha Makwana", initials: "BM", code: "03010501PC01" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { 
      start: "14:30", end: "16:20", subject: "EEE Lab / PPS Lab", type: "Lab",
      batches: [
        { id: "QC 1.1", sub: "EEE Lab", room: "A-204", teacher: "Mahit Jain" },
        { id: "QC 1.2", sub: "PPS Lab", room: "LAB-212", teacher: "Dr. NILESH KUMAR JAIN" }
      ]
    },
  ],
  friday: [
    { start: "09:30", end: "10:25", subject: "Calculus", type: "Lecture", room: "N-108", teacher: "L1", initials: "L1", code: "03019101BS01" },
    { start: "10:25", end: "11:20", subject: "PE", type: "Lecture", room: "N-108", teacher: "Rahul Moud", initials: "RM", code: "03014601ES01" },
    { start: "11:20", end: "12:20", subject: "RECESS", type: "Break" },
    { start: "12:20", end: "13:15", subject: "EEE", type: "Lecture", room: "N-108", teacher: "Mahit Jain", initials: "MJ", code: "03010601ES02" },
    { start: "13:15", end: "14:10", subject: "WD", type: "Lecture", room: "N-108", teacher: "Binisha Makwana", initials: "BM", code: "03010501PC01" },
    { start: "14:10", end: "14:30", subject: "RECESS", type: "Break" },
    { 
      start: "14:30", end: "16:20", subject: "PPS Lab / LIBRARY", type: "Lab",
      batches: [
        { id: "QC 1.1", sub: "PPS Lab", room: "LAB-207", teacher: "Dr. NILESH KUMAR JAIN" },
        { id: "QC 1.2", sub: "LIBRARY/SELF STUDY", room: "Library", teacher: "Self Study" }
      ]
    },
  ],
  saturday: [
    { start: "09:30", end: "16:20", subject: "HOLIDAY", type: "Holiday" }
  ],
  sunday: []
};

/**
 * Mid Sem Exam Detailed Information
 * Reference: pyp.jpeg for Section AIDS QC (PIET)
 */
export interface MidSemExamInfo {
  id: string;
  date: string;       // "24.09.2026"
  dateIso: string;    // "2026-09-24"
  day: string;        // "Thursday"
  time: string;       // "02:45 PM to 04:15 PM"
  start: string;      // "14:45"
  end: string;        // "16:15"
  subject: string;    // "MATH FOR INT. SYSTEM -1"
  code: string;       // "03019101BS03"
  fullName: string;   // "Mathematics for Intelligent Systems 1"
  faculty: string;    // "Rajesh Narendra Salvi"
  room: string;       // "PIET Exam Block (Hall Ticket)"
}

export const MID_SEM_EXAMS_LIST: MidSemExamInfo[] = [
  {
    id: "exam-mis1",
    date: "24.09.2026",
    dateIso: "2026-09-24",
    day: "Thursday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "MATH FOR INT. SYSTEM -1",
    code: "03019101BS03",
    fullName: "Mathematics for Intelligent Systems 1",
    faculty: "Rajesh Narendra Salvi",
    room: "PIET Exam Block (Hall Ticket)"
  },
  {
    id: "exam-wd",
    date: "26.09.2026",
    dateIso: "2026-09-26",
    day: "Saturday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "WEB DESIGN",
    code: "03010501PC01",
    fullName: "Web Designing",
    faculty: "Banoth Ravindar / Binisha Makwana",
    room: "PIET Exam Block (Hall Ticket)"
  },
  {
    id: "exam-eee",
    date: "28.09.2026",
    dateIso: "2026-09-28",
    day: "Monday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "EEE",
    code: "03010601ES02",
    fullName: "Electrical and Electronics Engineering",
    faculty: "Mahit Jain / Zankana Joshi",
    room: "PIET Exam Block (Hall Ticket)"
  },
  {
    id: "exam-pe",
    date: "29.09.2026",
    dateIso: "2026-09-29",
    day: "Tuesday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "PROMPT ENGG.",
    code: "03014601ES01",
    fullName: "Prompt Engineering",
    faculty: "Rahul Moud",
    room: "PIET Exam Block (Hall Ticket)"
  },
  {
    id: "exam-pps",
    date: "30.09.2026",
    dateIso: "2026-09-30",
    day: "Wednesday",
    time: "02:45 PM to 04:15 PM",
    start: "14:45",
    end: "16:15",
    subject: "PROG. FOR PROBLEM-SOLVING",
    code: "03010501ES01",
    fullName: "Programming for Problem Solving",
    faculty: "Dr. NILESH KUMAR JAIN / DR. SYED IBAD ALI",
    room: "PIET Exam Block (Hall Ticket)"
  }
];

/**
 * Mid Sem Exam Day-by-Day Schedule (24 September 2026 to 02 October 2026)
 * Eligible students take exams from 02:45 PM to 04:15 PM.
 */
export const MID_SEM_EXAM_TIMETABLE: Record<string, TimetableItem[]> = {
  // Thursday, 24 Sep 2026: MATH FOR INT. SYSTEM -1
  "2026-09-24": [
    { 
      start: "09:30", end: "14:15", 
      subject: "EXAM REVISION & SELF STUDY", 
      type: "Self", 
      room: "Library / Study Hall", 
      teacher: "Self Preparation", 
      notes: "Final revision for today's Mid Sem Exam: Mathematics for Intelligent Systems 1." 
    },
    { 
      start: "14:15", end: "14:45", 
      subject: "EXAM REPORTING & SEATING", 
      type: "Break", 
      room: "PIET Exam Block", 
      teacher: "Exam Cell", 
      notes: "Report to exam hall 30 mins before start with Hall Ticket & College ID." 
    },
    { 
      start: "14:45", end: "16:15", 
      subject: "MATH FOR INT. SYSTEM -1", 
      type: "Exam", 
      code: "03019101BS03", 
      room: "PIET Exam Block (Hall Ticket)", 
      teacher: "Exam Invigilator", 
      initials: "MIS-1",
      examDate: "24.09.2026",
      notes: "Mid Sem Examination · Max Time: 1h 30m · 02:45 PM to 04:15 PM" 
    }
  ],

  // Friday, 25 Sep 2026: No Exam (Preparation for Web Design)
  "2026-09-25": [
    { 
      start: "09:30", end: "16:20", 
      subject: "STUDY LEAVE / EXAM PREPARATION", 
      type: "Holiday", 
      room: "Library / Home", 
      teacher: "Self Study", 
      notes: "No exam scheduled for AIDS QC today. Prepare for Web Design exam tomorrow (Saturday 26 Sept)!" 
    }
  ],

  // Saturday, 26 Sep 2026: WEB DESIGN
  "2026-09-26": [
    { 
      start: "09:30", end: "14:15", 
      subject: "EXAM REVISION & SELF STUDY", 
      type: "Self", 
      room: "Library / Study Hall", 
      teacher: "Self Preparation", 
      notes: "Revision for Web Design Mid Sem Exam." 
    },
    { 
      start: "14:15", end: "14:45", 
      subject: "EXAM REPORTING & SEATING", 
      type: "Break", 
      room: "PIET Exam Block", 
      teacher: "Exam Cell", 
      notes: "Report to exam hall 30 mins before start with Hall Ticket & College ID." 
    },
    { 
      start: "14:45", end: "16:15", 
      subject: "WEB DESIGN", 
      type: "Exam", 
      code: "03010501PC01", 
      room: "PIET Exam Block (Hall Ticket)", 
      teacher: "Exam Invigilator", 
      initials: "WD",
      examDate: "26.09.2026",
      notes: "Mid Sem Examination · Max Time: 1h 30m · 02:45 PM to 04:15 PM" 
    }
  ],

  // Sunday, 27 Sep 2026: Sunday Break
  "2026-09-27": [
    { 
      start: "09:30", end: "16:20", 
      subject: "SUNDAY REVISION DAY", 
      type: "Holiday", 
      notes: "Sunday Break & Revision. Next Exam: EEE on Monday 28 Sep." 
    }
  ],

  // Monday, 28 Sep 2026: EEE
  "2026-09-28": [
    { 
      start: "09:30", end: "14:15", 
      subject: "EXAM REVISION & SELF STUDY", 
      type: "Self", 
      room: "Library / Study Hall", 
      teacher: "Self Preparation", 
      notes: "Revision for Electrical and Electronics Engineering Mid Sem Exam." 
    },
    { 
      start: "14:15", end: "14:45", 
      subject: "EXAM REPORTING & SEATING", 
      type: "Break", 
      room: "PIET Exam Block", 
      teacher: "Exam Cell", 
      notes: "Report with Hall Ticket & ID card." 
    },
    { 
      start: "14:45", end: "16:15", 
      subject: "EEE", 
      type: "Exam", 
      code: "03010601ES02", 
      room: "PIET Exam Block (Hall Ticket)", 
      teacher: "Exam Invigilator", 
      initials: "EEE",
      examDate: "28.09.2026",
      notes: "Mid Sem Examination · Max Time: 1h 30m · 02:45 PM to 04:15 PM" 
    }
  ],

  // Tuesday, 29 Sep 2026: PROMPT ENGG.
  "2026-09-29": [
    { 
      start: "09:30", end: "14:15", 
      subject: "EXAM REVISION & SELF STUDY", 
      type: "Self", 
      room: "Library / Study Hall", 
      teacher: "Self Preparation", 
      notes: "Revision for Prompt Engineering Mid Sem Exam." 
    },
    { 
      start: "14:15", end: "14:45", 
      subject: "EXAM REPORTING & SEATING", 
      type: "Break", 
      room: "PIET Exam Block", 
      teacher: "Exam Cell", 
      notes: "Report with Hall Ticket & ID card." 
    },
    { 
      start: "14:45", end: "16:15", 
      subject: "PROMPT ENGG.", 
      type: "Exam", 
      code: "03014601ES01", 
      room: "PIET Exam Block (Hall Ticket)", 
      teacher: "Exam Invigilator", 
      initials: "PE",
      examDate: "29.09.2026",
      notes: "Mid Sem Examination · Max Time: 1h 30m · 02:45 PM to 04:15 PM" 
    }
  ],

  // Wednesday, 30 Sep 2026: PROG. FOR PROBLEM-SOLVING
  "2026-09-30": [
    { 
      start: "09:30", end: "14:15", 
      subject: "EXAM REVISION & SELF STUDY", 
      type: "Self", 
      room: "Library / Study Hall", 
      teacher: "Self Preparation", 
      notes: "Revision for Programming for Problem Solving Mid Sem Exam." 
    },
    { 
      start: "14:15", end: "14:45", 
      subject: "EXAM REPORTING & SEATING", 
      type: "Break", 
      room: "PIET Exam Block", 
      teacher: "Exam Cell", 
      notes: "Report with Hall Ticket & ID card." 
    },
    { 
      start: "14:45", end: "16:15", 
      subject: "PROG. FOR PROBLEM-SOLVING", 
      type: "Exam", 
      code: "03010501ES01", 
      room: "PIET Exam Block (Hall Ticket)", 
      teacher: "Exam Invigilator", 
      initials: "PPS",
      examDate: "30.09.2026",
      notes: "Mid Sem Examination · Max Time: 1h 30m · 02:45 PM to 04:15 PM" 
    }
  ],

  // Thursday, 01 Oct 2026: No Exam for AIDS QC (Exams Concluded)
  "2026-10-01": [
    { 
      start: "09:30", end: "16:20", 
      subject: "EXAMS COMPLETED / STUDY LEAVE", 
      type: "Holiday", 
      room: "Campus", 
      teacher: "Study Leave", 
      notes: "No exam for AIDS QC on 01.10.2026. All Mid Sem papers completed!" 
    }
  ],

  // Friday, 02 Oct 2026: Gandhi Jayanti
  "2026-10-02": [
    { 
      start: "09:30", end: "16:20", 
      subject: "GANDHI JAYANTI (HOLIDAY)", 
      type: "Holiday", 
      notes: "National Holiday - Gandhi Jayanti. Regular timetable resumes Saturday 3 Oct 2026." 
    }
  ]
};

export const SUBJECT_DETAILS: Record<string, SubjectDetail> = {
  // Common & Exam Subjects
  "MATH FOR INT. SYSTEM -1": { name: "Mathematics for Intelligent Systems 1", code: "03019101BS03", faculty: "Rajesh Narendra Salvi", email: "rajesh.salvi40809@paruluniversity.ac.in" },
  "MIS 1": { name: "Mathematics for Intelligent system 1", code: "03019101BS03", faculty: "Rajesh Narendra Salvi", email: "rajesh.salvi40809@paruluniversity.ac.in" },
  "Calculus": { name: "Calculus", code: "03019101BS01", faculty: "L1 Faculty", email: "calculus.piet@paruluniversity.ac.in" },
  
  "WEB DESIGN": { name: "Web Designing", code: "03010501PC01", faculty: "Binisha Makwana / Banoth Ravindar", email: "binisaben.makwana31526@paruluniversity.ac.in" },
  "WD": { name: "Web Designing", code: "03010501PC01", faculty: "Binisha Makwana / Banoth Ravindar", email: "binisaben.makwana31526@paruluniversity.ac.in" },
  "WD Lab": { name: "Web Designing Laboratory", code: "03010501PC01", faculty: "Banoth Ravindar", email: "ravindar.banoth33153@paruluniversity.ac.in" },
  
  "EEE": { name: "Electrical and Electronics Engineering", code: "03010601ES02", faculty: "Mahit Jain / Zankana Joshi", email: "mahit.jain30359@paruluniversity.ac.in" },
  "EEE Lab": { name: "Electrical and Electronics Engineering Laboratory", code: "03010601ES02", faculty: "Mahit Jain / Zankana Joshi", email: "mahit.jain30359@paruluniversity.ac.in" },
  
  "PROMPT ENGG.": { name: "Prompt Engineering", code: "03014601ES01", faculty: "Rahul Moud", email: "rahulkumar.moud32628@paruluniversity.ac.in" },
  "PE": { name: "Prompt Engineering", code: "03014601ES01", faculty: "Rahul Moud", email: "rahulkumar.moud32628@paruluniversity.ac.in" },
  
  "PROG. FOR PROBLEM-SOLVING": { name: "Programming for Problem Solving", code: "03010501ES01", faculty: "Dr. NILESH KUMAR JAIN / DR. SYED IBAD ALI", email: "nilesh.jain38400@paruluniversity.ac.in" },
  "PPS": { name: "Programming for Problem Solving", code: "03010501ES01", faculty: "Dr. NILESH KUMAR JAIN / DR. SYED IBAD ALI", email: "nilesh.jain38400@paruluniversity.ac.in" },
  "PPS Lab": { name: "Programming for Problem Solving Laboratory", code: "03010501ES01", faculty: "Dr. NILESH KUMAR JAIN", email: "nilesh.jain38400@paruluniversity.ac.in" },
  
  "PCS": { name: "Principles of Communication Skills", code: "03010001HM01", faculty: "Mr Bhavesh Mishra / Mrs. Sonal Tiwari", email: "bhavesh.mishra43360@paruluniversity.ac.in" },
  "PCS TUTO": { name: "Principles of Communication Skills (Tutorial)", code: "03010001HM01", faculty: "Mrs. Sonal Tiwari", email: "sonal.tiwari47018@paruluniversity.ac.in" }
};

export const getCurrentTimeInMinutes = (): number => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

export const timeToMinutes = (timeStr: string): number => {
  const [hrs, mins] = timeStr.split(':').map(Number);
  return hrs * 60 + mins;
};

/**
 * Checks if a date falls within the Mid Sem Exam period (up to 2 October 2026).
 * After 2 October 2026, the app automatically reverts to regular timetable.
 */
export function isMidSemPeriod(date: Date = new Date()): boolean {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const dateKey = y * 10000 + m * 100 + d;
  return dateKey <= 20261002;
}

/**
 * Returns YYYY-MM-DD formatted string for a Date object
 */
export function getDateIsoKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Checks if a given date is the 1st or 3rd Saturday of the month.
 */
export function isFirstOrThirdSaturday(date: Date): boolean {
  if (date.getDay() !== 6) return false;
  const weekNum = Math.ceil(date.getDate() / 7);
  return weekNum === 1 || weekNum === 3;
}

export interface SaturdayInfo {
  weekNum: number;
  isHoliday: boolean;
  label: string;
}

export function getSaturdayInfo(date: Date): SaturdayInfo {
  const weekNum = Math.ceil(date.getDate() / 7);
  const isHoliday = weekNum === 1 || weekNum === 3;
  const ordinal = weekNum === 1 ? '1st' : weekNum === 2 ? '2nd' : weekNum === 3 ? '3rd' : weekNum === 4 ? '4th' : '5th';
  return {
    weekNum,
    isHoliday,
    label: isHoliday ? `${ordinal} Saturday Holiday` : `${ordinal} Saturday (Working Day)`
  };
}

/**
 * Returns the effective timetable schedule for regular Section QC 1.
 */
export function getScheduleForDate(
  dayKey: DayKey,
  date: Date = new Date(),
  forceRegularSaturday: boolean = false
): TimetableItem[] {
  if (dayKey === 'saturday' && !forceRegularSaturday) {
    if (isFirstOrThirdSaturday(date)) {
      const info = getSaturdayInfo(date);
      return [
        {
          start: "09:30",
          end: "16:20",
          subject: `${info.label.replace(' (Working Day)', '')}`,
          type: "Holiday"
        }
      ];
    }
  }
  return TIMETABLE_DATA[dayKey] || [];
}

/**
 * Returns the active schedule depending on user eligibility and whether
 * the current date is within the Mid Sem Exam window (up to 2 October 2026).
 */
export function getActiveSchedule(
  dayKey: DayKey,
  date: Date = new Date(),
  mode: ScheduleMode = 'regular_qc1',
  forceRegularSaturday: boolean = false,
  uploadedSchedule?: import('../types').UploadedSchedule | null
): TimetableItem[] {
  // If user has uploaded a custom timetable/datesheet, prioritize it!
  if (uploadedSchedule) {
    if (uploadedSchedule.type === 'class' && uploadedSchedule.classes) {
      return uploadedSchedule.classes[dayKey] || [];
    }
    if (uploadedSchedule.type === 'exam' && uploadedSchedule.exams) {
      const isoKey = getDateIsoKey(date);
      const matchingExam = uploadedSchedule.exams.find(e => e.dateIso === isoKey || e.day.toLowerCase() === dayKey);
      if (matchingExam) {
        return [
          {
            start: "09:30",
            end: "14:15",
            subject: "EXAM REVISION & SELF STUDY",
            type: "Self",
            room: "Study Hall / Library",
            teacher: "Self Preparation",
            notes: `Revision for ${matchingExam.fullName || matchingExam.subject}`
          },
          {
            start: "14:15",
            end: "14:45",
            subject: "EXAM REPORTING & SEATING",
            type: "Break",
            room: matchingExam.room || "PIET Exam Block",
            teacher: "Exam Cell",
            notes: "Report to exam hall 30 mins prior with ID card & Hall Ticket"
          },
          {
            start: matchingExam.start,
            end: matchingExam.end,
            subject: matchingExam.subject,
            type: "Exam",
            code: matchingExam.code,
            room: matchingExam.room || "PIET Exam Block",
            teacher: matchingExam.faculty || "Exam Invigilator",
            examDate: matchingExam.date,
            notes: `${uploadedSchedule.title} · ${matchingExam.time || '02:45 PM to 04:15 PM'}`
          }
        ];
      }
      return [
        {
          start: "09:30",
          end: "16:20",
          subject: "STUDY LEAVE / NO EXAM",
          type: "Holiday",
          notes: "No exam paper scheduled for this date."
        }
      ];
    }
  }

  // If date is beyond 2 October 2026 and mode is not forced, always revert to regular QC 1
  if (!isMidSemPeriod(date) && mode !== 'regular_qc1') {
    return getScheduleForDate(dayKey, date, forceRegularSaturday);
  }

  // 1. Exam Mode for eligible students
  if (mode === 'exam') {
    const isoKey = getDateIsoKey(date);
    if (MID_SEM_EXAM_TIMETABLE[isoKey]) {
      return MID_SEM_EXAM_TIMETABLE[isoKey];
    }

    // Special eve-of-exam day (23 Sept 2026)
    if (isoKey === '2026-09-23') {
      return [
        {
          start: "09:30",
          end: "16:20",
          subject: "MID SEM EXAM PREPARATION",
          type: "Self",
          room: "Library / Home",
          teacher: "Self Preparation",
          notes: "First Mid Sem Exam Starts Tomorrow (24 Sep): MATH FOR INT. SYSTEM -1 at 02:45 PM – 04:15 PM!"
        }
      ];
    }

    // Fallback: match by day of week for the exam
    const matchingExam = MID_SEM_EXAMS_LIST.find(e => e.day.toLowerCase() === dayKey);
    if (matchingExam) {
      return [
        {
          start: "09:30",
          end: "14:15",
          subject: "EXAM REVISION & SELF STUDY",
          type: "Self",
          room: "Library / Study Hall",
          teacher: "Self Preparation",
          notes: `Revision for ${matchingExam.fullName}`
        },
        {
          start: "14:15",
          end: "14:45",
          subject: "EXAM REPORTING & SEATING",
          type: "Break",
          room: "PIET Exam Block",
          teacher: "Exam Cell"
        },
        {
          start: "14:45",
          end: "16:15",
          subject: matchingExam.subject,
          type: "Exam",
          code: matchingExam.code,
          room: matchingExam.room,
          teacher: matchingExam.faculty,
          examDate: matchingExam.date,
          notes: "Mid Sem Examination · 1h 30m · 02:45 PM to 04:15 PM"
        }
      ];
    }

    return [
      {
        start: "09:30",
        end: "16:20",
        subject: "STUDY LEAVE / NO EXAM",
        type: "Holiday",
        notes: "No exam scheduled for this day."
      }
    ];
  }

  // 2. Division 1B_CSE-AIDS 6 for non-eligible students
  if (mode === 'cse_aids_6') {
    return CSE_AIDS_6_TIMETABLE_DATA[dayKey] || [];
  }

  // 3. Regular QC 1 timetable
  return getScheduleForDate(dayKey, date, forceRegularSaturday);
}

export interface ResolvedItem {
  subject: string;
  room?: string;
  teacher?: string;
  initials?: string;
  code?: string;
  notes?: string;
  examDate?: string;
  batchId?: string;
  hasBatches: boolean;
  batches?: import('../types').BatchInfo[];
}

/**
 * Resolves a timetable item for the currently selected batch.
 * For lab sessions with multiple batches, this extracts
 * the specific subject, room, and teacher so cards reflect the batch accurately.
 * Also intelligently maps QC 1.1 <-> Batch 1/6.1 and QC 1.2 <-> Batch 2/6.2.
 */
export function resolveItemForBatch(
  item: TimetableItem, 
  userBatch: BatchPreference
): ResolvedItem {
  if (!item.batches || item.batches.length === 0) {
    return {
      subject: item.subject,
      room: item.room,
      teacher: item.teacher,
      initials: item.initials,
      code: item.code,
      notes: item.notes,
      examDate: item.examDate,
      hasBatches: false,
    };
  }

  if (userBatch === 'ALL') {
    return {
      subject: item.subject,
      room: item.batches.map(b => `${b.id}: ${b.room}`).join(' | '),
      teacher: item.batches.map(b => `${b.id}: ${b.teacher}`).join(' | '),
      code: item.code,
      notes: item.notes,
      hasBatches: true,
      batches: item.batches,
    };
  }

  const batchMatch = item.batches.find(b => 
    b.id === userBatch ||
    (userBatch === 'QC 1.1' && (b.id === 'Batch 1' || b.id === '6.1' || b.id === 'CSE-AIDS 6:1')) ||
    (userBatch === 'QC 1.2' && (b.id === 'Batch 2' || b.id === '6.2' || b.id === 'CSE-AIDS 6:2'))
  );

  if (batchMatch) {
    return {
      subject: batchMatch.sub,
      room: batchMatch.room,
      teacher: batchMatch.teacher,
      batchId: batchMatch.id,
      code: item.code,
      notes: item.notes,
      hasBatches: true,
      batches: item.batches,
    };
  }

  return {
    subject: item.subject,
    room: item.room,
    teacher: item.teacher,
    initials: item.initials,
    code: item.code,
    notes: item.notes,
    hasBatches: true,
    batches: item.batches,
  };
}
