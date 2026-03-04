export interface GrammarLesson {
  id: string;
  title: string;
  category: string;
  whenToUse?: string[];
  formula?: string;
  whenNotToUse?: string[];
  commonErrors?: Array<{ wrong: string; correct: string }>;
  examples?: string[];
  specialRules?: string[];
  variations?: string[];
}

export const grammarCategories = [
  { id: 'tenses', name: 'Tenses', icon: '⏰', count: 12 },
  { id: 'conditionals', name: 'Conditionals', icon: '🔀', count: 5 },
  { id: 'voice', name: 'Active & Passive Voice', icon: '🔄', count: 2 },
  { id: 'third-person', name: 'Third Person Singular', icon: '👤', count: 1 },
  { id: 'unreal-past', name: 'Unreal Past', icon: '⏮️', count: 5 },
];

export const grammarLessons: GrammarLesson[] = [
  // TENSES
  {
    id: 'present-simple',
    title: 'Present Simple',
    category: 'tenses',
    whenToUse: [
      'Daily habits/routines: "I wake up early"',
      'Universal truths/facts: "Water boils at 100°C"',
      'Permanent situations: "She lives in London"',
      'Scheduled events: "The train leaves at 6"',
      'Likes/opinions: "He likes music"',
    ],
    formula: 'Subject + V1 (add s/es for he/she/it)',
    whenNotToUse: [
      'Actions happening now → use Present Continuous',
      'Past events → use Past Simple',
      'With stative verbs in continuous form',
    ],
    commonErrors: [
      { wrong: 'He go to school', correct: 'He goes to school' },
      { wrong: 'I eat now', correct: 'I am eating now' },
    ],
  },
  {
    id: 'present-continuous',
    title: 'Present Continuous',
    category: 'tenses',
    whenToUse: [
      'Action happening right now: "She is cooking"',
      'Temporary situations: "I am staying with a friend"',
      'Future arrangements: "We are meeting tomorrow"',
    ],
    formula: 'Subject + am/is/are + verb-ing',
    whenNotToUse: [
      'Stative verbs (know, love, believe, want, need)',
      'Regular habits → use Present Simple',
    ],
    commonErrors: [
      { wrong: 'I am knowing', correct: 'I know' },
    ],
  },
  {
    id: 'present-perfect',
    title: 'Present Perfect',
    category: 'tenses',
    whenToUse: [
      'Life experiences: "I have visited Japan"',
      'Recent results: "She has finished her work"',
      'Unspecified past time: "I have seen that film"',
    ],
    formula: 'Subject + have/has + V3',
    whenNotToUse: [
      'Specific past time → use Past Simple',
    ],
    commonErrors: [
      { wrong: 'I have visited in 2020', correct: 'I visited in 2020' },
    ],
  },
  {
    id: 'present-perfect-continuous',
    title: 'Present Perfect Continuous',
    category: 'tenses',
    whenToUse: [
      'Duration until now: "I have been studying for 3 hours"',
      'Repeated recent actions: "He has been calling me"',
    ],
    formula: 'Subject + have/has been + verb-ing',
  },
  {
    id: 'past-simple',
    title: 'Past Simple',
    category: 'tenses',
    whenToUse: [
      'Completed past actions: "I watched a movie yesterday"',
      'Past sequences: "She entered and sat down"',
    ],
    formula: 'Subject + V2',
  },
  {
    id: 'past-continuous',
    title: 'Past Continuous',
    category: 'tenses',
    whenToUse: [
      'Action at specific past time: "I was reading at 8 PM"',
      'Interrupted actions: "I was cooking when he called"',
    ],
    formula: 'Subject + was/were + verb-ing',
  },
  {
    id: 'past-perfect',
    title: 'Past Perfect',
    category: 'tenses',
    whenToUse: [
      'Earlier of two past actions: "I had eaten before she came"',
    ],
    formula: 'Subject + had + V3',
  },
  {
    id: 'future-simple',
    title: 'Future Simple (Will)',
    category: 'tenses',
    whenToUse: [
      'Predictions: "It will rain"',
      'Instant decisions: "I will help you"',
    ],
    formula: 'Subject + will + V1',
  },
  {
    id: 'future-continuous',
    title: 'Future Continuous',
    category: 'tenses',
    whenToUse: [
      'Ongoing future action: "I will be studying at 8 PM"',
    ],
    formula: 'Subject + will be + verb-ing',
  },
  {
    id: 'future-perfect',
    title: 'Future Perfect',
    category: 'tenses',
    whenToUse: [
      'Completed before future point: "I will have finished by 5 PM"',
    ],
    formula: 'Subject + will have + V3',
  },
  {
    id: 'going-to-future',
    title: 'Going To Future',
    category: 'tenses',
    whenToUse: [
      'Plans/intentions: "I am going to study abroad"',
      'Predictions with evidence: "It is going to rain" (dark clouds)',
    ],
    formula: 'Subject + am/is/are going to + V1',
  },
  {
    id: 'used-to',
    title: 'Used To',
    category: 'tenses',
    whenToUse: [
      'Past habits no longer true: "I used to smoke"',
      'Past states: "She used to live here"',
    ],
    formula: 'Subject + used to + V1',
  },

  // CONDITIONALS
  {
    id: 'zero-conditional',
    title: 'Zero Conditional - 100% TRUE',
    category: 'conditionals',
    whenToUse: [
      'Facts, rules, scientific truths',
      'Habits',
    ],
    formula: 'If + present, present',
    examples: [
      'If water reaches 100°C, it boils',
      'If you plagiarize, you fail the course',
      'When you heat ice, it melts',
    ],
    commonErrors: [
      { wrong: 'If you mix colors, you will get green', correct: 'If you mix colors, you get green' },
    ],
  },
  {
    id: 'first-conditional',
    title: 'First Conditional - POSSIBLE FUTURE',
    category: 'conditionals',
    whenToUse: [
      'Plans, warnings, predictions (>50% chance)',
    ],
    formula: 'If + present, will + verb',
    examples: [
      'If you study, you will pass',
      'If it rains, graduation will be indoors',
    ],
    specialRules: [
      'NEVER use "will" in the IF clause',
    ],
    commonErrors: [
      { wrong: 'If I will see him...', correct: 'If I see him...' },
    ],
    variations: [
      'might/may/could → less certain',
      'can → ability/permission',
      'should/must → advice/obligation',
      'Unless = if not: "Unless you submit it, it will be late"',
      'In case = precaution: "Take an umbrella in case it rains"',
    ],
  },
  {
    id: 'second-conditional',
    title: 'Second Conditional - IMAGINARY PRESENT/FUTURE',
    category: 'conditionals',
    whenToUse: [
      'Imaginary, impossible, hypothetical situations',
    ],
    formula: 'If + past, would + verb',
    examples: [
      'If I had a million dollars, I would pay tuition',
      'If I lived on campus, I would walk',
    ],
    specialRules: [
      'Use "were" for all subjects',
      '"If I were you..." (advice)',
      'Polite use: "It would be great if you could send the files"',
    ],
  },
  {
    id: 'third-conditional',
    title: 'Third Conditional - IMAGINARY PAST/REGRET',
    category: 'conditionals',
    whenToUse: [
      'Things that DID NOT happen (past regrets)',
    ],
    formula: 'If + had + V3, would have + V3',
    examples: [
      'If I had studied, I would have passed',
      'If they had left early, they would have arrived on time',
    ],
    commonErrors: [
      { wrong: 'If I would have known...', correct: 'If I had known...' },
    ],
    variations: [
      'could have = ability',
      'might have = maybe',
    ],
  },
  {
    id: 'mixed-conditional',
    title: 'Mixed Conditionals - MIXED TIME',
    category: 'conditionals',
    whenToUse: [
      'Past cause → present result',
      'Present trait → past result',
    ],
    examples: [
      'Type 1: If I had studied medicine, I would be a doctor now',
      'Type 2: If I weren\'t afraid of heights, I would have gone climbing',
    ],
  },

  // VOICE
  {
    id: 'active-voice',
    title: 'Active Voice',
    category: 'voice',
    whenToUse: [
      'Clear, direct communication',
      'Doer is important: "Einstein discovered the theory"',
      'Stories and conversation: "She opened the door"',
      'Instructions: "Mix the ingredients carefully"',
    ],
    formula: 'Subject + Verb + Object',
  },
  {
    id: 'passive-voice',
    title: 'Passive Voice',
    category: 'voice',
    whenToUse: [
      'Doer unknown/unimportant: "My car was stolen"',
      'Action/result more important: "The bridge was built in 1995"',
      'Formal/academic writing: "The experiment was conducted"',
      'Polite or avoid blame: "A mistake was made"',
    ],
    formula: 'Subject + be (correct form) + V3 + by + Object',
    specialRules: [
      'Object becomes subject',
      'Subject becomes "by + object" (can be omitted)',
      'Verb changes to "be + V3"',
    ],
    examples: [
      'Active: "John writes the letter" → Passive: "The letter is written (by John)"',
    ],
  },

  // THIRD PERSON SINGULAR
  {
    id: 'third-person-s',
    title: 'Third Person Singular (-s form)',
    category: 'third-person',
    whenToUse: [
      'Habits & Routines: "He walks to school"',
      'Universal Truths: "The sun rises in the east"',
      'Timetables: "The bus arrives at 7"',
      'Permanent Situations: "She lives in Paris"',
      'Likes/Opinions: "He likes music"',
      'Instructions: "She mixes the ingredients"',
      'Headlines: "Team wins championship"',
      'Future Fixed Schedules: "The meeting begins at 10 tomorrow"',
      'Storytelling: "She enters the room"',
      'Stative Verbs: "He knows the answer"',
      'Zero Conditional: "If it rains, he takes a taxi"',
      'Professional Duties: "The teacher checks homework"',
    ],
    whenNotToUse: [
      'Non-third-person singular: "I/You/We/They eat"',
      'Questions: "Does he like coffee?" (only \'does\' has -s)',
      'Negatives: "He doesn\'t eat meat" (only \'doesn\'t\' has -s)',
      'Modal verbs: "He can speak" (not "speaks")',
      'After \'to\': "He wants to eat" (not "to eats")',
      'Present Continuous: "He is eating" (not "eats")',
      'Imperatives: "Open the window" (not "opens")',
    ],
  },

  // UNREAL PAST
  {
    id: 'wish-present',
    title: 'Wish/If only (Present Wish)',
    category: 'unreal-past',
    formula: 'wish + past',
    examples: [
      'I wish I knew the answer',
    ],
  },
  {
    id: 'wish-past',
    title: 'Wish/If only (Past Regret)',
    category: 'unreal-past',
    formula: 'wish + had + V3',
    examples: [
      'I wish I had studied harder',
    ],
  },
  {
    id: 'wish-would',
    title: 'Wish + would (Complaints)',
    category: 'unreal-past',
    examples: [
      'I wish my roommate would stop making noise',
    ],
    specialRules: [
      'CANNOT use "would" about yourself',
    ],
  },
  {
    id: 'its-time',
    title: 'It\'s time...',
    category: 'unreal-past',
    formula: 'It\'s time + past',
    examples: [
      'It\'s time we started the project',
    ],
  },
  {
    id: 'would-rather',
    title: 'Would rather',
    category: 'unreal-past',
    formula: 'would rather + past (for someone else\'s action)',
    examples: [
      'I would rather you didn\'t smoke',
    ],
  },
];
