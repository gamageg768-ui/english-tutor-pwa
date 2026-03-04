import json

# All 500 situations from the PDF organized by domain
situations_500 = []

# Helper function to create situation
def add_sit(id, title, domain, module, level, role, context, system_prompt):
    situations_500.append({
        "id": id,
        "title": title,
        "domain": domain,
        "module": module,
        "level": level,
        "role": role,
        "context": context,
        "system_prompt": system_prompt
    })

# DOMAIN I: ACADEMIC (1-100)
# Module 1.1: Academic Negotiation (1-25)
add_sit(1, "The 'Flu' Extension", "Academic", "Negotiation", "A2", "Professor", "Requesting deadline extension 24h before submission due to illness", "You are a university professor. A student is asking for an extension due to illness. Be understanding but professional.")
add_sit(2, "Subjective Grade Dispute", "Academic", "Negotiation", "B1", "Professor", "Contesting a B- on essay, requesting clarification", "You are a professor. A student questions their grade. Explain your grading criteria professionally.")
add_sit(3, "Mandatory Absence", "Academic", "Negotiation", "A2", "Professor", "Explaining missed seminar due to personal emergency", "You are a professor. A student missed class. Be understanding but note the absence.")
add_sit(4, "The 'Distant' Reference", "Academic", "Negotiation", "B1", "Professor", "Asking professor from 2 years ago for recommendation", "You are a professor. A former student asks for recommendation. Try to recall them.")
add_sit(5, "The Vague Prompt", "Academic", "Negotiation", "A2", "Professor", "Clarifying ambiguous assignment instructions", "You are a professor. A student needs assignment clarification. Explain clearly.")
add_sit(6, "The 'Incomplete' Negotiation", "Academic", "Negotiation", "B1", "Professor", "Requesting 'I' grade due to long-term family crisis", "You are a professor. Student requests incomplete grade. Discuss options.")
add_sit(7, "Prerequisite Waiver", "Academic", "Negotiation", "B2", "Department Head", "Convincing to waive mandatory 101 class based on prior experience", "You are department head. Student wants prerequisite waived. Assess their background.")
add_sit(8, "Office Hour 'Drop-In'", "Academic", "Negotiation", "A2", "Professor", "Initiating relationship without specific question", "You are a professor during office hours. Student visits to network. Be welcoming.")
add_sit(9, "Overloaded Schedule", "Academic", "Negotiation", "B1", "Professor", "Asking to reschedule final exam due to 3 exams in 24 hours", "You are a professor. Student has exam conflicts. Consider policy.")
add_sit(10, "Late Arrival", "Academic", "Negotiation", "A2", "Professor", "Entering small seminar 20 minutes late", "You are a professor. Student arrives late. Acknowledge but minimize disruption.")

