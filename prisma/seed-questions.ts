export type OptionSeed = { text: string; correct?: boolean; explanation?: string };
export type QuestionSeed = {
  stem: string;
  vignette?: string;
  leadIn: string;
  options: OptionSeed[];
  explanation: string;
  learningPoints: string[];
  references?: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
  topic: string;
  tags?: string[];
  niceReference?: string;
};

export const demoQuestions: QuestionSeed[] = [
  // ---------------------------------------------------------------- Cardiology
  {
    vignette:
      "A 72-year-old man presents with a three-week history of worsening breathlessness on exertion, orthopnoea and ankle swelling. He has a history of a myocardial infarction five years ago.",
    stem:
      "On examination he has a raised JVP, bilateral basal crackles and pitting oedema to the knees.",
    leadIn: "What is the most appropriate initial investigation?",
    options: [
      { text: "Serum NT-proBNP", correct: true, explanation: "First-line test to guide urgency of referral for echocardiography in suspected chronic heart failure." },
      { text: "Cardiac catheterisation", explanation: "Invasive and not first-line for initial diagnosis of heart failure." },
      { text: "24-hour ECG tape", explanation: "Useful for arrhythmia, not for diagnosing heart failure itself." },
      { text: "Exercise tolerance test", explanation: "Not appropriate as a first-line diagnostic test in this presentation." },
      { text: "Chest CT with contrast", explanation: "Not indicated as first-line; a chest X-ray would be more appropriate alongside NT-proBNP." },
    ],
    explanation:
      "In suspected chronic heart failure, NT-proBNP is used first-line to determine how urgently the patient should be referred for specialist assessment and echocardiography. A very high level warrants a two-week referral.",
    learningPoints: [
      "NT-proBNP is a first-line triage test, not a diagnostic test in isolation.",
      "Echocardiography remains required to confirm the diagnosis and classify heart failure type.",
      "Very high NT-proBNP should prompt an urgent (2-week) specialist referral.",
    ],
    difficulty: "MEDIUM",
    topic: "Heart Failure",
    tags: ["heart-failure", "chronic heart failure", "cardiology"],
    niceReference: "NG106",
  },
  {
    vignette:
      "A 58-year-old woman presents to the emergency department with sudden-onset central crushing chest pain radiating to her left arm, associated with sweating and nausea, ongoing for 45 minutes.",
    stem: "Her ECG shows 3mm ST-elevation in leads II, III and aVF.",
    leadIn: "What is the most appropriate immediate management?",
    options: [
      { text: "Primary percutaneous coronary intervention (PCI)", correct: true, explanation: "STEMI with PCI available within 120 minutes should proceed straight to primary PCI." },
      { text: "Thrombolysis with alteplase", explanation: "Only preferred if primary PCI cannot be delivered within 120 minutes of diagnosis." },
      { text: "Oral aspirin alone and outpatient cardiology review", explanation: "Inadequate — this is a STEMI requiring emergency reperfusion." },
      { text: "CT coronary angiogram", explanation: "Not appropriate in the acute STEMI setting; delays definitive treatment." },
      { text: "Discharge with GTN spray", explanation: "Inappropriate and dangerous in a confirmed STEMI." },
    ],
    explanation:
      "This is an inferior STEMI (ST elevation in II, III, aVF). Primary PCI is the treatment of choice when it can be delivered within 120 minutes of the time thrombolysis could have been given.",
    learningPoints: [
      "ST elevation in II, III, aVF indicates an inferior STEMI.",
      "Primary PCI is preferred over thrombolysis when deliverable within 120 minutes.",
      "Dual antiplatelet therapy and analgesia should be given while arranging PCI.",
    ],
    difficulty: "MEDIUM",
    topic: "Acute Coronary Syndrome",
    tags: ["STEMI", "acute coronary syndrome", "cardiology"],
  },
  {
    vignette:
      "A 68-year-old man with known atrial fibrillation attends for a routine review. His heart rate is 110 bpm, irregularly irregular, and he reports mild palpitations but no chest pain or syncope.",
    stem: "He is haemodynamically stable.",
    leadIn: "What is the most appropriate first-line management strategy?",
    options: [
      { text: "Rate control with a beta-blocker", correct: true, explanation: "Rate control is first-line for most patients with atrial fibrillation." },
      { text: "Immediate DC cardioversion", explanation: "Reserved for haemodynamic instability or a clear rhythm-control strategy after appropriate work-up." },
      { text: "Flecainide as a 'pill-in-the-pocket'", explanation: "Used in selected paroxysmal AF patients under specialist guidance, not first-line here." },
      { text: "No treatment required", explanation: "Untreated rapid AF risks tachycardia-related complications and stroke." },
      { text: "IV amiodarone", explanation: "Not first-line in a stable patient; reserved for unstable arrhythmia or rhythm control in specific settings." },
    ],
    explanation:
      "For most patients with atrial fibrillation, a rate-control strategy (typically a beta-blocker) is first-line, alongside consideration of anticoagulation based on stroke risk scoring.",
    learningPoints: [
      "Rate control is preferred first-line management for most AF patients.",
      "Anticoagulation decisions should be guided by a validated stroke risk score.",
      "Rhythm control may be considered in select patients, particularly if symptomatic despite rate control.",
    ],
    difficulty: "EASY",
    topic: "Arrhythmias",
    tags: ["atrial fibrillation", "arrhythmia", "cardiology"],
  },
  {
    vignette:
      "A 61-year-old Black man is found to have a clinic blood pressure of 158/96 mmHg on three separate occasions, confirmed with ambulatory monitoring.",
    stem: "He has no other significant past medical history.",
    leadIn: "What is the most appropriate first-line antihypertensive?",
    options: [
      { text: "Calcium channel blocker", correct: true, explanation: "First-line in patients over 55 or of Black African/Caribbean family origin, regardless of age." },
      { text: "ACE inhibitor", explanation: "First-line in younger patients or those with type 2 diabetes, not typically first-line here." },
      { text: "Thiazide-like diuretic", explanation: "Usually a later step rather than first-line in this group." },
      { text: "Beta-blocker", explanation: "Not first-line for uncomplicated hypertension." },
      { text: "Alpha-blocker", explanation: "Reserved for resistant hypertension, not first-line." },
    ],
    explanation:
      "Calcium channel blockers are first-line for patients aged over 55, or of Black African or African-Caribbean family origin at any age, in the absence of type 2 diabetes.",
    learningPoints: [
      "First-line antihypertensive choice depends on age, ethnicity and diabetes status.",
      "Calcium channel blockers are first-line for over-55s or Black African/Caribbean patients.",
      "ACE inhibitors/ARBs are typically first-line for younger patients and those with type 2 diabetes.",
    ],
    difficulty: "MEDIUM",
    topic: "Valvular & Infective Heart Disease",
    tags: ["hypertension", "cardiology"],
  },
  {
    vignette:
      "A 45-year-old intravenous drug user presents with fever, malaise and a new pansystolic murmur. Examination reveals splinter haemorrhages and tender nodules on his finger pulps.",
    stem: "Blood cultures are pending.",
    leadIn: "What is the most likely diagnosis?",
    options: [
      { text: "Infective endocarditis", correct: true, explanation: "Fever, new murmur, splinter haemorrhages and Osler's nodes in an IVDU are classic features." },
      { text: "Rheumatic fever", explanation: "Less likely given the risk factors and specific peripheral stigmata described." },
      { text: "Systemic lupus erythematosus", explanation: "Does not typically present with a new murmur and these peripheral stigmata." },
      { text: "Pericarditis", explanation: "Would present with pleuritic chest pain and a pericardial rub, not a new murmur with these stigmata." },
      { text: "Takayasu arteritis", explanation: "A large-vessel vasculitis, not consistent with this acute presentation." },
    ],
    explanation:
      "This presentation is classic for infective endocarditis, particularly in an intravenous drug user (right-sided valve involvement is common). The modified Duke criteria combine clinical, microbiological and echocardiographic findings to support the diagnosis.",
    learningPoints: [
      "IV drug use is a major risk factor for infective endocarditis, often affecting the tricuspid valve.",
      "Osler's nodes (tender) and Janeway lesions (painless) are classic peripheral stigmata.",
      "The modified Duke criteria are used to support the diagnosis.",
    ],
    difficulty: "HARD",
    topic: "Valvular & Infective Heart Disease",
    tags: ["infective endocarditis", "cardiology"],
  },

  // ---------------------------------------------------------------- Respiratory
  {
    vignette:
      "A 24-year-old woman with known asthma presents with acute breathlessness and wheeze. She can complete sentences and her peak flow is 65% of her predicted best. Respiratory rate is 22/min and heart rate 100 bpm.",
    stem: "She has already had back-to-back salbutamol nebulisers with some improvement.",
    leadIn: "Which severity category best describes this presentation?",
    options: [
      { text: "Moderate asthma exacerbation", correct: true, explanation: "Peak flow 50–75% predicted with normal speech and no life-threatening features fits moderate severity." },
      { text: "Severe asthma exacerbation", explanation: "Severe would include peak flow 33–50%, inability to complete sentences, RR ≥25 or HR ≥110." },
      { text: "Life-threatening asthma", explanation: "Would show a silent chest, cyanosis, exhaustion, or peak flow <33%." },
      { text: "Near-fatal asthma", explanation: "Defined by raised PaCO2 and/or requiring ventilation — not present here." },
      { text: "Well-controlled asthma", explanation: "This is an acute exacerbation, not baseline control." },
    ],
    explanation:
      "A peak flow of 50–75% predicted, with normal speech and no markers of severe or life-threatening disease, is classified as a moderate asthma exacerbation.",
    learningPoints: [
      "Peak flow percentage and ability to complete sentences are key severity markers.",
      "Severe asthma: PEF 33–50%, RR ≥25, HR ≥110, cannot complete sentences.",
      "Life-threatening asthma: silent chest, cyanosis, exhaustion, PEF <33%, SpO2 <92%.",
    ],
    difficulty: "MEDIUM",
    topic: "Asthma",
    tags: ["asthma", "respiratory"],
    niceReference: "NG80",
  },
  {
    vignette:
      "A 67-year-old man with a 40 pack-year smoking history and known COPD presents with increased breathlessness, cough and a change in sputum colour to green over two days.",
    stem: "He is using his rescue inhalers more frequently but is not acutely hypoxic.",
    leadIn: "What is the most appropriate initial management?",
    options: [
      { text: "Oral prednisolone and an antibiotic if sputum is purulent", correct: true, explanation: "Standard management of an infective COPD exacerbation with purulent sputum." },
      { text: "Long-term home oxygen therapy", explanation: "Not indicated based on a single exacerbation without confirmed chronic hypoxia." },
      { text: "Immediate non-invasive ventilation", explanation: "Reserved for respiratory failure, not indicated here." },
      { text: "Stop all inhalers", explanation: "Inappropriate and would worsen symptoms." },
      { text: "Chest physiotherapy alone", explanation: "May help symptomatically but does not address the infective exacerbation adequately alone." },
    ],
    explanation:
      "An infective exacerbation of COPD with purulent sputum is treated with a short course of oral corticosteroids and antibiotics, alongside increased bronchodilator use.",
    learningPoints: [
      "Purulent sputum is the key indicator for antibiotics in a COPD exacerbation.",
      "Oral corticosteroids reduce recovery time in exacerbations.",
      "Assess for signs of respiratory failure requiring escalation.",
    ],
    difficulty: "EASY",
    topic: "COPD",
    tags: ["copd", "respiratory"],
  },
  {
    vignette:
      "A 79-year-old woman presents with fever, productive cough and pleuritic chest pain. She is confused (new for her), respiratory rate 24/min, blood pressure 88/58 mmHg, urea 8.2 mmol/L.",
    stem: "A chest X-ray confirms right lower lobe consolidation.",
    leadIn: "What is her CURB-65 score?",
    options: [
      { text: "4", correct: true, explanation: "Confusion (1) + Urea >7 (1) + RR ≥30? No, RR is 24 so 0 here — reassess: Confusion(1)+Urea(1)+BP<90systolic or ≤60diastolic(1)+Age≥65(1)=4." },
      { text: "2", explanation: "Underestimates the number of positive criteria present." },
      { text: "3", explanation: "Also underestimates; four criteria are met in this vignette." },
      { text: "1", explanation: "Far too low given the multiple abnormal findings described." },
      { text: "5", explanation: "Respiratory rate of 24 does not meet the ≥30 threshold, so the maximum of 5 is not reached." },
    ],
    explanation:
      "CURB-65 = Confusion (1) + Urea >7 mmol/L (1) + Respiratory rate ≥30 (not met, 0) + Blood pressure <90 systolic or ≤60 diastolic (1) + Age ≥65 (1) = 4, indicating high severity and need for hospital admission, likely with ICU/HDU discussion.",
    learningPoints: [
      "CURB-65 score guides site-of-care decisions in community-acquired pneumonia.",
      "A score of 3 or more indicates high-severity pneumonia requiring hospital admission.",
      "Respiratory rate threshold for a CURB-65 point is ≥30/min, not 24/min.",
    ],
    difficulty: "HARD",
    topic: "Pneumonia",
    tags: ["pneumonia", "CURB-65", "respiratory"],
  },
  {
    vignette:
      "A 34-year-old woman who is 3 weeks post-partum presents with sudden-onset pleuritic chest pain and breathlessness. She is tachycardic at 110 bpm with a respiratory rate of 24/min.",
    stem: "Her Wells score for pulmonary embolism is calculated as high probability.",
    leadIn: "What is the most appropriate next investigation?",
    options: [
      { text: "CT pulmonary angiogram (CTPA)", correct: true, explanation: "First-line imaging when PE is likely (high Wells score)." },
      { text: "D-dimer", explanation: "Not useful when PE is already deemed likely on clinical scoring — proceed straight to imaging." },
      { text: "Ventilation-perfusion (V/Q) scan", explanation: "An alternative when CTPA is contraindicated (e.g. renal impairment, contrast allergy), not first-line here." },
      { text: "Chest X-ray alone", explanation: "Useful to exclude other pathology but does not diagnose PE." },
      { text: "Echocardiography", explanation: "Useful in massive PE with haemodynamic compromise, not the first investigation of choice here." },
    ],
    explanation:
      "When clinical probability of PE is high (Wells score), the patient should proceed directly to CTPA rather than D-dimer testing, alongside starting interim anticoagulation while awaiting the scan.",
    learningPoints: [
      "D-dimer is only useful when clinical probability of PE is low/unlikely.",
      "CTPA is first-line imaging when PE is clinically likely.",
      "Interim anticoagulation should be started while awaiting confirmatory imaging unless contraindicated.",
    ],
    difficulty: "MEDIUM",
    topic: "Pulmonary Embolism & Pneumothorax",
    tags: ["pulmonary embolism", "respiratory"],
  },
  {
    vignette:
      "A 22-year-old tall, thin man presents with sudden-onset right-sided pleuritic chest pain and breathlessness. He has no significant past medical history. Chest X-ray shows a 1.5cm rim of air at the right lung edge with no mediastinal shift.",
    stem: "He is not breathless at rest and has no signs of haemodynamic compromise.",
    leadIn: "What is the most appropriate initial management?",
    options: [
      { text: "Conservative management with outpatient review", correct: true, explanation: "Small primary spontaneous pneumothorax with minimal symptoms can be managed conservatively." },
      { text: "Immediate large-bore chest drain", explanation: "Not required for a small, minimally symptomatic primary pneumothorax." },
      { text: "Needle decompression", explanation: "Reserved for suspected tension pneumothorax, not indicated here." },
      { text: "Thoracotomy", explanation: "Reserved for recurrent or complex cases, not first presentation." },
      { text: "Discharge with no follow-up", explanation: "Follow-up is required even with conservative management." },
    ],
    explanation:
      "A small (<2cm), minimally symptomatic primary spontaneous pneumothorax in a patient without significant breathlessness can be managed conservatively with outpatient follow-up.",
    learningPoints: [
      "Management of pneumothorax depends on size, symptoms and whether it is primary or secondary.",
      "Tension pneumothorax is a clinical diagnosis requiring immediate needle decompression.",
      "Conservative management is appropriate for small, minimally symptomatic primary pneumothoraces.",
    ],
    difficulty: "MEDIUM",
    topic: "Pulmonary Embolism & Pneumothorax",
    tags: ["pneumothorax", "respiratory"],
  },

  // ---------------------------------------------------------------- Endocrinology
  {
    vignette:
      "A 54-year-old man with a BMI of 31 is diagnosed with type 2 diabetes mellitus after an HbA1c of 62 mmol/mol. He has no contraindications to any diabetic medications.",
    stem: "Lifestyle modification alone has not achieved adequate glycaemic control after 3 months.",
    leadIn: "What is the most appropriate first-line pharmacological treatment?",
    options: [
      { text: "Metformin", correct: true, explanation: "First-line pharmacological treatment for type 2 diabetes in the absence of contraindications." },
      { text: "Gliclazide", explanation: "Typically used as an add-on if metformin alone is insufficient or not tolerated." },
      { text: "Insulin", explanation: "Not first-line in newly diagnosed type 2 diabetes without acute decompensation." },
      { text: "SGLT2 inhibitor monotherapy", explanation: "Considered first-line only in specific circumstances (e.g. established cardiovascular disease); metformin remains standard first-line otherwise." },
      { text: "Pioglitazone", explanation: "Not first-line; used later in the treatment pathway." },
    ],
    explanation:
      "Metformin is first-line pharmacological therapy for type 2 diabetes unless contraindicated (e.g. significant renal impairment) or not tolerated.",
    learningPoints: [
      "Metformin remains first-line for type 2 diabetes management.",
      "SGLT2 inhibitors may be considered first-line alongside metformin in patients with established cardiovascular disease.",
      "HbA1c targets should be individualised.",
    ],
    difficulty: "EASY",
    topic: "Diabetes Mellitus",
    tags: ["type 2 diabetes", "endocrinology"],
    niceReference: "NG28",
  },
  {
    vignette:
      "A 19-year-old woman with type 1 diabetes presents unwell with vomiting, abdominal pain and confusion. Capillary glucose is 28 mmol/L, blood ketones 5.2 mmol/L, and venous pH is 7.15.",
    stem: "She is tachycardic and clinically dehydrated.",
    leadIn: "What is the most appropriate first step in management?",
    options: [
      { text: "IV 0.9% sodium chloride fluid resuscitation", correct: true, explanation: "Fluid resuscitation is the immediate first step in DKA management, before starting the insulin infusion." },
      { text: "Subcutaneous rapid-acting insulin", explanation: "IV fixed-rate insulin infusion is used in DKA, not subcutaneous insulin, and fluids come first." },
      { text: "Oral rehydration", explanation: "Inadequate given her clinical dehydration and reduced conscious level risk — IV fluids are required." },
      { text: "IV sodium bicarbonate", explanation: "Not routinely used in DKA management." },
      { text: "Immediate potassium bolus", explanation: "Potassium is added to fluids once levels are known and urine output confirmed, never as a bolus." },
    ],
    explanation:
      "In diabetic ketoacidosis, initial management prioritises IV fluid resuscitation (0.9% sodium chloride), followed by a fixed-rate intravenous insulin infusion, with careful potassium monitoring and replacement.",
    learningPoints: [
      "DKA management follows the sequence: fluids first, then fixed-rate IV insulin.",
      "Potassium must be monitored closely and replaced once levels and renal function are known.",
      "Look for and treat the underlying precipitant (e.g. infection, missed insulin doses).",
    ],
    difficulty: "HARD",
    topic: "Diabetes Mellitus",
    tags: ["DKA", "diabetes", "endocrinology"],
  },
  {
    vignette:
      "A 45-year-old woman presents with fatigue, weight gain, cold intolerance and constipation over several months. TSH is elevated at 12 mU/L with a low free T4.",
    stem: "She has no other significant past medical history.",
    leadIn: "What is the most appropriate management?",
    options: [
      { text: "Start levothyroxine, titrating dose against TSH", correct: true, explanation: "Standard first-line treatment for primary hypothyroidism, with dose titrated against TSH response." },
      { text: "Start carbimazole", explanation: "Used to treat hyperthyroidism, not hypothyroidism." },
      { text: "Radioiodine therapy", explanation: "Used to treat hyperthyroidism, not appropriate here." },
      { text: "Observe and repeat TSH in 12 months", explanation: "Overt hypothyroidism with symptoms and clearly abnormal TSH/T4 warrants treatment now." },
      { text: "High-dose corticosteroids", explanation: "Not indicated for primary hypothyroidism." },
    ],
    explanation:
      "Primary hypothyroidism (raised TSH, low free T4) with symptoms is treated with levothyroxine replacement, starting at an appropriate dose and titrating against TSH response every few weeks.",
    learningPoints: [
      "Primary hypothyroidism shows a raised TSH with a low free T4.",
      "Levothyroxine dose is titrated against TSH, typically rechecked 6–8 weeks after a dose change.",
      "Lower starting doses are used in elderly patients or those with cardiac disease.",
    ],
    difficulty: "EASY",
    topic: "Thyroid Disease",
    tags: ["hypothyroidism", "endocrinology"],
  },
  {
    vignette:
      "A 38-year-old woman with known Addison's disease presents to the emergency department with vomiting, hypotension (82/50 mmHg) and confusion following a viral gastroenteritis illness.",
    stem: "She has been unable to keep her oral hydrocortisone down for 24 hours.",
    leadIn: "What is the most appropriate immediate management?",
    options: [
      { text: "IV hydrocortisone and IV fluid resuscitation", correct: true, explanation: "This is an adrenal (Addisonian) crisis requiring immediate IV hydrocortisone and fluids." },
      { text: "Oral fludrocortisone only", explanation: "Inadequate — she needs immediate parenteral steroid replacement in a crisis." },
      { text: "IV insulin and dextrose", explanation: "Used in hyperkalaemia management, not the primary treatment for adrenal crisis." },
      { text: "Await cortisol level before treating", explanation: "Treatment must not be delayed for results in suspected adrenal crisis — treat immediately." },
      { text: "Discharge with an increased oral hydrocortisone dose", explanation: "Unsafe; she requires emergency parenteral treatment and admission." },
    ],
    explanation:
      "This is an adrenal (Addisonian) crisis, a medical emergency. Treatment should not be delayed for confirmatory blood results — give IV hydrocortisone immediately alongside IV fluid resuscitation.",
    learningPoints: [
      "Adrenal crisis is a medical emergency treated with immediate IV hydrocortisone.",
      "Intercurrent illness requires 'sick day rules' — doubling oral steroid doses — to try to prevent crisis.",
      "Do not delay treatment awaiting cortisol results in suspected crisis.",
    ],
    difficulty: "HARD",
    topic: "Adrenal Disease",
    tags: ["Addison's disease", "adrenal crisis", "endocrinology"],
  },
  {
    vignette:
      "A 70-year-old man with chronic kidney disease has a routine blood test showing a potassium of 6.8 mmol/L. ECG shows tented T waves and a widened QRS complex.",
    stem: "He is haemodynamically stable but the ECG changes are new.",
    leadIn: "What is the most appropriate immediate treatment to stabilise the cardiac membrane?",
    options: [
      { text: "IV calcium gluconate", correct: true, explanation: "Cardioprotective — stabilises the myocardial cell membrane against arrhythmia risk, given first when ECG changes are present." },
      { text: "IV insulin with dextrose", explanation: "Shifts potassium intracellularly, but does not stabilise the cardiac membrane — given after calcium gluconate." },
      { text: "Nebulised salbutamol", explanation: "An adjunct to shift potassium intracellularly, not the immediate priority with ECG changes present." },
      { text: "Oral calcium resonium", explanation: "Removes potassium from the body slowly over days — not for acute management." },
      { text: "IV furosemide alone", explanation: "May help increase potassium excretion but does not address the acute membrane-stabilisation priority." },
    ],
    explanation:
      "When hyperkalaemia causes ECG changes, IV calcium gluconate is given first to stabilise the cardiac membrane, followed by insulin-dextrose and other measures to reduce serum potassium.",
    learningPoints: [
      "ECG changes in hyperkalaemia mean cardiac membrane stabilisation (IV calcium) is the immediate priority.",
      "Insulin-dextrose and nebulised salbutamol shift potassium intracellularly but do not protect the myocardium directly.",
      "Definitive potassium removal may require calcium resonium or dialysis in resistant cases.",
    ],
    difficulty: "HARD",
    topic: "Electrolyte Disturbance",
    tags: ["hyperkalaemia", "endocrinology", "renal"],
  },

  // ---------------------------------------------------------------- Infectious Diseases
  {
    vignette:
      "A 65-year-old man presents with fever, hypotension (85/50 mmHg) and confusion, three days after starting antibiotics for a urinary tract infection.",
    stem: "His lactate is 4.5 mmol/L.",
    leadIn: "What is the most appropriate immediate management bundle?",
    options: [
      { text: "The Sepsis Six: oxygen, blood cultures, IV antibiotics, IV fluids, lactate measurement, urine output monitoring", correct: true, explanation: "The Sepsis Six bundle should be delivered within one hour of recognising sepsis." },
      { text: "Oral antibiotics and outpatient review in 48 hours", correct: false, explanation: "Wholly inadequate for a patient with signs of septic shock." },
      { text: "Await formal microbiology culture results before treating", explanation: "Treatment should never be delayed for culture results in suspected sepsis." },
      { text: "Single dose of IV paracetamol only", explanation: "Does not address the underlying sepsis." },
      { text: "Immediate surgical exploration", explanation: "Not indicated without evidence of a surgical source requiring intervention." },
    ],
    explanation:
      "This patient meets criteria for sepsis with a raised lactate and hypotension, suggesting possible septic shock. The Sepsis Six bundle should be completed within one hour to reduce mortality.",
    learningPoints: [
      "The Sepsis Six comprises three tests (blood cultures, lactate, urine output) and three treatments (oxygen, IV fluids, IV antibiotics).",
      "Lactate >4 mmol/L or persistent hypotension after fluids suggests septic shock.",
      "Early senior review is recommended for high-risk sepsis presentations.",
    ],
    difficulty: "MEDIUM",
    topic: "Sepsis",
    tags: ["sepsis", "infectious disease"],
    niceReference: "NG51",
  },
  {
    vignette:
      "A 40-year-old man presents with a red, warm, tender, swollen area on his right lower leg that has spread over two days, with associated fever. There is no discharge or abscess on examination.",
    stem: "He has no known drug allergies.",
    leadIn: "What is the most appropriate first-line antibiotic?",
    options: [
      { text: "Flucloxacillin", correct: true, explanation: "First-line antibiotic for uncomplicated cellulitis in patients without penicillin allergy." },
      { text: "Vancomycin", explanation: "Reserved for MRSA or severe/resistant infection, not first-line for uncomplicated cellulitis." },
      { text: "Metronidazole alone", explanation: "Targets anaerobes; not appropriate as sole therapy for typical streptococcal/staphylococcal cellulitis." },
      { text: "Ciprofloxacin", explanation: "Not first-line for skin and soft tissue infection." },
      { text: "No antibiotics, topical antiseptic only", explanation: "Inadequate for spreading cellulitis with systemic fever." },
    ],
    explanation:
      "Flucloxacillin is first-line for uncomplicated cellulitis, targeting the most likely causative organisms (Streptococcus pyogenes and Staphylococcus aureus).",
    learningPoints: [
      "Cellulitis is most commonly caused by Streptococcus pyogenes and Staphylococcus aureus.",
      "Flucloxacillin is first-line in the absence of penicillin allergy.",
      "Mark the border of erythema to monitor for spread or improvement.",
    ],
    difficulty: "EASY",
    topic: "Skin & Soft Tissue Infection",
    tags: ["cellulitis", "infectious disease"],
  },
  {
    vignette:
      "A 28-year-old woman who is 32 weeks pregnant presents with dysuria and urinary frequency. Urine dipstick is positive for nitrites and leucocytes. She is systemically well.",
    stem: "She has no known drug allergies.",
    leadIn: "Which antibiotic should be avoided at this stage of pregnancy?",
    options: [
      { text: "Nitrofurantoin", correct: true, explanation: "Should be avoided near term (from around 36 weeks) due to the risk of neonatal haemolysis." },
      { text: "Amoxicillin (if culture-sensitive)", explanation: "Can be used in pregnancy if the organism is known to be sensitive." },
      { text: "Cefalexin", explanation: "Considered safe to use in pregnancy for UTI." },
      { text: "Trimethoprim after the first trimester", explanation: "Can be used with caution later in pregnancy, folate supplementation considered." },
      { text: "None of the above need to be avoided", explanation: "Nitrofurantoin specifically should be avoided near term." },
    ],
    explanation:
      "Nitrofurantoin should be avoided near term (approximately from 36 weeks) due to a theoretical risk of neonatal haemolysis. It is generally considered safe earlier in pregnancy when no alternative is suitable.",
    learningPoints: [
      "Trimethoprim should be avoided in the first trimester due to folate antagonism.",
      "Nitrofurantoin should be avoided near term due to neonatal haemolysis risk.",
      "Untreated UTI in pregnancy increases the risk of pyelonephritis and preterm labour.",
    ],
    difficulty: "MEDIUM",
    topic: "Urinary Tract Infection",
    tags: ["UTI", "pregnancy", "infectious disease"],
  },
  {
    vignette:
      "A 19-year-old university student presents with fever, severe headache, neck stiffness and photophobia. A non-blanching purpuric rash is noted on his trunk.",
    stem: "He is haemodynamically stable but drowsy.",
    leadIn: "What is the most appropriate immediate management?",
    options: [
      { text: "Immediate IV antibiotics (e.g. ceftriaxone) without waiting for lumbar puncture", correct: true, explanation: "Suspected bacterial meningitis with a non-blanching rash requires immediate empirical antibiotics; do not delay for investigations." },
      { text: "Await lumbar puncture results before starting antibiotics", explanation: "Dangerous delay — antibiotics should never be withheld pending LP in suspected bacterial meningitis with sepsis features." },
      { text: "Oral antibiotics as an outpatient", explanation: "Wholly inadequate for suspected bacterial meningitis with a purpuric rash." },
      { text: "CT head before any treatment", explanation: "May be needed before LP if raised ICP is suspected, but must not delay antibiotics." },
      { text: "Antihistamines for the rash", explanation: "The rash here indicates meningococcal sepsis, not an allergic process." },
    ],
    explanation:
      "A non-blanching rash with meningism strongly suggests meningococcal disease. Empirical IV antibiotics (e.g. ceftriaxone) should be given immediately, without waiting for lumbar puncture or other investigations.",
    learningPoints: [
      "A non-blanching purpuric rash with fever suggests meningococcal sepsis until proven otherwise.",
      "Empirical antibiotics should never be delayed for confirmatory investigations in suspected bacterial meningitis.",
      "Public health notification is required for confirmed meningococcal disease.",
    ],
    difficulty: "HARD",
    topic: "CNS Infection",
    tags: ["meningitis", "infectious disease", "emergency"],
  },
  {
    vignette:
      "A 76-year-old woman develops profuse watery diarrhoea five days after starting a course of co-amoxiclav for a chest infection. Stool testing confirms Clostridioides difficile toxin.",
    stem: "This is her first episode and she is not severely unwell.",
    leadIn: "What is the most appropriate first-line treatment?",
    options: [
      { text: "Oral vancomycin", correct: true, explanation: "First-line treatment for a first episode of C. difficile infection." },
      { text: "IV vancomycin", explanation: "Poor gut penetration when given IV — oral administration is required for C. difficile colitis." },
      { text: "Oral co-amoxiclav", explanation: "The causative precipitant here — should be stopped, not continued." },
      { text: "Loperamide", explanation: "Anti-motility agents are generally avoided as they may worsen toxin retention and disease." },
      { text: "No treatment, self-limiting", explanation: "C. difficile infection requires specific antibiotic treatment, not observation alone." },
    ],
    explanation:
      "Oral vancomycin is first-line treatment for a first episode of C. difficile infection. The precipitating antibiotic should be stopped if possible, and infection control precautions instituted.",
    learningPoints: [
      "Oral (not IV) vancomycin is used for C. difficile colitis due to the need for gut luminal concentration.",
      "Stop the precipitating antibiotic wherever possible.",
      "Recurrent or severe cases may require fidaxomicin or faecal microbiota transplant.",
    ],
    difficulty: "MEDIUM",
    topic: "Skin & Soft Tissue Infection",
    tags: ["c difficile", "infectious disease"],
  },

  // ---------------------------------------------------------------- Neurology
  {
    vignette:
      "A 70-year-old man develops sudden-onset right-sided weakness and slurred speech witnessed by his wife 90 minutes ago. A non-contrast CT head shows no evidence of haemorrhage.",
    stem: "He has no contraindications to thrombolysis.",
    leadIn: "What is the most appropriate immediate treatment?",
    options: [
      { text: "IV thrombolysis (alteplase)", correct: true, explanation: "Within the 4.5-hour window with haemorrhage excluded and no contraindications, thrombolysis is indicated." },
      { text: "Aspirin 300mg only, no thrombolysis", explanation: "Aspirin is given after imaging but thrombolysis should also be considered within the window if eligible." },
      { text: "Immediate anticoagulation with warfarin", explanation: "Not appropriate in the acute setting and warfarin has a delayed onset of action." },
      { text: "Delay treatment until MRI is available", explanation: "Would unnecessarily delay time-critical treatment; CT is sufficient to exclude haemorrhage." },
      { text: "Craniotomy", explanation: "Not indicated for ischaemic stroke without haemorrhage or mass effect." },
    ],
    explanation:
      "This patient presents within the thrombolysis window (typically up to 4.5 hours from symptom onset) with haemorrhage excluded on CT, so IV alteplase should be offered if no other contraindications exist.",
    learningPoints: [
      "Non-contrast CT head is used urgently to exclude haemorrhage before thrombolysis.",
      "Thrombolysis is generally considered within 4.5 hours of symptom onset.",
      "Mechanical thrombectomy may also be considered for large vessel occlusion within an extended window.",
    ],
    difficulty: "MEDIUM",
    topic: "Stroke",
    tags: ["stroke", "thrombolysis", "neurology"],
    niceReference: "NG128",
  },
  {
    vignette:
      "A 34-year-old woman with known epilepsy is brought to the emergency department having had continuous tonic-clonic seizure activity for the last 12 minutes.",
    stem: "IV access has just been obtained.",
    leadIn: "What is the most appropriate immediate treatment?",
    options: [
      { text: "IV lorazepam", correct: true, explanation: "First-line treatment for status epilepticus once IV access is secured." },
      { text: "Oral phenytoin", correct: false, explanation: "Oral route is inappropriate in an actively seizing patient; IV phenytoin may be used as a second-line agent." },
      { text: "IV levetiracetam as first-line before benzodiazepines", explanation: "Benzodiazepines are first-line; levetiracetam or phenytoin are second-line if seizures continue." },
      { text: "No treatment, observe for spontaneous resolution", explanation: "This is status epilepticus (>5 minutes) and requires urgent treatment." },
      { text: "IV magnesium sulphate", explanation: "Used in eclampsia-related seizures, not typical status epilepticus." },
    ],
    explanation:
      "This is status epilepticus (continuous seizure activity for more than 5 minutes). First-line treatment once IV access is available is IV lorazepam, with a second dose if the seizure continues, followed by second-line agents such as IV phenytoin or levetiracetam.",
    learningPoints: [
      "Status epilepticus is defined as a seizure lasting more than 5 minutes, or recurrent seizures without recovery between them.",
      "IV lorazepam is first-line; buccal midazolam or rectal diazepam are used if IV access is unavailable.",
      "Second-line agents include IV phenytoin or levetiracetam if seizures persist.",
    ],
    difficulty: "HARD",
    topic: "Epilepsy",
    tags: ["status epilepticus", "epilepsy", "neurology"],
  },
  {
    vignette:
      "A 68-year-old man presents with a resting tremor, bradykinesia and cogwheel rigidity that has developed gradually over the last year. His gait shows reduced arm swing on the right.",
    stem: "Cognitive assessment is normal.",
    leadIn: "What is the most appropriate first-line pharmacological treatment?",
    options: [
      { text: "Levodopa (with a decarboxylase inhibitor)", correct: true, explanation: "First-line treatment for Parkinson's disease when motor symptoms affect quality of life." },
      { text: "Donepezil", explanation: "An acetylcholinesterase inhibitor used in dementia, not first-line for motor symptoms of Parkinson's disease." },
      { text: "Baclofen", explanation: "A muscle relaxant used for spasticity, not indicated for Parkinsonism." },
      { text: "Haloperidol", explanation: "A dopamine antagonist that would worsen Parkinsonian symptoms." },
      { text: "Riluzole", explanation: "Used in motor neurone disease, not Parkinson's disease." },
    ],
    explanation:
      "Levodopa (combined with a peripheral decarboxylase inhibitor) remains the most effective first-line treatment for the motor symptoms of Parkinson's disease affecting quality of life.",
    learningPoints: [
      "Parkinson's disease classically presents with bradykinesia, resting tremor and rigidity.",
      "Levodopa is the most effective treatment for motor symptoms but long-term use carries risk of dyskinesia.",
      "Dopamine antagonists (e.g. antipsychotics) can precipitate or worsen Parkinsonism.",
    ],
    difficulty: "MEDIUM",
    topic: "Movement Disorders",
    tags: ["parkinson's disease", "neurology"],
  },
  {
    vignette:
      "A 26-year-old woman presents with a throbbing unilateral headache associated with nausea and photophobia, lasting several hours, with a preceding visual aura of zigzag lines.",
    stem: "She has had similar episodes several times before and neurological examination is normal.",
    leadIn: "What is the most appropriate acute treatment?",
    options: [
      { text: "Oral triptan plus NSAID", correct: true, explanation: "Combination of a triptan and an NSAID is recommended first-line for acute migraine treatment." },
      { text: "Oral prophylactic propranolol only, no acute treatment", explanation: "Propranolol is used for prevention, not acute treatment of an attack." },
      { text: "IV mannitol", explanation: "Used for raised intracranial pressure, not indicated in migraine." },
      { text: "Strong opioids as first-line", explanation: "Not recommended first-line for migraine due to limited efficacy and dependency risk." },
      { text: "Immediate MRI brain", explanation: "Not required for a typical migraine with aura and a normal neurological examination." },
    ],
    explanation:
      "For acute migraine attacks, a combination of an oral triptan and an NSAID (or paracetamol) is recommended first-line, alongside rest in a dark, quiet environment.",
    learningPoints: [
      "Migraine with aura features visual, sensory or speech disturbance preceding the headache.",
      "Acute treatment: triptan + NSAID/paracetamol; avoid opioids.",
      "Preventive treatment (e.g. propranolol, topiramate) is considered if attacks are frequent or disabling.",
    ],
    difficulty: "EASY",
    topic: "Headache",
    tags: ["migraine", "neurology"],
  },
  {
    vignette:
      "A 29-year-old woman presents with intermittent episodes of blurred vision, limb weakness and sensory disturbance over the past 18 months, each lasting several weeks and partially resolving. MRI shows multiple periventricular white matter lesions disseminated in time and space.",
    stem: "She has no other relevant past medical history.",
    leadIn: "What is the most likely diagnosis?",
    options: [
      { text: "Multiple sclerosis", correct: true, explanation: "Episodes disseminated in time and space with typical MRI findings support a diagnosis of relapsing-remitting multiple sclerosis." },
      { text: "Guillain-Barré syndrome", explanation: "Presents as an acute, monophasic ascending weakness, not relapsing episodes over months." },
      { text: "Motor neurone disease", explanation: "Presents with progressive, not relapsing-remitting, motor symptoms without sensory involvement or these MRI findings." },
      { text: "Myasthenia gravis", explanation: "Presents with fatigable weakness, not typically with these MRI findings." },
      { text: "Vitamin B12 deficiency", explanation: "Can cause neurological symptoms but does not explain this relapsing-remitting pattern with these MRI findings." },
    ],
    explanation:
      "Multiple sclerosis is characterised by neurological episodes disseminated in time and space, supported here by the clinical history and MRI showing periventricular white matter lesions — consistent with the McDonald diagnostic criteria.",
    learningPoints: [
      "Multiple sclerosis diagnosis relies on dissemination of lesions in time and space (McDonald criteria).",
      "MRI is the key investigation, showing characteristic periventricular white matter plaques.",
      "Relapsing-remitting is the most common initial disease course.",
    ],
    difficulty: "HARD",
    topic: "Headache",
    tags: ["multiple sclerosis", "neurology"],
  },
];
