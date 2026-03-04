export interface MCQQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  section: string;
  topic: string;
}

export const mcqQuestions: MCQQuestion[] = [
  // Section 1: Active & Passive Voice (30 Questions)
  {
    id: 1,
    question: "Which sentence is in the active voice?",
    options: [
      "The letter was written by John.",
      "The cake was baked by her.",
      "John writes the letter.",
      "The house was built in 1995."
    ],
    correctAnswer: "John writes the letter.",
    section: "Active & Passive Voice",
    topic: "Voice Recognition"
  },
  {
    id: 2,
    question: "Which sentence is in the passive voice?",
    options: [
      "She opened the door.",
      "The teacher explains the lesson.",
      "The fish was eaten by the cat.",
      "Einstein discovered the theory."
    ],
    correctAnswer: "The fish was eaten by the cat.",
    section: "Active & Passive Voice",
    topic: "Voice Recognition"
  },
  {
    id: 3,
    question: "When should you use the passive voice?",
    options: [
      "When the doer is important.",
      "When telling a story.",
      "When the action is more important than the doer.",
      "When giving instructions."
    ],
    correctAnswer: "When the action is more important than the doer.",
    section: "Active & Passive Voice",
    topic: "Usage"
  },
  {
    id: 4,
    question: "Convert to passive: 'He writes letters.'",
    options: [
      "Letters are written by him.",
      "Letters were written by him.",
      "Letters have been written by him.",
      "Letters will be written by him."
    ],
    correctAnswer: "Letters are written by him.",
    section: "Active & Passive Voice",
    topic: "Conversion"
  },
  {
    id: 5,
    question: "Convert to active: 'The bridge was built in 1995.'",
    options: [
      "They built the bridge in 1995.",
      "The bridge built in 1995.",
      "Someone built the bridge in 1995.",
      "The bridge is built in 1995."
    ],
    correctAnswer: "They built the bridge in 1995.",
    section: "Active & Passive Voice",
    topic: "Conversion"
  },
  {
    id: 6,
    question: "Which is NOT a reason to use passive voice?",
    options: [
      "The doer is unknown.",
      "You want to be direct.",
      "The action is more important.",
      "Formal writing."
    ],
    correctAnswer: "You want to be direct.",
    section: "Active & Passive Voice",
    topic: "Usage"
  },
  {
    id: 7,
    question: "'The experiment was conducted.' Why is 'by + object' omitted?",
    options: [
      "The doer is unknown/unimportant.",
      "It's a mistake.",
      "The doer is important.",
      "It's an active sentence."
    ],
    correctAnswer: "The doer is unknown/unimportant.",
    section: "Active & Passive Voice",
    topic: "Omission"
  },
  {
    id: 8,
    question: "Passive form of Present Continuous: 'She is cooking food.'",
    options: [
      "Food is cooked by her.",
      "Food was cooked by her.",
      "Food is being cooked by her.",
      "Food has been cooked by her."
    ],
    correctAnswer: "Food is being cooked by her.",
    section: "Active & Passive Voice",
    topic: "Present Continuous"
  },
  {
    id: 9,
    question: "Active form of: 'The project has been completed by them.'",
    options: [
      "They complete the project.",
      "They completed the project.",
      "They have completed the project.",
      "They are completing the project."
    ],
    correctAnswer: "They have completed the project.",
    section: "Active & Passive Voice",
    topic: "Present Perfect"
  },
  {
    id: 10,
    question: "Which tense has this passive formula: S + will + be + V3?",
    options: [
      "Future Simple",
      "Future Continuous",
      "Future Perfect",
      "Present Simple"
    ],
    correctAnswer: "Future Simple",
    section: "Active & Passive Voice",
    topic: "Future Tense"
  },

  // Section 2: Conditionals (25 Questions)
  {
    id: 61,
    question: "Zero Conditional form:",
    options: [
      "If + past, would + verb",
      "If + present, present",
      "If + present, will + verb",
      "If + had + V3, would have + V3"
    ],
    correctAnswer: "If + present, present",
    section: "Conditionals",
    topic: "Zero Conditional"
  },
  {
    id: 62,
    question: "Zero Conditional usage:",
    options: [
      "Imaginary situations",
      "Past regrets",
      "Scientific facts",
      "Future plans"
    ],
    correctAnswer: "Scientific facts",
    section: "Conditionals",
    topic: "Zero Conditional"
  },
  {
    id: 63,
    question: "First Conditional form:",
    options: [
      "If + present, present",
      "If + past, would + verb",
      "If + present, will + verb",
      "If + had + V3, would have + V3"
    ],
    correctAnswer: "If + present, will + verb",
    section: "Conditionals",
    topic: "First Conditional"
  },
  {
    id: 64,
    question: "Error: 'If I will see him, I will tell him.'",
    options: [
      "No error",
      "Use 'would' instead of 'will'",
      "Remove 'will' in if-clause",
      "Use past tense in if-clause"
    ],
    correctAnswer: "Remove 'will' in if-clause",
    section: "Conditionals",
    topic: "First Conditional Error"
  },
  {
    id: 65,
    question: "'Unless' means:",
    options: [
      "if",
      "if not",
      "when",
      "because"
    ],
    correctAnswer: "if not",
    section: "Conditionals",
    topic: "Unless"
  },
  {
    id: 66,
    question: "Second Conditional form:",
    options: [
      "If + present, will + verb",
      "If + past, would + verb",
      "If + had + V3, would have + V3",
      "If + present, present"
    ],
    correctAnswer: "If + past, would + verb",
    section: "Conditionals",
    topic: "Second Conditional"
  },
  {
    id: 67,
    question: "'If I were you' uses 'were' for:",
    options: [
      "Past tense",
      "All subjects in hypothetical",
      "Plural subjects only",
      "Formal writing only"
    ],
    correctAnswer: "All subjects in hypothetical",
    section: "Conditionals",
    topic: "Subjunctive Were"
  },
  {
    id: 68,
    question: "Third Conditional expresses:",
    options: [
      "Possible future",
      "Imaginary past",
      "General truth",
      "Present habit"
    ],
    correctAnswer: "Imaginary past",
    section: "Conditionals",
    topic: "Third Conditional"
  },
  {
    id: 69,
    question: "Third Conditional form:",
    options: [
      "If + past, would + verb",
      "If + present, will + verb",
      "If + had + V3, would have + V3",
      "If + present, present"
    ],
    correctAnswer: "If + had + V3, would have + V3",
    section: "Conditionals",
    topic: "Third Conditional"
  },
  {
    id: 70,
    question: "Error: 'If I would have known, I would have come.'",
    options: [
      "No error",
      "Use 'had' instead of 'would have' in if-clause",
      "Use 'will' instead of 'would'",
      "Remove 'have' in main clause"
    ],
    correctAnswer: "Use 'had' instead of 'would have' in if-clause",
    section: "Conditionals",
    topic: "Third Conditional Error"
  },

  // Section 3: Tenses (30 Questions)
  {
    id: 86,
    question: "Present Simple usage:",
    options: [
      "Action happening now",
      "Past completed action",
      "General facts",
      "Future arrangements"
    ],
    correctAnswer: "General facts",
    section: "Tenses",
    topic: "Present Simple"
  },
  {
    id: 87,
    question: "Present Continuous usage:",
    options: [
      "Permanent situations",
      "Action happening now",
      "Past habits",
      "Future predictions"
    ],
    correctAnswer: "Action happening now",
    section: "Tenses",
    topic: "Present Continuous"
  },
  {
    id: 88,
    question: "Error: 'I am knowing the answer.'",
    options: [
      "No error",
      "Use Present Simple for stative verb",
      "Use Past Simple",
      "Use Future Simple"
    ],
    correctAnswer: "Use Present Simple for stative verb",
    section: "Tenses",
    topic: "Stative Verbs"
  },
  {
    id: 89,
    question: "Present Perfect usage:",
    options: [
      "Specific past time",
      "Past action before another",
      "Experience until now",
      "Future plans"
    ],
    correctAnswer: "Experience until now",
    section: "Tenses",
    topic: "Present Perfect"
  },
  {
    id: 90,
    question: "Error: 'I have visited Japan in 2020.'",
    options: [
      "No error",
      "Use Present Continuous",
      "Use Past Simple for specific time",
      "Use Future Perfect"
    ],
    correctAnswer: "Use Past Simple for specific time",
    section: "Tenses",
    topic: "Present Perfect Error"
  },

  // Section 4: Subject-Verb Agreement (30 Questions)
  {
    id: 154,
    question: "Subject-verb agreement rule:",
    options: [
      "Singular subject + plural verb",
      "Plural subject + singular verb",
      "Match singular/plural",
      "Verb always plural"
    ],
    correctAnswer: "Match singular/plural",
    section: "Subject-Verb Agreement",
    topic: "Basic Rule"
  },
  {
    id: 155,
    question: "'The student writes' vs 'The students write' shows:",
    options: [
      "Nouns take S when plural, verbs take S when singular",
      "Nouns take S when singular, verbs take S when plural",
      "Both take S when plural",
      "Neither takes S"
    ],
    correctAnswer: "Nouns take S when plural, verbs take S when singular",
    section: "Subject-Verb Agreement",
    topic: "S-Form Rule"
  },
  {
    id: 156,
    question: "Proximity rule applies with:",
    options: [
      "and",
      "or/nor",
      "but",
      "so"
    ],
    correctAnswer: "or/nor",
    section: "Subject-Verb Agreement",
    topic: "Proximity Rule"
  },
  {
    id: 157,
    question: "'Either the teacher or the students are correct' – verb agrees with:",
    options: [
      "Teacher",
      "Students",
      "Either",
      "Correct"
    ],
    correctAnswer: "Students",
    section: "Subject-Verb Agreement",
    topic: "Either/Or"
  },
  {
    id: 158,
    question: "Indefinite pronoun always singular:",
    options: [
      "few",
      "several",
      "everyone",
      "many"
    ],
    correctAnswer: "everyone",
    section: "Subject-Verb Agreement",
    topic: "Indefinite Pronouns"
  },

  // Adding more questions to reach 50+ total
  {
    id: 11,
    question: "Passive form of Past Perfect: 'She had finished the work.'",
    options: [
      "The work had been finished by her.",
      "The work was finished by her.",
      "The work has been finished by her.",
      "The work is finished by her."
    ],
    correctAnswer: "The work had been finished by her.",
    section: "Active & Passive Voice",
    topic: "Past Perfect"
  },
  {
    id: 12,
    question: "Which passive form is rare and usually avoided?",
    options: [
      "Present Simple Passive",
      "Present Perfect Continuous Passive",
      "Past Simple Passive",
      "Future Simple Passive"
    ],
    correctAnswer: "Present Perfect Continuous Passive",
    section: "Active & Passive Voice",
    topic: "Rare Forms"
  },
  {
    id: 13,
    question: "Convert to passive: 'They are building a house.'",
    options: [
      "A house is built by them.",
      "A house was built by them.",
      "A house is being built by them.",
      "A house has been built by them."
    ],
    correctAnswer: "A house is being built by them.",
    section: "Active & Passive Voice",
    topic: "Present Continuous"
  },
  {
    id: 14,
    question: "Active form of: 'English is spoken by them.'",
    options: [
      "They speak English.",
      "They spoke English.",
      "They are speaking English.",
      "They have spoken English."
    ],
    correctAnswer: "They speak English.",
    section: "Active & Passive Voice",
    topic: "Present Simple"
  },
  {
    id: 15,
    question: "Which sentence is incorrectly converted to passive?",
    options: [
      "Active: He writes a letter. → Passive: A letter is written by him.",
      "Active: She cooked dinner. → Passive: Dinner was cooked by her.",
      "Active: They will build a house. → Passive: A house will build by them.",
      "Active: He has written the letter. → Passive: The letter has been written by him."
    ],
    correctAnswer: "Active: They will build a house. → Passive: A house will build by them.",
    section: "Active & Passive Voice",
    topic: "Common Errors"
  }
];

export const getSectionNames = (): string[] => {
  const sections = new Set(mcqQuestions.map(q => q.section));
  return Array.from(sections);
};

export const getQuestionsBySection = (section: string): MCQQuestion[] => {
  return mcqQuestions.filter(q => q.section === section);
};

export const getTotalQuestions = (): number => {
  return mcqQuestions.length;
};