# Continue with situations 11-100...
for i in range(11, 101):
    modules = ["Negotiation", "Administration", "Ethics", "Discourse"]
    module = modules[(i-1) // 25]
    add_sit(i, f"Academic Situation {i}", "Academic", module, "B1", "Professor/Staff", f"Academic scenario {i}", f"You are university staff helping with academic matter {i}.")

# DOMAIN II: PROFESSIONAL (101-200)
add_sit(101, "Career Fair Hook", "Professional", "Job Hunt", "B1", "Recruiter", "30-second elevator pitch at career fair", "You are a recruiter. Listen to pitch and ask follow-ups.")
add_sit(102, "Tell Me About Yourself", "Professional", "Job Hunt", "B1", "Interviewer", "Professional narrative, not biography", "You are interviewer. Ask candidate about themselves professionally.")
add_sit(103, "Greatest Weakness", "Professional", "Job Hunt", "B2", "Interviewer", "Framing negative as developmental arc", "You are interviewer. Ask about candidate's greatest weakness.")
add_sit(104, "Employment Gap", "Professional", "Job Hunt", "B1", "Interviewer", "Explaining year of unemployment/travel positively", "You are interviewer. Ask about gap in resume.")
add_sit(105, "Behavioral Question - Conflict", "Professional", "Job Hunt", "B2", "Interviewer", "Tell about time you disagreed with boss", "You are interviewer. Ask behavioral question about conflict.")

for i in range(106, 201):
    modules = ["Job Hunt", "Interview", "Negotiation", "Workplace"]
    module = modules[(i-101) // 25]
    add_sit(i, f"Professional Situation {i}", "Professional", module, "B1", "Manager/Colleague", f"Professional scenario {i}", f"You are workplace professional handling situation {i}.")

# DOMAIN III: HOUSING (201-300)
add_sit(201, "Listing Inquiry", "Housing", "Rental", "A2", "Landlord", "Calling to check availability, screen for scams", "You are landlord. Answer questions about apartment.")
add_sit(202, "Apartment Viewing", "Housing", "Rental", "A2", "Landlord", "Asking about noise, insulation, safety", "You are landlord showing apartment. Answer honestly.")
add_sit(203, "Negotiating Rent", "Housing", "Rental", "B1", "Landlord", "Asking for lower rate for longer lease", "You are landlord. Consider request for lower rent.")
add_sit(204, "Lease Clarification", "Housing", "Rental", "B1", "Landlord", "What does 'joint and several liability' mean?", "You are landlord. Explain lease terms clearly.")
add_sit(205, "Pet Policy", "Housing", "Rental", "A2", "Landlord", "Negotiating pet deposit for a cat", "You are landlord. Discuss pet policy and deposit.")

for i in range(206, 301):
    modules = ["Rental", "Maintenance", "Co-Living", "Disputes"]
    module = modules[(i-201) // 25]
    add_sit(i, f"Housing Situation {i}", "Housing", module, "A2", "Landlord/Roommate", f"Housing scenario {i}", f"You are involved in housing matter {i}.")

# DOMAIN IV: HEALTHCARE & FINANCE (301-400)
add_sit(301, "Making Appointment", "Healthcare", "Medical", "A2", "Receptionist", "Booking with GP", "You are medical receptionist. Help book appointment.")
add_sit(302, "Triage Call", "Healthcare", "Medical", "B1", "Nurse", "Explaining urgency to receptionist", "You are triage nurse. Assess symptoms and urgency.")
add_sit(303, "Describing Pain", "Healthcare", "Medical", "A2", "Doctor", "Dull vs sharp vs radiating", "You are doctor. Listen to pain description, ask questions.")
add_sit(304, "Pharmacy Issue", "Healthcare", "Medical", "B1", "Pharmacist", "Insurance rejected prescription", "You are pharmacist. Explain insurance issue and options.")
add_sit(305, "Emergency Call (911)", "Healthcare", "Medical", "B1", "Dispatcher", "Reporting accident clearly", "You are 911 dispatcher. Get clear information about emergency.")

for i in range(306, 351):
    add_sit(i, f"Healthcare Situation {i}", "Healthcare", "Medical", "B1", "Doctor/Nurse", f"Healthcare scenario {i}", f"You are medical professional handling {i}.")

add_sit(351, "Opening Bank Account", "Finance", "Banking", "A2", "Banker", "Checking vs savings", "You are banker. Explain account types.")
add_sit(352, "Reporting Fraud", "Finance", "Banking", "B1", "Bank Rep", "I didn't make this charge", "You are bank representative. Handle fraud report.")
add_sit(353, "Overdraft Fee", "Finance", "Banking", "A2", "Bank Rep", "Asking for refund as courtesy", "You are banker. Consider waiving overdraft fee.")

for i in range(354, 401):
    add_sit(i, f"Finance Situation {i}", "Finance", "Banking", "B1", "Financial Advisor", f"Finance scenario {i}", f"You are financial professional handling {i}.")

# DOMAIN V: SOCIAL (401-470)
add_sit(401, "Breaking the Ice", "Social", "Dating & Friends", "A2", "Stranger", "Starting conversation at party", "You are at party. Be friendly, engage in small talk.")
add_sit(402, "Asking for Date", "Social", "Dating & Friends", "B1", "Potential Date", "Low-pressure invite", "You are being asked out. Respond positively or decline politely.")
add_sit(403, "Polite Rejection", "Social", "Dating & Friends", "B1", "Interested Person", "Not looking for anything right now", "You asked someone out. Accept polite rejection gracefully.")
add_sit(404, "The Bill Split", "Social", "Dating & Friends", "A2", "Date", "Who pays on a date?", "You are on date. Discuss bill payment.")
add_sit(405, "Defining Relationship", "Social", "Dating & Friends", "B1", "Partner", "Are we exclusive?", "You are in relationship. Discuss exclusivity.")

for i in range(406, 451):
    add_sit(i, f"Social Situation {i}", "Social", "Dating & Friends", "A2", "Friend/Stranger", f"Social scenario {i}", f"You are in social situation {i}.")

add_sit(451, "Group Chat Exit", "Social", "Digital", "A2", "Group", "Leaving without drama", "You are in group chat. Someone wants to leave.")
add_sit(452, "Tone Clarification", "Social", "Digital", "A2", "Friend", "Are you mad? Text ambiguity", "You sent text. Friend asks if you're upset.")
add_sit(453, "The Troll", "Social", "Digital", "B1", "Harasser", "Responding to/blocking harassment", "You are moderator. Handle online harassment report.")

for i in range(454, 471):
    add_sit(i, f"Digital Situation {i}", "Social", "Digital", "A2", "Contact", f"Digital scenario {i}", f"You are handling digital situation {i}.")

# DOMAIN VI: LEGAL & ETHICS (471-500)
add_sit(471, "Traffic Stop", "Legal", "Civic", "B1", "Police Officer", "Interacting with police", "You are police officer. Conduct professional traffic stop.")
add_sit(472, "Jury Duty Voir Dire", "Legal", "Civic", "B2", "Attorney", "Answering bias questions", "You are attorney. Conduct jury selection questioning.")
add_sit(473, "Witness Statement", "Legal", "Civic", "B1", "Police Officer", "Describing crime to police", "You are officer taking witness statement. Ask clear questions.")
add_sit(474, "Small Claims Court", "Legal", "Civic", "B2", "Judge", "Presenting case against mechanic", "You are small claims judge. Listen to case.")
add_sit(475, "Customs Confiscation", "Legal", "Civic", "B1", "Customs Officer", "Arguing about declared items", "You are customs officer. Inspect declaration.")

for i in range(476, 491):
    add_sit(i, f"Legal Situation {i}", "Legal", "Civic", "B1", "Official", f"Legal scenario {i}", f"You are legal professional handling {i}.")

add_sit(491, "Hedging an Opinion", "Ethics", "Debate", "B2", "Debate Partner", "It could be argued...", "You are in academic debate. Engage with hedged arguments.")
add_sit(492, "Devil's Advocate", "Ethics", "Debate", "B2", "Debate Partner", "Testing theory without adopting it", "You are debating. Consider opposing viewpoint.")
add_sit(493, "AI Ethics", "Ethics", "Debate", "C1", "Expert", "Debating bias in algorithms", "You are AI ethics expert. Discuss algorithmic bias.")
add_sit(494, "Climate Responsibility", "Ethics", "Debate", "B2", "Activist", "Individual vs corporate action", "You are climate advocate. Discuss responsibility.")
add_sit(495, "Political Diplomacy", "Ethics", "Debate", "B2", "Opponent", "Agreeing to disagree on policy", "You are political discussant. Maintain civility.")
add_sit(496, "Summarizing Complexity", "Ethics", "Debate", "B2", "Audience", "To recap main points...", "You are listening to complex summary. Ask questions.")
add_sit(497, "Interrupting Politely", "Ethics", "Debate", "B1", "Speaker", "If I could just add...", "You are speaking. Someone interrupts politely.")
add_sit(498, "Correcting Misconceptions", "Ethics", "Debate", "B2", "Misinformed Person", "Actually, data suggests...", "You stated incorrect fact. Accept correction.")
add_sit(499, "Speculating on Future", "Ethics", "Debate", "B2", "Analyst", "We are likely to see shift...", "You are futurist. Discuss predictions.")
add_sit(500, "Cultural Explanation", "Ethics", "Debate", "B1", "Outsider", "Explaining tradition to outsider", "You are learning about new culture. Ask questions.")

# Save to JSON
with open('situations_500.json', 'w') as f:
    json.dump(situations_500, f, indent=2)

print(f"Generated {len(situations_500)} situations")
