import { FormEvent, Fragment, useEffect, useMemo, useState } from 'react'

type Category = 'Job' | 'Shift swap' | 'Roommate' | 'Skill exchange'
type Language = 'en' | 'it'
type OpportunityType = 'job' | 'internship' | 'other'
type WorkMode = 'in-person' | 'online' | 'hybrid'
type AccessCategory = 'mobility' | 'vision' | 'hearing' | 'neurodivergence' | 'chronic' | 'other'
type AccessStatus = 'welcoming' | 'unspecified' | 'not-welcoming'
type RoommateGender = 'all' | 'women' | 'men'
type InclusiveGroup = 'international' | 'lgbtq' | 'underrepresented' | 'all-backgrounds'
type EventCategory = 'sports' | 'city' | 'culture' | 'student' | 'food'
type EventListing = { id: string; category: EventCategory; date: string; time: string; title: string; venue: string; description: string }
type Filters = { city: string; opportunityType: 'all' | OpportunityType; workMode: 'all' | WorkMode; roommateGender: RoommateGender; hasDisability: boolean; categories: AccessCategory[]; supportLevel: 'any' | 'light' | 'moderate' | 'significant'; prioritizeInclusion: boolean; inclusionGroups: InclusiveGroup[] }
type HousingInterest = { city: string }
type HousingPerson = { id: string; name: string; city: string; age: number; initials: string; color: string; lookingFor: string; moveIn: string; about: string; opener: string }
type ChatMessage = { from: 'you' | 'them'; text: string }
type Listing = {
  id: number; title: string; category: Category; location: string; description: string
  requirements: string; availability: string; author: string; initials: string; color: string
  detail: string; tag: string; match?: number; opportunityType?: OpportunityType; workMode?: WorkMode; roommateGender?: RoommateGender
  accessStatus?: AccessStatus; accessCategories?: Array<AccessCategory | 'all'>; accessSupportLevel?: 'light' | 'moderate' | 'significant'; inclusiveFor?: InclusiveGroup[]
}
const emptyFilters: Filters = { city: '', opportunityType: 'all', workMode: 'all', roommateGender: 'all', hasDisability: false, categories: [], supportLevel: 'any', prioritizeInclusion: false, inclusionGroups: [] }
type StudentProfile = {
  name: string; age: string; university: string; location: string; degree: string; field: string
  languages: string; skills: string; experience: string; availability: string; interests: string
  preference: string; avatar: string
}

const initialProfile: StudentProfile = {
  name: 'Alex Lee', age: '22', university: 'University of Pavia', location: 'Pavia, Italy',
  degree: "Bachelor's degree", field: 'Business Administration', languages: 'English · Italian · Mandarin',
  skills: 'Customer service · Barista basics', experience: 'Student ambassador · 1 year',
  availability: 'Weekends · Evenings', interests: 'Good coffee · Cooking · Travel',
  preference: 'Part-time · Hospitality · Customer service', avatar: '',
}

const profileFormCopy = {
  en: { edit: 'Edit profile', title: 'Make it yours.', subtitle: 'A complete profile helps students and employers find the right fit.', photo: 'Profile photo', photoHint: 'Choose a photo from your device', name: 'Full name', age: 'Age', university: 'University', location: 'City / location', education: 'Education level', field: 'Field of study', languages: 'Languages', skills: 'Skills', experience: 'Work experience', availability: 'Availability', interests: 'Interests', preference: 'Work preferences', listHint: 'Separate items with ·', save: 'Save profile', saved: 'Profile updated — your matches are ready ✨', degree: "e.g. Bachelor's degree", fieldHint: 'e.g. Business Administration', experienceHint: 'e.g. Student ambassador · 1 year', preferenceHint: 'e.g. Part-time · Hospitality', ageHint: '18' },
  it: { edit: 'Modifica profilo', title: 'Racconta chi sei.', subtitle: 'Un profilo completo aiuta studenti e datori di lavoro a trovare la persona giusta.', photo: 'Foto profilo', photoHint: 'Scegli una foto dal tuo dispositivo', name: 'Nome completo', age: 'Età', university: 'Università', location: 'Città / zona', education: 'Titolo di studio', field: 'Corso di studi', languages: 'Lingue', skills: 'Competenze', experience: 'Esperienza lavorativa', availability: 'Disponibilità', interests: 'Interessi', preference: 'Preferenze di lavoro', listHint: 'Separa gli elementi con ·', save: 'Salva profilo', saved: 'Profilo aggiornato — le tue occasioni sono pronte ✨', degree: 'es. Laurea triennale', fieldHint: 'es. Economia aziendale', experienceHint: 'es. Ambasciatore studentesco · 1 anno', preferenceHint: 'es. Part-time · Ristorazione', ageHint: '18' },
}

const filterCopy = {
  en: { button: 'Filters', title: 'Find the right fit.', subtitle: 'Set your preferences. They stay on this device and are never shown on your profile.', city: 'City', cityHint: 'e.g. Pavia', type: 'Opportunity type', all: 'Any', job: 'Job', internship: 'Internship', other: 'Community opportunity', mode: 'Work format', inPerson: 'In person', online: 'Online', hybrid: 'Hybrid', inclusion: 'Inclusion & accessibility', accessToggle: 'Prioritize inclusive, accessibility-aware opportunities', minorityInclusion: 'Minority inclusion', prioritizeInclusion: 'Prioritize opportunities that explicitly welcome underrepresented students', minorityIntro: 'Which communities should be explicitly welcomed?', minorityGroups: ['International students', 'LGBTQ+ students', 'Underrepresented backgrounds', 'All backgrounds'], minorityNote: 'No identity is collected. Listings with explicit inclusion notes are recommended first; unmarked listings remain visible.', accessIntro: 'Access needs to consider', accessLevel: 'Level of support or adjustments', anyLevel: 'Any support level', light: 'Light adjustments', moderate: 'Some adjustments', significant: 'Significant adjustments', gender: 'Roommate gender preference', women: 'Women', men: 'Men', anyGender: 'Any gender', genderNote: 'This filter only applies to roommate posts. Jobs and internships remain open to all genders.', roommatePreference: 'Who would you like to live with? (roommate posts only)', apply: 'Apply filters', reset: 'Clear all', active: '{count} filters', noActive: 'No filters', empty: 'No opportunities match these filters yet. Try broadening your search.', categories: ['Mobility', 'Vision', 'Hearing', 'Neurodivergence', 'Chronic health', 'Other'], privacy: 'Accessibility preferences are saved locally on this device only. Listings describe work conditions, not a person’s ability.', accessWelcoming: 'Accessibility information provided', accessUnspecified: 'Accessibility not specified', accessNo: 'Does not accommodate selected access needs', filtersOn: 'Active filters' },
  it: { button: 'Filtri', title: 'Trova l’occasione giusta.', subtitle: 'Imposta le tue preferenze. Restano su questo dispositivo e non compaiono nel tuo profilo.', city: 'Città', cityHint: 'es. Pavia', type: 'Tipo di opportunità', all: 'Qualsiasi', job: 'Lavoro', internship: 'Tirocinio', other: 'Opportunità community', mode: 'Modalità di lavoro', inPerson: 'In presenza', online: 'Online', hybrid: 'Ibrida', inclusion: 'Inclusione e accessibilità', accessToggle: 'Dai priorità alle opportunità inclusive e attente all’accessibilità', minorityInclusion: 'Inclusione delle minoranze', prioritizeInclusion: 'Dai priorità alle offerte che accolgono esplicitamente studenti sottorappresentati', minorityIntro: 'Quali comunità sono esplicitamente benvenute?', minorityGroups: ['Studenti internazionali', 'Studenti LGBTQ+', 'Background sottorappresentati', 'Tutti i background'], minorityNote: 'Non raccogliamo dati sull’identità. Le offerte con indicazioni esplicite vengono consigliate prima; quelle senza indicazioni restano visibili.', accessIntro: 'Esigenze di accessibilità da considerare', accessLevel: 'Livello di supporto o adattamento', anyLevel: 'Qualsiasi livello', light: 'Adattamenti leggeri', moderate: 'Alcuni adattamenti', significant: 'Adattamenti significativi', gender: 'Preferenza di genere per coinquilini', women: 'Donne', men: 'Uomini', anyGender: 'Qualsiasi genere', genderNote: 'Questo filtro riguarda solo gli annunci per coinquilini. Lavori e tirocini restano aperti a ogni genere.', roommatePreference: 'Con chi vuoi condividere casa? (solo annunci per coinquilini)', apply: 'Applica filtri', reset: 'Cancella tutto', active: '{count} filtri', noActive: 'Nessun filtro', empty: 'Nessuna opportunità corrisponde. Prova ad ampliare la ricerca.', categories: ['Mobilità', 'Vista', 'Udito', 'Neurodivergenza', 'Salute cronica', 'Altro'], privacy: 'Le preferenze di accessibilità restano solo su questo dispositivo. Gli annunci descrivono le condizioni di lavoro, non le capacità delle persone.', accessWelcoming: 'Informazioni sull’accessibilità disponibili', accessUnspecified: 'Accessibilità non specificata', accessNo: 'Non adatta alle esigenze selezionate', filtersOn: 'Filtri attivi' },
}
const accessCategoryValues: AccessCategory[] = ['mobility', 'vision', 'hearing', 'neurodivergence', 'chronic', 'other']

const sampleHousingPeople: HousingPerson[] = [
  { id: 'giulia-pavia', name: 'Giulia Rossi', city: 'Pavia', age: 21, initials: 'GR', color: 'peach', lookingFor: 'A room in a shared flat', moveIn: 'January', about: 'Third-year student, tidy, and happy to share meals now and then.', opener: 'Hi! I’m also looking around Pavia. What kind of place are you hoping to find?' },
  { id: 'marco-pavia', name: 'Marco Bianchi', city: 'Pavia', age: 23, initials: 'MB', color: 'sage', lookingFor: 'A flatmate for a 2-bedroom apartment', moveIn: 'February', about: 'Master’s student who enjoys cooking and keeping a calm home.', opener: 'Hey, I’m looking for a flatmate near the university. Let’s compare what we need!' },
  { id: 'elena-pavia', name: 'Elena V.', city: 'Pavia', age: 20, initials: 'EV', color: 'lilac', lookingFor: 'A furnished room near campus', moveIn: 'As soon as possible', about: 'International student, friendly, non-smoker, and often out exploring the city.', opener: 'Ciao! I’m searching for a room in Pavia too. When would you like to move?' },
  { id: 'amina-milan', name: 'Amina K.', city: 'Milan', age: 22, initials: 'AK', color: 'blue', lookingFor: 'A room with good transport links', moveIn: 'March', about: 'Design student looking for a bright, welcoming shared home.', opener: 'Hi! I’m looking in Milan. Which areas are you considering?' },
  { id: 'daniel-bologna', name: 'Daniel M.', city: 'Bologna', age: 24, initials: 'DM', color: 'yellow', lookingFor: 'A room in a student flat', moveIn: 'January', about: 'Exchange student, easy-going, and glad to share chores fairly.', opener: 'Hey! I’m also moving to Bologna for the semester. Happy to chat!' },
]

const housingCopy = {
  en: { nav: 'Housing buddies', eyebrow: 'A HOME STARTS WITH PEOPLE', title: 'Looking for a place?', accent: 'Find your people.', subtitle: 'See students searching for a room or a flatmate in the same city.', city: 'Students searching in', listed: 'You’re listed as looking in {city}.', add: 'I’m looking here too', remove: 'Remove my interest', noInterest: 'Not looking here yet', demo: 'Demo community profiles · chat replies are simulated and stay on this device.', lookingFor: 'LOOKING FOR', moveIn: 'MOVE-IN', chat: 'Start a chat ↗', empty: 'No student profiles in this city yet. Try another city.', promptTitle: 'Searching for a place in {city}?', promptText: 'Find other students looking for a room or a flatmate in this city.', yes: 'Yes, show me students ↗', no: 'Not right now', saved: 'You’re in! Find other students looking in {city}.', seePeople: 'See students in {city} →', chatTitle: 'Chat with {name}', typing: 'Write a message…', send: 'Send', back: '← Back to housing buddies', date: 'Student housing · {city}', currentUser: 'YOU', messageLabel: 'Message', online: 'Demo chat', start: 'Say hello to {name}', cancel: 'Close chat', reply: 'That sounds good! Let’s compare neighborhoods and move-in dates. (Demo reply)' },
  it: { nav: 'Coinquilini', eyebrow: 'UNA CASA INIZIA DALLE PERSONE', title: 'Cerchi casa?', accent: 'Trova la tua community.', subtitle: 'Scopri chi cerca una stanza o un coinquilino nella tua stessa città.', city: 'Studenti in cerca a', listed: 'Stai cercando casa a {city}.', add: 'Cerco anch’io qui', remove: 'Rimuovi la mia ricerca', noInterest: 'Non cerchi casa qui', demo: 'Profili demo · le risposte in chat sono simulate e restano su questo dispositivo.', lookingFor: 'CERCA', moveIn: 'TRASFERIMENTO', chat: 'Scrivi un messaggio ↗', empty: 'Non ci sono ancora profili in questa città. Prova un’altra città.', promptTitle: 'Cerchi casa a {city}?', promptText: 'Trova altri studenti che cercano una stanza o un coinquilino in questa città.', yes: 'Sì, mostrami gli studenti ↗', no: 'Non ora', saved: 'Perfetto! Scopri chi cerca casa a {city}.', seePeople: 'Vedi chi cerca a {city} →', chatTitle: 'Chat con {name}', typing: 'Scrivi un messaggio…', send: 'Invia', back: '← Torna ai coinquilini', date: 'Alloggio studenti · {city}', currentUser: 'TU', messageLabel: 'Messaggio', online: 'Chat demo', start: 'Saluta {name}', cancel: 'Chiudi chat', reply: 'Perfetto! Confrontiamo le zone e le date di ingresso. (Risposta demo)' },
}

const starterListings: Listing[] = [
  { id: 1, title: 'Looking for someone to cover my barista shift', category: 'Shift swap', location: 'Pavia', description: 'My plans changed this Friday. Lovely café team, easy going shift, and the coffee is on us ☕ Step-free entrance and written shift notes are available.', requirements: 'Basic Italian · Café experience is a plus', availability: 'Friday · 18:00–23:00', author: 'Giulia R.', initials: 'GR', color: 'peach', detail: '€50 for the evening', tag: 'URGENT', match: 96, accessStatus: 'welcoming', accessCategories: ['mobility', 'hearing'], accessSupportLevel: 'moderate', inclusiveFor: ["all-backgrounds"] },
  { id: 2, title: 'Part-time front desk assistant', category: 'Job', location: 'Pavia', description: 'Join the student welcome team at a friendly co-working space near campus. Step-free entrance, adjustable schedule, and written instructions are available.', requirements: 'English speaking · 2 afternoons a week', availability: 'Start next week · Flexible', author: 'Marco B.', initials: 'MB', color: 'sage', detail: '€12 / hour', tag: 'NEW', match: 89, accessStatus: 'welcoming', accessCategories: ['mobility', 'hearing', 'neurodivergence', 'chronic'], accessSupportLevel: 'significant', inclusiveFor: ["international","lgbtq","underrepresented","all-backgrounds"] },
  { id: 3, title: 'Sunny room in a shared student flat', category: 'Roommate', location: 'Pavia', description: 'Bright furnished room, 10 min walk from campus. Looking for a considerate flatmate.', requirements: 'Tidy, friendly, non-smoker', availability: 'Available from 1 December', author: 'Elena V.', initials: 'EV', color: 'lilac', detail: '€380 / month · bills included', tag: 'GREAT VALUE', match: 83, roommateGender: 'women', inclusiveFor: ["international","all-backgrounds"] },
  { id: 4, title: 'Italian conversation for beginner Spanish', category: 'Skill exchange', location: 'Pavia', description: 'I can help you practice Italian over a coffee. Hoping to learn conversational Spanish in return.', requirements: 'Beginner friendly · In person or online', availability: 'Weekends work best', author: 'Luca M.', initials: 'LM', color: 'blue', detail: 'Your time for my time', tag: 'COMMUNITY', match: 78 },
  { id: 5, title: 'Weekend server at a family trattoria', category: 'Job', location: 'Pavia', description: 'Small neighborhood restaurant needs a warm and reliable extra pair of hands.', requirements: 'English or Italian · Friendly attitude', availability: 'Saturdays · 12:00–17:00', author: 'Sofia C.', initials: 'SC', color: 'yellow', detail: '€11 / hour + lunch', tag: 'HIRING', match: 72, accessStatus: 'unspecified', inclusiveFor: ["all-backgrounds"] },
  { id: 6, title: 'Need a maths study buddy?', category: 'Skill exchange', location: 'Pavia', description: 'Second-year engineering student happy to explain calculus. We could swap for some help with French!', requirements: 'Calculus basics · French practice welcome', availability: 'Tue & Thu afternoons', author: 'Amir K.', initials: 'AK', color: 'pink', detail: 'Study together', tag: 'FRIENDLY', match: 68 },
  { id: 7, title: 'Marketing & communications intern', category: 'Job', location: 'Pavia', description: 'Help a small student-focused team create social posts, event updates, and campus stories.', requirements: 'Writing · Social media · English or Italian', availability: '3 days a week · Starts in February', author: 'Sara P.', initials: 'SP', color: 'sage', detail: '€600 / month · flexible', tag: 'INTERNSHIP', match: 82, accessStatus: 'welcoming', accessCategories: ['mobility', 'vision', 'hearing', 'neurodivergence', 'chronic'], accessSupportLevel: 'significant', inclusiveFor: ["international","underrepresented","all-backgrounds"] },
  { id: 8, title: 'Remote campus communications internship', category: 'Job', location: 'Pavia', description: 'Create student-focused posts from home with flexible hours, written-first communication, and accessible digital tools.', requirements: 'Writing · English · Remote', availability: 'Flexible · 8 hours a week', author: 'SkillUp Campus Team', initials: 'UC', color: 'blue', detail: '€400 / month', tag: 'REMOTE', match: 91, opportunityType: 'internship', workMode: 'online', accessStatus: 'welcoming', accessCategories: ['mobility', 'vision', 'hearing', 'neurodivergence', 'chronic'], accessSupportLevel: 'significant', inclusiveFor: ["international","lgbtq","underrepresented","all-backgrounds"] },
  { id: 9, title: 'Event setup assistant · stairs and equipment lifting', category: 'Job', location: 'Pavia', description: 'Demo listing: this venue has stairs and the role requires moving heavy equipment. No step-free route or adjustments are currently listed.', requirements: 'Frequent stair access · Carry equipment up to 15 kg', availability: 'Saturday · 07:00–12:00', author: 'Campus Events', initials: 'CE', color: 'yellow', detail: '€13 / hour', tag: 'DEMO · ACCESS DETAILS', match: 61, accessStatus: 'not-welcoming', accessCategories: [], accessSupportLevel: 'light' },
  { id: 10, title: 'Room in a women-only student flat', category: 'Roommate', location: 'Pavia', description: 'A friendly shared flat near campus is looking for a woman student to join the household.', requirements: 'Women applicants · Shared kitchen', availability: 'Available in January', author: 'Marta L.', initials: 'ML', color: 'pink', detail: '€360 / month · bills included', tag: 'ROOMMATE', match: 82, roommateGender: 'women', inclusiveFor: ["underrepresented"] },
  { id: 11, title: 'Student flatmate wanted · open to everyone', category: 'Roommate', location: 'Pavia', description: 'A bright room in a relaxed shared flat. We welcome a considerate student of any gender.', requirements: 'Any gender · Shared chores', availability: 'Available now', author: 'Luca M.', initials: 'LM', color: 'sage', detail: '€390 / month', tag: 'OPEN TO ALL', match: 87, roommateGender: 'all', inclusiveFor: ["all-backgrounds"] },
  { id: 12, title: 'Room in a men-only student flat', category: 'Roommate', location: 'Pavia', description: 'Three students are looking for a male flatmate for a room in their shared apartment.', requirements: 'Men applicants · Shared chores', availability: 'Available in February', author: 'Paolo R.', initials: 'PR', color: 'blue', detail: '€350 / month', tag: 'ROOMMATE', match: 79, roommateGender: 'men' },
]

const categories: { name: Category; icon: string; tone: string }[] = [
  { name: 'Job', icon: '↗', tone: 'tangerine' }, { name: 'Shift swap', icon: '⇄', tone: 'lavender' },
  { name: 'Roommate', icon: '⌂', tone: 'mint' }, { name: 'Skill exchange', icon: '✳', tone: 'butter' },
]

type EventSample = { category: EventCategory; title: string; description: string; venue: string }
type EventPlace = { name: string; region: string; kind: 'city' | 'town' | 'village' }
const eventPlaces: EventPlace[] = [
  { name: 'Milan', region: 'Lombardy', kind: 'city' }, { name: 'Rome', region: 'Lazio', kind: 'city' }, { name: 'Naples', region: 'Campania', kind: 'city' },
  { name: 'Turin', region: 'Piedmont', kind: 'city' }, { name: 'Palermo', region: 'Sicily', kind: 'city' }, { name: 'Genoa', region: 'Liguria', kind: 'city' },
  { name: 'Bologna', region: 'Emilia-Romagna', kind: 'city' }, { name: 'Florence', region: 'Tuscany', kind: 'city' }, { name: 'Bari', region: 'Apulia', kind: 'city' },
  { name: 'Catania', region: 'Sicily', kind: 'city' }, { name: 'Venice', region: 'Veneto', kind: 'city' }, { name: 'Verona', region: 'Veneto', kind: 'city' },
  { name: 'Pavia', region: 'Lombardy', kind: 'town' }, { name: 'Parma', region: 'Emilia-Romagna', kind: 'city' }, { name: 'Modena', region: 'Emilia-Romagna', kind: 'city' },
  { name: 'Reggio Emilia', region: 'Emilia-Romagna', kind: 'city' }, { name: 'Ferrara', region: 'Emilia-Romagna', kind: 'town' }, { name: 'Ravenna', region: 'Emilia-Romagna', kind: 'city' },
  { name: 'Rimini', region: 'Emilia-Romagna', kind: 'city' }, { name: 'Cesena', region: 'Emilia-Romagna', kind: 'town' }, { name: 'Forlì', region: 'Emilia-Romagna', kind: 'town' },
  { name: 'Piacenza', region: 'Emilia-Romagna', kind: 'town' }, { name: 'Cremona', region: 'Lombardy', kind: 'town' }, { name: 'Mantua', region: 'Lombardy', kind: 'town' },
  { name: 'Brescia', region: 'Lombardy', kind: 'city' }, { name: 'Bergamo', region: 'Lombardy', kind: 'city' }, { name: 'Como', region: 'Lombardy', kind: 'town' },
  { name: 'Lecco', region: 'Lombardy', kind: 'town' }, { name: 'Varese', region: 'Lombardy', kind: 'town' }, { name: 'Monza', region: 'Lombardy', kind: 'city' },
  { name: 'Sondrio', region: 'Lombardy', kind: 'town' }, { name: 'Lodi', region: 'Lombardy', kind: 'town' }, { name: 'Vigevano', region: 'Lombardy', kind: 'town' },
  { name: 'Voghera', region: 'Lombardy', kind: 'town' }, { name: 'Stradella', region: 'Lombardy', kind: 'town' }, { name: 'Broni', region: 'Lombardy', kind: 'town' },
  { name: 'Casteggio', region: 'Lombardy', kind: 'town' }, { name: 'Belgioioso', region: 'Lombardy', kind: 'village' }, { name: 'San Genesio ed Uniti', region: 'Lombardy', kind: 'village' },
  { name: 'Certosa di Pavia', region: 'Lombardy', kind: 'village' }, { name: 'Carbonara al Ticino', region: 'Lombardy', kind: 'village' }, { name: 'Travacò Siccomario', region: 'Lombardy', kind: 'village' },
  { name: 'Olevano di Lomellina', region: 'Lombardy', kind: 'village' }, { name: 'Dorno', region: 'Lombardy', kind: 'village' }, { name: 'Garlasco', region: 'Lombardy', kind: 'town' },
  { name: 'Bereguardo', region: 'Lombardy', kind: 'village' }, { name: 'Cura Carpignano', region: 'Lombardy', kind: 'village' }, { name: 'Siena', region: 'Tuscany', kind: 'town' },
  { name: 'Pisa', region: 'Tuscany', kind: 'city' }, { name: 'Lucca', region: 'Tuscany', kind: 'town' }, { name: 'Arezzo', region: 'Tuscany', kind: 'town' },
  { name: 'Perugia', region: 'Umbria', kind: 'city' }, { name: 'Ancona', region: 'Marche', kind: 'city' }, { name: 'Trieste', region: 'Friuli-Venezia Giulia', kind: 'city' },
  { name: 'Bolzano', region: 'South Tyrol', kind: 'city' }, { name: 'Trento', region: 'Trentino', kind: 'city' }, { name: 'Aosta', region: 'Aosta Valley', kind: 'town' },
  { name: 'Lecce', region: 'Apulia', kind: 'town' }, { name: 'Cagliari', region: 'Sardinia', kind: 'city' }, { name: 'Sassari', region: 'Sardinia', kind: 'city' },
  { name: 'Salerno', region: 'Campania', kind: 'city' }, { name: 'Cosenza', region: 'Calabria', kind: 'town' }, { name: 'Matera', region: 'Basilicata', kind: 'town' },
]

const eventsCopy: Record<Language, { eyebrow: string; title: string; accent: string; subtitle: string; searchLabel: string; searchHint: string; search: string; suggestions: string; useCity: string; cityKinds: Record<EventPlace['kind'], string>; cityHeading: string; count: string; noCity: string; all: string; categories: Record<EventCategory, string>; demo: string; save: string; saved: string; samples: EventSample[] }> = {
  en: {
    eyebrow: 'MEET YOUR CITY', title: 'Find your next', accent: 'good day out.', subtitle: 'Search cities, towns, or villages and see what the local community has planned.', searchLabel: 'Find a place', searchHint: 'Try Pavia, Milan, or a nearby village', search: 'Show events', suggestions: 'PLACES', useCity: 'Show demo events in “{city}”', cityKinds: { city: 'City', town: 'Town', village: 'Village' }, cityHeading: 'What’s happening in {city}', count: '{count} sample events', noCity: 'Start by choosing a city or typing any place name.', all: 'All events', categories: { sports: 'Sports', city: 'City life', culture: 'Culture', student: 'Student & community', food: 'Food & music' }, demo: 'A unique sample set for each place · Not a live events calendar.', save: 'Save event', saved: 'Saved ✓', samples: [
      { category: 'sports', title: '{city} five-a-side friends cup', description: 'A relaxed team tournament. Join solo and meet players when you arrive.', venue: 'Community sports hall' },
      { category: 'city', title: 'Winter lights walk in {city}', description: 'Explore the historic centre together and discover the seasonal light displays.', venue: 'Old town meeting point' },
      { category: 'culture', title: 'Local makers of {city}', description: 'Meet local artists, browse small exhibitions, and enjoy a short live set.', venue: 'Community arts centre' },
      { category: 'student', title: 'New students coffee in {city}', description: 'A friendly, low-pressure afternoon for students new to the area.', venue: 'Neighbourhood café' },
      { category: 'food', title: '{city} street food & live music', description: 'Local food stalls, student bands, and an easy-going evening outdoors.', venue: 'Central square' },
      { category: 'sports', title: 'Sunset volleyball in {city}', description: 'Bring a team or join one on arrival for casual games and a beginner-friendly warm-up.', venue: 'Riverside courts' },
      { category: 'culture', title: 'Open studio afternoon · {city}', description: 'Step inside local workshops, try a small creative activity, and meet the makers.', venue: 'Artists’ courtyard' },
      { category: 'student', title: 'Language exchange table in {city}', description: 'Practice a language over coffee with students and neighbours. All levels welcome.', venue: 'Library café' },
      { category: 'city', title: 'Community garden morning in {city}', description: 'Help with seasonal planting, share a snack, and take home a few fresh herbs.', venue: 'Community garden' },
      { category: 'food', title: 'Pasta-making social · {city}', description: 'Learn a simple local recipe together, then sit down for a relaxed shared meal.', venue: 'Neighbourhood kitchen' },
      { category: 'sports', title: 'Easy-paced {city} bike ride', description: 'A short guided ride with a friendly pace and a stop for photos along the way.', venue: 'Main square bike stand' },
      { category: 'culture', title: 'Stories and songs of {city}', description: 'Local residents share short stories, music, and traditions in an informal evening.', venue: 'Small town theatre' },
    ]
  },
  it: {
    eyebrow: 'SCOPRI LA TUA CITTÀ', title: 'La prossima', accent: 'bella giornata.', subtitle: 'Cerca città, paesi o borghi e scopri cosa organizza la community locale.', searchLabel: 'Cerca un luogo', searchHint: 'Prova Pavia, Milano o un borgo vicino', search: 'Mostra eventi', suggestions: 'LUOGHI', useCity: 'Mostra eventi demo a “{city}”', cityKinds: { city: 'Città', town: 'Paese', village: 'Borgo' }, cityHeading: 'Cosa succede a {city}', count: '{count} eventi demo', noCity: 'Scegli una città o inserisci il nome di un luogo.', all: 'Tutti gli eventi', categories: { sports: 'Sport', city: 'Vita in città', culture: 'Cultura', student: 'Studenti e community', food: 'Cibo e musica' }, demo: 'Un set di eventi demo diverso per ogni luogo · Non è un calendario live.', save: 'Salva evento', saved: 'Salvato ✓', samples: [
      { category: 'sports', title: 'Calcetto tra amici a {city}', description: 'Un torneo rilassato: puoi partecipare anche da solo e conoscere la squadra sul posto.', venue: 'Palazzetto sportivo comunale' },
      { category: 'city', title: 'Luci d’inverno a {city}', description: 'Scopri insieme il centro storico e le installazioni luminose della stagione.', venue: 'Punto d’incontro nel centro storico' },
      { category: 'culture', title: 'Artigiani e artisti di {city}', description: 'Incontra artisti locali, visita piccole mostre e ascolta un breve concerto.', venue: 'Centro culturale' },
      { category: 'student', title: 'Caffè per studenti a {city}', description: 'Un pomeriggio informale per studenti appena arrivati in zona.', venue: 'Caffetteria di quartiere' },
      { category: 'food', title: 'Street food e musica a {city}', description: 'Cucina locale, band studentesche e una serata all’aperto in compagnia.', venue: 'Piazza centrale' },
      { category: 'sports', title: 'Pallavolo al tramonto a {city}', description: 'Porta una squadra o unisciti sul posto per partite informali, adatte anche ai principianti.', venue: 'Campi lungo il fiume' },
      { category: 'culture', title: 'Atelier aperti a {city}', description: 'Visita i laboratori locali, prova una piccola attività creativa e incontra gli artigiani.', venue: 'Cortile degli artisti' },
      { category: 'student', title: 'Tavolo di scambio linguistico · {city}', description: 'Fai pratica con studenti e residenti davanti a un caffè. Tutti i livelli sono benvenuti.', venue: 'Caffè della biblioteca' },
      { category: 'city', title: 'Mattina nell’orto condiviso · {city}', description: 'Dai una mano con le semine di stagione, fai merenda e porta a casa qualche erba fresca.', venue: 'Orto comunitario' },
      { category: 'food', title: 'Pasta insieme a {city}', description: 'Impara una ricetta locale semplice e poi condividi una cena in compagnia.', venue: 'Cucina di quartiere' },
      { category: 'sports', title: 'Giro in bici a ritmo lento · {city}', description: 'Una breve pedalata guidata con passo tranquillo e una sosta per scattare foto.', venue: 'Bici in piazza' },
      { category: 'culture', title: 'Storie e canzoni di {city}', description: 'Residenti del luogo raccontano storie, musica e tradizioni in una serata informale.', venue: 'Teatro del paese' },
    ]
  }
}

function sampleEventsFor(city: string, language: Language): EventListing[] {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim()
  const hash = (value: string) => {
    let result = 2166136261
    for (const character of normalize(value)) result = Math.imul(result ^ character.charCodeAt(0), 16777619)
    return result >>> 0
  }
  const placeKey = normalize(city).replace(/[^\p{L}\p{N}]+/gu, '-')
  const seed = hash(city)
  const count = 3 + (seed % 6)
  const selected = eventsCopy[language].samples
    .map((sample, index) => ({ sample, index, order: hash(`${city}-${index}`) }))
    .sort((first, second) => first.order - second.order)
    .slice(0, count)
  const times = ['10:00', '12:30', '16:00', '17:30', '18:00', '18:30', '19:00', '20:00']
  return selected.map(({ sample, index }, eventIndex) => {
    const day = 2 + ((seed + index * 7 + eventIndex * 3) % 27)
    const localize = (value: string) => value.split('{city}').join(city)
    return {
      id: `${placeKey}-${index}`,
      category: sample.category,
      date: `2026-12-${String(day).padStart(2, '0')}`,
      time: times[(seed + index) % times.length],
      title: localize(sample.title),
      venue: `${sample.venue} · ${city}`,
      description: localize(sample.description),
    }
  })
}

const copy = {
  en: {
    nav: ['Explore', 'How it works', 'For you', 'Edit profile', 'Post an opportunity', 'Housing buddies'],
    eventsNav: 'Events',
    hero: { eyebrow: 'YOUR CAMPUS, A LITTLE CLOSER', title: 'Your student life,', accent: 'connected.', subtitle: 'Find a shift, a place to live, or someone to trade skills with. Good things happen when students find each other.', placeholder: 'Try “barista in Pavia”', search: 'Search', made: 'Made for students, by students', welcome: 'All languages welcome', nearby: '1,240 students nearby', people: 'your people are here', art: 'Students connecting on campus' },
    categories: { eyebrow: 'A GOOD PLACE TO START', title: ['Find a job', 'Swap a shift', 'Find a roommate', 'Exchange skills'], sub: ['Flexible work that fits student life', 'Give a friend a hand, or get one', 'A good home starts with good people', 'Share what you know, learn something new'] },
    board: { eyebrow: 'THE CAMPUS NOTICEBOARD', title: 'A little opportunity', second: 'can go a long way.', post: 'Post an opportunity', all: 'Everything', search: 'Search opportunities', emptyTitle: 'No matches just yet', empty: 'Try another search or browse all opportunities.', showAll: 'Show everything', seeAll: 'Explore all opportunities →', less: 'Show fewer opportunities ↑', details: 'See details ↗', openJob: 'Open vacancy in a new tab ↗', save: 'Save opportunity', labels: ['URGENT', 'NEW', 'GREAT VALUE', 'COMMUNITY', 'HIRING', 'FRIENDLY'] },
    how: { eyebrow: 'LESS SCROLLING, MORE LIVING', title: 'Your next “oh, this is perfect”', second: 'is three little steps away.', subtitle: 'Everything you need from your student community, without the 47 group chats.', steps: [['Find your thing', 'Search jobs, rooms, swaps, or people with skills to share.'], ['Say hello', 'Reach out directly. Meet students who get where you’re coming from.'], ['Make it happen', 'Sort the details together and make student life work a little better.']] },
    difference: { eyebrow: 'A COMMUNITY, NOT ANOTHER GROUP CHAT', title: 'Made for student life.', accent: 'Finally.', paragraph: 'The good stuff is out there. It’s just buried in chats you joined three semesters ago. SkillUp brings your campus community together, so opportunity feels a little closer.', points: [['One home for the things you need', 'From your next shift to your next flatmate.'], ['People who understand student life', 'Local, welcoming, and built on community.'], ['Simple to use, easy to trust', 'Real student profiles and clear details.']], chat: ['Anyone free to swap Friday?', 'Group chat · 186 unread', 'Room near campus, €380!', 'Somewhere in your messages…', 'Found on SkillUp', 'All the good stuff, in one place.'] },
    matching: { eyebrow: 'A LITTLE SOMETHING FOR YOU', title: 'Good matches,', second: 'found faster.', subtitle: 'A tiny preview of how SkillUp can help the right opportunities find you.', badge: 'YOUR MATCHES', profile: 'YOUR STUDENT PROFILE', languages: 'LANGUAGES', skills: 'SKILLS', availability: 'WHEN I’M FREE', viewProfile: 'View my student profile ↗', picked: 'Picked for your profile', based: 'Based on your location, skills & availability', note: 'A smart matching prototype · no AI needed (for now 😉)', match: 'MATCH' },
    cta: { eyebrow: 'YOUR CAMPUS IS FULL OF GOOD THINGS', title: 'Make your next move', second: 'a little more', accent: 'together.', button: 'Share an opportunity' },
    footer: { description: 'Good things happen when students\nfind each other.', explore: 'EXPLORE', opportunities: 'Opportunities', forYou: 'For you', brand: 'SKILLUP', how: 'How it works', community: 'Our community', made: 'MADE WITH', forStudentLife: '♡  for student life', prototype: 'Prototype demo · Pavia, Italy', copyright: '© 2026 SkillUp · Built for students, everywhere.', slogan: 'Work. Share. Live Together.' },
    modal: { close: 'Close', details: 'Opportunity details', when: 'WHEN', detail: 'DETAILS', goodToKnow: 'GOOD TO KNOW', author: 'Student community member · Pavia', friendly: 'A friendly hello is the start of something good.', interested: 'I’m interested ↗', shift: 'I can cover this shift ↗', postKicker: 'SHARE WITH YOUR COMMUNITY', postTitle: 'Post an opportunity', postSubtitle: 'Have something good to share? It’ll be on the noticeboard in a moment.', category: 'What are you sharing?', title: 'Give it a clear title', where: 'Where?', time: 'When?', description: 'A few more details', requirements: 'Requirements', pay: 'Pay or exchange', optional: '(optional)', titlePlaceholder: 'e.g. Weekend barista wanted', locationPlaceholder: 'e.g. Pavia', timePlaceholder: 'e.g. Weekends, from Dec 1', descriptionPlaceholder: 'What should students know?', requirementPlaceholder: 'Languages, experience…', payPlaceholder: 'e.g. €12 / hour', publish: 'Publish to the community', profileKicker: 'YOUR SKILLUP PROFILE', profileTitle: 'A little about you.', profileSubtitle: 'Your profile helps us surface things that fit your student life.', university: 'University of Pavia · Pavia', interests: 'INTERESTS', interestsValue: 'Good coffee · Cooking · Travel', seeMatches: 'See my matches', privacy: 'Demo profile · Your details stay right here.' },
    toast: { covered: 'You’re on the list! Giulia will be in touch about the shift. ✨', posted: 'Your opportunity is live! Find it on the noticeboard.', saved: 'Saved to your opportunities ♡', message: 'Message request sent to {name}. They’ll be in touch soon! ✨' },
    listing: { title: 'Looking for someone to cover my barista shift|Part-time front desk assistant|Sunny room in a shared student flat|Italian conversation for beginner Spanish|Weekend server at a family trattoria|Need a maths study buddy?|Marketing & communications intern', description: 'My plans changed this Friday. Lovely café team, easy-going shift, and coffee is on us ☕|Join the student welcome team at a friendly co-working space near campus.|Bright furnished room, 10-minute walk from campus. Looking for a considerate flatmate.|I can help you practise Italian over coffee. Hoping to learn conversational Spanish in return.|A small neighborhood restaurant needs a warm and reliable extra pair of hands.|Second-year engineering student happy to explain calculus. We could swap for some help with French!|Help a small student-focused team create social posts, event updates, and campus stories.', requirements: 'Basic Italian · Café experience is a plus|English speaking · 2 afternoons a week|Tidy, friendly, non-smoker|Beginner friendly · In person or online|English or Italian · Friendly attitude|Calculus basics · French practice welcome|Writing · Social media · English or Italian', availability: 'Friday · 18:00–23:00|Start next week · Flexible|Available from 1 December|Weekends work best|Saturdays · 12:00–17:00|Tue & Thu afternoons|3 days a week · Starts in February', detail: '€50 for the evening|€12 / hour|€380 / month · bills included|Your time for my time|€11 / hour + lunch|Study together|€600 / month · flexible', tags: 'URGENT|NEW|GREAT VALUE|COMMUNITY|HIRING|FRIENDLY|INTERNSHIP' },
  },
  it: {
    nav: ['Esplora', 'Come funziona', 'Per te', 'Modifica profilo', 'Pubblica un’opportunità', 'Coinquilini'],
    eventsNav: 'Eventi',
    hero: { eyebrow: 'IL TUO CAMPUS, PIÙ VICINO', title: 'La vita da studente,', accent: 'in connessione.', subtitle: 'Trova un turno, una stanza o qualcuno con cui scambiare competenze. Le cose belle succedono quando gli studenti si incontrano.', placeholder: 'Prova “barista a Pavia”', search: 'Cerca', made: 'Fatto da studenti, per studenti', welcome: 'Tutte le lingue sono benvenute', nearby: '1.240 studenti vicino a te', people: 'qui trovi la tua community', art: 'Studenti che si incontrano nel campus' },
    categories: { eyebrow: 'DA DOVE COMINCIARE', title: ['Trova un lavoro', 'Scambia un turno', 'Trova coinquilini', 'Scambia competenze'], sub: ['Lavoro flessibile per la vita universitaria', 'Dai una mano o chiedine una', 'Una bella casa inizia dalle persone', 'Condividi ciò che sai, impara qualcosa di nuovo'] },
    board: { eyebrow: 'LA BACHECA DEL CAMPUS', title: 'Una piccola opportunità', second: 'può fare la differenza.', post: 'Pubblica un’opportunità', all: 'Tutto', search: 'Cerca opportunità', emptyTitle: 'Nessun risultato per ora', empty: 'Prova un’altra ricerca o guarda tutte le opportunità.', showAll: 'Mostra tutto', seeAll: 'Scopri tutte le opportunità →', less: 'Mostra meno ↑', details: 'Dettagli ↗', openJob: 'Apri l’offerta in una nuova scheda ↗', save: 'Salva opportunità', labels: ['URGENTE', 'NUOVO', 'CONVENIENTE', 'COMMUNITY', 'CERCASI', 'AMICHEVOLE'] },
    how: { eyebrow: 'MENO CHAT, PIÙ VITA', title: 'La prossima occasione perfetta', second: 'è a tre piccoli passi.', subtitle: 'Tutto quello che ti serve dalla community studentesca, senza 47 chat di gruppo.', steps: [['Trova quello che cerchi', 'Cerca lavori, stanze, turni o persone con cui condividere competenze.'], ['Fatti avanti', 'Scrivi direttamente e incontra studenti che capiscono la tua vita.'], ['Realizzalo', 'Mettetevi d’accordo e rendete la vita universitaria un po’ più semplice.']] },
    difference: { eyebrow: 'UNA COMMUNITY, NON UN’ALTRA CHAT', title: 'Pensata per la vita studentesca.', accent: 'Finalmente.', paragraph: 'Le opportunità ci sono, ma spesso sono nascoste nelle chat di qualche semestre fa. SkillUp riunisce la community del campus e avvicina le occasioni giuste.', points: [['Un posto per ciò che ti serve', 'Dal prossimo turno alla prossima coinquilina.'], ['Persone che capiscono la vita universitaria', 'Vicini, accoglienti e uniti dalla community.'], ['Semplice da usare, facile da conoscere', 'Profili di studenti e informazioni chiare.']], chat: ['Qualcuno può cambiare turno venerdì?', 'Chat di gruppo · 186 messaggi', 'Stanza vicino al campus, €380!', 'Da qualche parte nei messaggi…', 'Trovato su SkillUp', 'Le occasioni, tutte in un posto.'] },
    matching: { eyebrow: 'QUALCOSA PENSATO PER TE', title: 'Occasioni giuste,', second: 'trovate prima.', subtitle: 'Un’anteprima di come SkillUp ti aiuta a trovare le opportunità più adatte.', badge: 'PER TE', profile: 'IL TUO PROFILO STUDENTE', languages: 'LINGUE', skills: 'COMPETENZE', availability: 'QUANDO SONO LIBERO', viewProfile: 'Vedi il mio profilo ↗', picked: 'Scelto per il tuo profilo', based: 'In base a zona, competenze e disponibilità', note: 'Un prototipo di matching intelligente · senza AI (per ora 😉)', match: 'AFFINITÀ' },
    cta: { eyebrow: 'IL CAMPUS È PIENO DI OPPORTUNITÀ', title: 'Fai la prossima mossa', second: 'insieme, con', accent: 'SkillUp.', button: 'Condividi un’opportunità' },
    footer: { description: 'Le cose belle succedono quando\ngli studenti si incontrano.', explore: 'ESPLORA', opportunities: 'Opportunità', forYou: 'Per te', brand: 'SKILLUP', how: 'Come funziona', community: 'La community', made: 'FATTO CON', forStudentLife: '♡  per la vita da studente', prototype: 'Demo · Pavia, Italia', copyright: '© 2026 SkillUp · Creato per studenti, ovunque.', slogan: 'Lavora. Condividi. Vivi insieme.' },
    modal: { close: 'Chiudi', details: 'Dettagli opportunità', when: 'QUANDO', detail: 'DETTAGLI', goodToKnow: 'DA SAPERE', author: 'Studente della community · Pavia', friendly: 'Un saluto può essere l’inizio di qualcosa di bello.', interested: 'Mi interessa ↗', shift: 'Posso coprire il turno ↗', postKicker: 'CONDIVIDI CON LA COMMUNITY', postTitle: 'Pubblica un’opportunità', postSubtitle: 'Hai qualcosa di bello da condividere? La vedrai subito nella bacheca.', category: 'Cosa vuoi condividere?', title: 'Scegli un titolo chiaro', where: 'Dove?', time: 'Quando?', description: 'Aggiungi qualche dettaglio', requirements: 'Requisiti', pay: 'Compenso o scambio', optional: '(facoltativo)', titlePlaceholder: 'es. Cercasi barista nel weekend', locationPlaceholder: 'es. Pavia', timePlaceholder: 'es. Weekend, dal 1 dicembre', descriptionPlaceholder: 'Cosa dovrebbero sapere gli studenti?', requirementPlaceholder: 'Lingue, esperienza…', payPlaceholder: 'es. €12 / ora', publish: 'Pubblica nella community', profileKicker: 'IL TUO PROFILO SKILLUP', profileTitle: 'Parlaci un po’ di te.', profileSubtitle: 'Il tuo profilo ci aiuta a trovare opportunità adatte alla tua vita da studente.', university: 'Università di Pavia · Pavia', interests: 'INTERESSI', interestsValue: 'Caffè buono · Cucina · Viaggi', seeMatches: 'Vedi le mie occasioni', privacy: 'Profilo demo · I tuoi dati restano qui.' },
    toast: { covered: 'Sei nella lista! Giulia ti contatterà per il turno. ✨', posted: 'La tua opportunità è online! La trovi nella bacheca.', saved: 'Salvato tra le tue opportunità ♡', message: 'Richiesta di contatto inviata a {name}. Ti risponderà presto! ✨' },
    listing: { title: 'Cerco qualcuno per coprire il mio turno da barista|Assistente part-time alla reception|Stanza luminosa in appartamento condiviso|Conversazione in italiano per principianti di spagnolo|Cameriere del weekend in trattoria|Cerco un compagno di studio per matematica|Tirocinante marketing e comunicazione', description: 'I miei programmi sono cambiati per venerdì. Bel team, turno tranquillo e caffè offerto ☕|Unisciti al team accoglienza di uno spazio di coworking vicino al campus.|Stanza luminosa arredata, a 10 minuti a piedi dal campus. Cerchiamo una persona rispettosa.|Ti aiuto a fare conversazione in italiano davanti a un caffè; in cambio vorrei imparare lo spagnolo.|Piccolo ristorante di quartiere cerca una persona gentile e affidabile per dare una mano.|Studente di ingegneria del secondo anno disponibile per ripassare analisi, in cambio di francese!|Aiuta un piccolo team dedicato agli studenti con post social, eventi e storie del campus.', requirements: 'Italiano base · Esperienza in caffetteria gradita|Inglese · 2 pomeriggi a settimana|Ordinato, gentile, non fumatore|Adatto ai principianti · In presenza o online|Inglese o italiano · Gentilezza|Analisi di base · Francese gradito|Scrittura · Social media · Inglese o italiano', availability: 'Venerdì · 18:00–23:00|Dalla prossima settimana · Flessibile|Disponibile dal 1 dicembre|Preferibilmente nel weekend|Sabato · 12:00–17:00|Martedì e giovedì pomeriggio|3 giorni a settimana · Da febbraio', detail: '€50 per la serata|€12 / ora|€380 / mese · bollette incluse|Un’ora per un’ora|€11 / ora + pranzo|Studiamo insieme|€600 / mese · flessibile', tags: 'URGENTE|NUOVO|OTTIMO PREZZO|COMMUNITY|CERCASI|AMICHEVOLE|TIROCINIO' },
  },
}

const categoryLabels: Record<Language, Record<Category | 'All', string>> = {
  en: { All: 'Everything', Job: 'Job', 'Shift swap': 'Shift swap', Roommate: 'Roommate', 'Skill exchange': 'Skill exchange' },
  it: { All: 'Tutto', Job: 'Lavoro', 'Shift swap': 'Cambio turno', Roommate: 'Coinquilino', 'Skill exchange': 'Scambio competenze' },
}

const vacancyWords = {
  en: { skills: ['Customer service', 'English B2', 'Basic Italian', 'Barista basics'], have: ['Customer service', 'English B2'], missing: ['Italian for guest conversations', 'Front-desk booking systems'], roleMissing: ['Italian for guest conversations'], links: ['Italian for beginners · Duolingo', 'Customer service course · HubSpot Academy'], companyFallback: 'Campus project' },
  it: { skills: ['Servizio clienti', 'Inglese B2', 'Italiano base', 'Nozioni di caffetteria'], have: ['Servizio clienti', 'Inglese B2'], missing: ['Italiano per parlare con gli ospiti', 'Sistemi di prenotazione reception'], roleMissing: ['Italiano per parlare con gli ospiti'], links: ['Italiano per principianti · Duolingo', 'Corso di assistenza clienti · HubSpot Academy'], companyFallback: 'Progetto universitario' },
}
const vacancyCopy = {
  en: { back: '← Back to opportunities', header: 'Student jobs and opportunities', home: 'Home', jobs: 'Jobs', verified: 'Verified community profile', student: 'STUDENT JOB', new: 'NEW JOB', location: 'Italy', employment: 'EMPLOYMENT', partTime: 'Part-time', schedule: 'SCHEDULE', days: '2 days a week', weekends: 'Weekends', experience: 'EXPERIENCE', noExperience: 'No experience needed', about: 'About the role', aboutSub: 'What you’ll do and what to expect', tasks: 'Your responsibilities', tasksList: ['Welcome students and visitors with a friendly attitude', 'Answer questions and help with everyday requests', 'Work alongside a small, international team'], offer: 'What we offer', offerList: ['A flexible schedule that works around your studies', 'Support from the team and on-the-job training'], skills: 'Skills & your match', skillsSub: 'Compared with the sample student profile', have: 'Already have', learn: 'Ready to learn', skillsNote: 'Missing a skill is a chance to grow, not a reason to rule yourself out. Find people and resources that can help you get started.', next: 'YOUR NEXT STEP', learnTitle: 'Missing a skill?', learnAccent: 'You can learn it.', learnSub: 'Ask another student for help or choose a short online course.', skill: 'SKILL', learnHint: 'Build this skill at your own pace and feel more confident applying.', mentorItalian: 'Italian · third-year student', mentorService: 'Customer support · student mentor', ask: 'Ask for help ↗', requested: 'Request sent ✓', or: 'or learn online', open: 'Open resource in a new tab', aboutEmployer: 'About the employer', team: 'Friendly team', flexible: 'Flexible hours', students: 'Student-friendly', match: 'YOUR MATCH', profile: 'YOUR PROFILE', uni: 'University of Pavia', profileSkills: 'SKILLS IN YOUR PROFILE', viewProfile: 'View profile →', tipTitle: 'You don’t need to know everything yet.', tip: 'SkillUp helps you find work and people who can support you as you get started.', apply: 'Apply for this job ↗', applied: 'Application saved ✓', applyNote: 'Demo application · no real details are sent', applyMessage: 'Your demo application is saved. No information was sent to the employer.', requestMessage: 'Request sent: {name} can help you learn this skill.', aboutText: 'The team values curiosity, respectful communication, and a willingness to learn. Students and people taking their first steps are welcome.', notFound: 'Job not found', return: 'Return to SkillUp', frontDesk: 'CoLab Pavia is a welcoming space for students, freelancers, and local teams. We’re looking for a front desk assistant to greet visitors, help with bookings, and make everyone feel at home.', restaurant: 'A small family-run trattoria near the university is looking for a weekend server. No experience is needed: the team will show you how things work and help you settle into your first shifts.' },
  it: { back: '← Torna alle opportunità', header: 'Lavoro e opportunità per studenti', home: 'Home', jobs: 'Offerte di lavoro', verified: 'Profilo community verificato', student: 'LAVORO PER STUDENTI', new: 'NUOVA OFFERTA', location: 'Italia', employment: 'IMPIEGO', partTime: 'Part-time', schedule: 'ORARIO', days: '2 giorni a settimana', weekends: 'Weekend', experience: 'ESPERIENZA', noExperience: 'Non necessaria', about: 'Informazioni sul ruolo', aboutSub: 'Cosa farai e cosa aspettarti', tasks: 'Le tue responsabilità', tasksList: ['Accogliere studenti e ospiti con gentilezza', 'Rispondere alle domande e aiutare nelle richieste quotidiane', 'Collaborare con un piccolo team internazionale'], offer: 'Cosa offriamo', offerList: ['Orari flessibili da conciliare con lo studio', 'Supporto del team e formazione sul lavoro'], skills: 'Competenze e affinità', skillsSub: 'Confrontate con il profilo demo dello studente', have: 'Già presenti', learn: 'Da imparare', skillsNote: 'Una competenza da sviluppare è un’occasione di crescita, non un motivo per rinunciare. Qui trovi persone e risorse che ti possono aiutare.', next: 'IL TUO PROSSIMO PASSO', learnTitle: 'Ti manca una competenza?', learnAccent: 'Puoi impararla.', learnSub: 'Chiedi aiuto a uno studente o scegli un breve corso online.', skill: 'COMPETENZA', learnHint: 'Impara con i tuoi tempi e candidati con più sicurezza.', mentorItalian: 'Italiano · studentessa del terzo anno', mentorService: 'Assistenza clienti · studente tutor', ask: 'Chiedi aiuto ↗', requested: 'Richiesta inviata ✓', or: 'oppure impara online', open: 'Apri la risorsa in una nuova scheda', aboutEmployer: 'Informazioni sul datore di lavoro', team: 'Team accogliente', flexible: 'Orari flessibili', students: 'Adatto agli studenti', match: 'AFFINITÀ', profile: 'IL TUO PROFILO', uni: 'Università di Pavia', profileSkills: 'COMPETENZE NEL PROFILO', viewProfile: 'Vedi profilo →', tipTitle: 'Non devi sapere già fare tutto.', tip: 'SkillUp ti aiuta a trovare un lavoro e persone che ti sostengano all’inizio.', apply: 'Candidati ↗', applied: 'Candidatura salvata ✓', applyNote: 'Candidatura demo · nessun dato reale viene inviato', applyMessage: 'La candidatura demo è salvata. Nessuna informazione è stata inviata al datore di lavoro.', requestMessage: 'Richiesta inviata: {name} ti aiuterà a imparare questa competenza.', aboutText: 'Il team apprezza la curiosità, la comunicazione rispettosa e la voglia di imparare. Gli studenti e chi è all’inizio del proprio percorso sono i benvenuti.', notFound: 'Offerta non trovata', return: 'Torna a SkillUp', frontDesk: 'CoLab Pavia è uno spazio accogliente per studenti, freelance e team locali. Cerchiamo un assistente alla reception per accogliere gli ospiti, aiutare con le prenotazioni e far sentire tutti a proprio agio.', restaurant: 'Una piccola trattoria a conduzione familiare vicino all’università cerca un aiuto in sala per il weekend. Non serve esperienza: il team ti spiegherà tutto e ti accompagnerà nei primi turni.' },
}

const learningLinks = {
  italian: { href: 'https://www.duolingo.com/course/it/en/Learn-Italia-Online' },
  service: { href: 'https://academy.hubspot.com/courses/delivering-exceptional-customer-support' },
}

function savedListings(): Listing[] {
  try {
    const saved = localStorage.getItem('unimate-listings')
    if (saved) {
      const parsed = JSON.parse(saved) as Listing[]
      if (Array.isArray(parsed)) return [...parsed, ...starterListings.filter(seed => !parsed.some(item => item.id === seed.id))].map(withListingDefaults)
    }
  } catch { /* Use the sample listings if local storage is unavailable. */ }
  return starterListings.map(withListingDefaults)
}

function withListingDefaults(item: Listing): Listing {
  const welcoming = [1, 2, 4, 6, 7, 8].includes(item.id)
  const defaultAccessCategories: AccessCategory[] = item.id === 4
    ? ['mobility', 'hearing', 'neurodivergence']
    : item.id === 6
      ? ['hearing', 'neurodivergence']
      : item.id === 7 || item.id === 8
        ? ['mobility', 'vision', 'hearing', 'neurodivergence', 'chronic']
        : []
  return {
    ...item,
    opportunityType: item.opportunityType ?? (item.id === 7 ? 'internship' : item.category === 'Job' || item.category === 'Shift swap' ? 'job' : 'other'),
    workMode: item.workMode ?? ([4, 6, 7].includes(item.id) ? (item.id === 7 ? 'online' : 'hybrid') : 'in-person'),
    accessStatus: item.accessStatus ?? (welcoming ? 'welcoming' : 'unspecified'),
    accessCategories: item.accessCategories ?? defaultAccessCategories,
    accessSupportLevel: item.accessSupportLevel ?? (welcoming ? 'moderate' : undefined),
    roommateGender: item.roommateGender ?? 'all',
    inclusiveFor: item.inclusiveFor ?? [],
  }
}

function savedFilters(): Filters {
  try {
    const value = localStorage.getItem('unimate-filters')
    if (value) return { ...emptyFilters, ...(JSON.parse(value) as Partial<Filters>) }
  } catch { /* Use empty filters when browser storage is unavailable. */ }
  return emptyFilters
}

function savedHousingInterests(): HousingInterest[] {
  try {
    const value = localStorage.getItem('unimate-housing-interests')
    if (value) {
      const parsed = JSON.parse(value) as HousingInterest[]
      if (Array.isArray(parsed)) return parsed.filter(item => typeof item.city === 'string' && item.city.trim())
    }
  } catch { /* Start with no saved city interests. */ }
  return []
}

function savedHousingChats(): Record<string, ChatMessage[]> {
  try {
    const value = localStorage.getItem('unimate-housing-chats')
    if (value) return JSON.parse(value) as Record<string, ChatMessage[]>
  } catch { /* Start with empty demo chats. */ }
  return {}
}

function sameCity(first: string, second: string) { return first.trim().toLocaleLowerCase() === second.trim().toLocaleLowerCase() }

function activeFilterCount(filters: Filters) {
  return Number(Boolean(filters.city.trim())) + Number(filters.opportunityType !== 'all') + Number(filters.workMode !== 'all') + Number(filters.roommateGender !== 'all') + Number(filters.hasDisability) + Number(filters.hasDisability && filters.categories.length > 0) + Number(filters.hasDisability && filters.supportLevel !== 'any') + Number(filters.prioritizeInclusion) + Number(filters.prioritizeInclusion && filters.inclusionGroups.length > 0)
}

function accessRank(item: Listing, filters: Filters) {
  if (!filters.hasDisability) return 0
  if (item.accessStatus === 'welcoming') {
    const categoriesFit = !filters.categories.length || item.accessCategories?.includes('all') || filters.categories.every(category => item.accessCategories?.includes(category))
    const levelRank = { light: 1, moderate: 2, significant: 3 } as const
    const selectedLevel = filters.supportLevel === 'any' ? 1 : levelRank[filters.supportLevel]
    const itemLevel = item.accessSupportLevel ? levelRank[item.accessSupportLevel] : 0
    if (categoriesFit && itemLevel >= selectedLevel) return 2
  }
  return 1
}

function inclusionRank(item: Listing, filters: Filters) {
  if (!filters.prioritizeInclusion) return 0
  const listedGroups = item.inclusiveFor ?? []
  if (!listedGroups.length) return 0
  if (!filters.inclusionGroups.length) return 1
  if (listedGroups.includes('all-backgrounds') || filters.inclusionGroups.every(group => listedGroups.includes(group))) return 2
  if (filters.inclusionGroups.some(group => listedGroups.includes(group))) return 1
  return 0
}

function recommendationRank(item: Listing, filters: Filters) {
  return accessRank(item, filters) * 3 + inclusionRank(item, filters)
}

function matchesFilters(item: Listing, filters: Filters) {
  if (filters.city.trim() && !item.location.toLowerCase().includes(filters.city.trim().toLowerCase())) return false
  if (filters.opportunityType !== 'all' && item.opportunityType !== filters.opportunityType) return false
  if (filters.workMode !== 'all' && item.workMode !== filters.workMode) return false
  if (item.category === 'Roommate' && filters.roommateGender !== 'all' && item.roommateGender !== 'all' && item.roommateGender !== filters.roommateGender) return false
  if (filters.hasDisability && item.accessStatus === 'not-welcoming') return false
  return true
}

function FilterButton({ language, filters, onClick }: { language: Language; filters: Filters; onClick: () => void }) {
  const count = activeFilterCount(filters)
  return <button className="filters-button" onClick={onClick}>☷ <span>{filterCopy[language].button}</span>{count > 0 && <b>{count}</b>}</button>
}

function FilterDialog({ language, filters, onClose, onApply }: { language: Language; filters: Filters; onClose: () => void; onApply: (filters: Filters) => void }) {
  const [draft, setDraft] = useState<Filters>(filters)
  const t = filterCopy[language]
  const toggleCategory = (category: AccessCategory) => setDraft(current => ({ ...current, categories: current.categories.includes(category) ? current.categories.filter(value => value !== category) : [...current.categories, category] }))
  const toggleInclusionGroup = (group: InclusiveGroup) => setDraft(current => ({ ...current, inclusionGroups: current.inclusionGroups.includes(group) ? current.inclusionGroups.filter(value => value !== group) : [...current.inclusionGroups, group] }))
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="modal filter-modal" role="dialog" aria-modal="true" aria-labelledby="filter-title"><button className="modal-close" onClick={onClose} aria-label={language === 'en' ? 'Close' : 'Chiudi'}>×</button><div className="section-kicker">{t.filtersOn}</div><h2 className="modal-title" id="filter-title">{t.title}</h2><p className="modal-desc">{t.subtitle}</p>
    <form className="post-form filter-form" onSubmit={event => { event.preventDefault(); onApply(draft) }}>
      <label>{t.city}<input value={draft.city} onChange={event => setDraft({ ...draft, city: event.target.value })} placeholder={t.cityHint} /></label>
      <div className="form-row"><label>{t.type}<select value={draft.opportunityType} onChange={event => setDraft({ ...draft, opportunityType: event.target.value as Filters['opportunityType'] })}><option value="all">{t.all}</option><option value="job">{t.job}</option><option value="internship">{t.internship}</option><option value="other">{t.other}</option></select></label><label>{t.mode}<select value={draft.workMode} onChange={event => setDraft({ ...draft, workMode: event.target.value as Filters['workMode'] })}><option value="all">{t.all}</option><option value="online">{t.online}</option><option value="in-person">{t.inPerson}</option><option value="hybrid">{t.hybrid}</option></select></label></div>
      <label>{t.gender}<select value={draft.roommateGender} onChange={event => setDraft({ ...draft, roommateGender: event.target.value as RoommateGender })}><option value="all">{t.anyGender}</option><option value="women">{t.women}</option><option value="men">{t.men}</option></select><small className="filter-privacy">{t.genderNote}</small></label>
      <fieldset className="filter-inclusion"><legend>{t.inclusion}</legend><label className="filter-toggle"><input type="checkbox" checked={draft.hasDisability} onChange={event => setDraft({ ...draft, hasDisability: event.target.checked })} /><span>{t.accessToggle}</span></label></fieldset>
      {draft.hasDisability && <><fieldset className="filter-options"><legend>{t.accessIntro}</legend>{accessCategoryValues.map((category, index) => <label key={category} className="filter-check"><input type="checkbox" checked={draft.categories.includes(category)} onChange={() => toggleCategory(category)} /><span>{t.categories[index]}</span></label>)}</fieldset><label>{t.accessLevel}<select value={draft.supportLevel} onChange={event => setDraft({ ...draft, supportLevel: event.target.value as Filters['supportLevel'] })}><option value="any">{t.anyLevel}</option><option value="light">{t.light}</option><option value="moderate">{t.moderate}</option><option value="significant">{t.significant}</option></select></label><small className="filter-privacy">{t.privacy}</small></>}
      <fieldset className="filter-inclusion"><legend>{t.minorityInclusion}</legend><label className="filter-toggle"><input type="checkbox" checked={draft.prioritizeInclusion} onChange={event => setDraft({ ...draft, prioritizeInclusion: event.target.checked })} /><span>{t.prioritizeInclusion}</span></label>{draft.prioritizeInclusion && <><fieldset className="filter-options"><legend>{t.minorityIntro}</legend>{(['international', 'lgbtq', 'underrepresented', 'all-backgrounds'] as InclusiveGroup[]).map((group, index) => <label key={group} className="filter-check"><input type="checkbox" checked={draft.inclusionGroups.includes(group)} onChange={() => toggleInclusionGroup(group)} /><span>{t.minorityGroups[index]}</span></label>)}</fieldset><small className="filter-privacy">{t.minorityNote}</small></>}</fieldset>
      <div className="filter-actions"><button type="button" className="text-button" onClick={() => setDraft(emptyFilters)}>{t.reset}</button><button type="submit" className="button button-dark">{t.apply} <span>↗</span></button></div>
    </form></section></div>
}

function savedProfile(): StudentProfile {
  try {
    const saved = localStorage.getItem('unimate-profile')
    if (saved) return { ...initialProfile, ...(JSON.parse(saved) as Partial<StudentProfile>) }
  } catch { /* Fall back to the sample student profile. */ }
  return initialProfile
}

function profileItems(value: string) { return value.split(/[·,]/).map(item => item.trim()).filter(Boolean) }
function profileInitials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('') || 'U' }
function normalizedText(value: string) { return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') }
function hasAnyTerm(value: string, terms: string[]) {
  const normalized = normalizedText(value)
  return terms.some(term => normalized.includes(normalizedText(term)))
}
function localizedProfile(profile: StudentProfile, language: Language): StudentProfile {
  if (language === 'en') return profile
  const italian: Partial<Record<keyof StudentProfile, string>> = {
    university: 'Università di Pavia', location: 'Pavia, Italia', degree: 'Laurea triennale', field: 'Economia aziendale',
    languages: 'Inglese · Italiano · Cinese mandarino', skills: 'Assistenza clienti · Nozioni di caffetteria',
    experience: 'Ambasciatore studentesco · 1 anno', availability: 'Fine settimana · Sera',
    interests: 'Buon caffè · Cucina · Viaggi', preference: 'Part-time · Ristorazione · Assistenza clienti',
  }
  const result = { ...profile }
  for (const [key, value] of Object.entries(italian) as [keyof StudentProfile, string][]) {
    if (profile[key] === initialProfile[key]) (result[key] as string) = value
  }
  return result
}
function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const url = URL.createObjectURL(file)
    image.onload = () => {
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 512 / Math.max(image.width, image.height))
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale)
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not load image')) }
    image.src = url
  })
}

function localizeListing(item: Listing, language: Language): Listing {
  if (language === 'en') return item
  const index = starterListings.findIndex(seed => seed.id === item.id)
  if (index < 0) return item
  const listing = copy.it.listing
  const field = (values: string) => values.split('|')[index] ?? ''
  return { ...item, title: field(listing.title), description: field(listing.description), requirements: field(listing.requirements), availability: field(listing.availability), detail: field(listing.detail), tag: field(listing.tags) }
}

function LanguageSwitch({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  return <div className="language-switch" aria-label={language === 'en' ? 'Choose language' : 'Scegli la lingua'}><button className={language === 'en' ? 'active' : ''} aria-pressed={language === 'en'} onClick={() => onChange('en')}>EN</button><button className={language === 'it' ? 'active' : ''} aria-pressed={language === 'it'} onClick={() => onChange('it')}>IT</button></div>
}

function EventsSection({ language, city, onCityChange }: { language: Language; city: string; onCityChange: (city: string) => void }) {
  const t = eventsCopy[language]
  const [cityQuery, setCityQuery] = useState(city)
  const [category, setCategory] = useState<EventCategory | 'all'>('all')
  const [savedEvents, setSavedEvents] = useState<string[]>(() => {
    try { const value = localStorage.getItem('unimate-saved-events'); if (value) { const parsed = JSON.parse(value) as string[]; if (Array.isArray(parsed)) return parsed } } catch { /* Start with an empty saved events list. */ }
    return []
  })
  useEffect(() => setCityQuery(city), [city])
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim()
  const suggestions = cityQuery.trim() && normalize(cityQuery) !== normalize(city)
    ? eventPlaces.filter(place => normalize(place.name).includes(normalize(cityQuery))).slice(0, 7)
    : []
  const events = useMemo(() => sampleEventsFor(city, language), [city, language])
  const visibleEvents = category === 'all' ? events : events.filter(item => item.category === category)

  function chooseCity(name: string) {
    const match = eventPlaces.find(place => normalize(place.name) === normalize(name))
    const selectedCity = match?.name ?? name.trim()
    if (!selectedCity) return
    setCityQuery(selectedCity)
    setCategory('all')
    onCityChange(selectedCity)
  }

  function searchCity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = cityQuery.trim()
    if (!query) return
    const match = eventPlaces.find(place => normalize(place.name) === normalize(query))
    chooseCity(match?.name ?? query)
  }

  function toggleSaved(eventId: string) {
    const updated = savedEvents.includes(eventId) ? savedEvents.filter(id => id !== eventId) : [...savedEvents, eventId]
    setSavedEvents(updated)
    try { localStorage.setItem('unimate-saved-events', JSON.stringify(updated)) } catch { /* Saved events remain available in this tab. */ }
  }

  const categoryFilters: { value: EventCategory | 'all'; label: string }[] = [
    { value: 'all', label: t.all }, ...(['sports', 'city', 'culture', 'student', 'food'] as EventCategory[]).map(value => ({ value, label: t.categories[value] })),
  ]

  return <section id="events" className="events-section page-width">
    <div className="events-heading"><div><div className="section-kicker">{t.eyebrow}</div><h2>{t.title}<br /><em>{t.accent}</em></h2><p>{t.subtitle}</p></div><div className="events-heading-mark">✳<span>✦</span></div></div>
    <form className="events-search" onSubmit={searchCity} autoComplete="off"><label htmlFor="events-city-search">⌕ <span>{t.searchLabel}</span></label><div className="events-search-field"><input id="events-city-search" value={cityQuery} onChange={event => setCityQuery(event.target.value)} placeholder={t.searchHint} role="combobox" aria-autocomplete="list" aria-expanded={suggestions.length > 0} aria-controls="events-city-options" /><button className="button button-dark" type="submit">{t.search} <span>↗</span></button>
      {cityQuery.trim() && normalize(cityQuery) !== normalize(city) && <div className="events-suggestions" id="events-city-options" role="listbox"><div className="events-suggestions-label">{t.suggestions}</div>{suggestions.map(place => <button type="button" role="option" key={place.name} onClick={() => chooseCity(place.name)}><span><strong>{place.name}</strong><small>{place.region}</small></span><i>{t.cityKinds[place.kind]}</i></button>)}{!eventPlaces.some(place => normalize(place.name) === normalize(cityQuery)) && <button type="button" className="events-custom-place" onClick={() => chooseCity(cityQuery)}><span><strong>{t.useCity.replace('{city}', cityQuery)}</strong></span><i>↗</i></button>}</div>}
    </div></form>
    <div className="events-results"><div className="events-results-heading"><div><div className="section-kicker">{city}</div><h3>{t.cityHeading.replace('{city}', city)}</h3></div><span>{t.count.replace('{count}', String(events.length))}</span></div>
      <div className="events-filter-tabs" role="group" aria-label={t.all}>{categoryFilters.map(option => <button key={option.value} className={category === option.value ? 'active' : ''} aria-pressed={category === option.value} onClick={() => setCategory(option.value)}>{option.label}</button>)}</div>
      {visibleEvents.length ? <div className="events-grid">{visibleEvents.map((item, index) => { const isSaved = savedEvents.includes(item.id); const eventDate = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'it-IT', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${item.date}T12:00:00`)); const icon = ['⚽', '✦', '✳', '☕', '♫'][events.findIndex(event => event.id === item.id)]; return <article className="event-card" key={item.id}><div className={`event-card-art event-art-${index % 5}`}><span>{icon}</span><small>{t.categories[item.category]}</small><time>{eventDate}<b>{item.time}</b></time></div><div className="event-card-copy"><h4>{item.title}</h4><p>{item.description}</p><div className="event-venue"><span>⌖</span>{item.venue}</div><button className={`event-save-button ${isSaved ? 'saved' : ''}`} onClick={() => toggleSaved(item.id)}>{isSaved ? t.saved : t.save}<span>{isSaved ? '✓' : '＋'}</span></button></div></article> })}</div> : <div className="events-empty">{t.noCity}</div>}
      <p className="events-demo-note">✦ &nbsp;{t.demo}</p>
    </div>
  </section>
}

function HousingHub({ language, city, profile, interests, onCityChange, onToggleInterest }: { language: Language; city: string; profile: StudentProfile; interests: HousingInterest[]; onCityChange: (city: string) => void; onToggleInterest: (city: string) => void }) {
  const t = housingCopy[language]
  const [chatWith, setChatWith] = useState<HousingPerson | null>(null)
  const [chats, setChats] = useState<Record<string, ChatMessage[]>>(savedHousingChats)
  const [draft, setDraft] = useState('')
  const cities = [...new Set([...sampleHousingPeople.map(person => person.city), ...interests.map(item => item.city), city])]
  const people = sampleHousingPeople.filter(person => sameCity(person.city, city))
  const isLooking = interests.some(item => sameCity(item.city, city))

  function startChat(person: HousingPerson) {
    if (!chats[person.id]) {
      const updated = { ...chats, [person.id]: [{ from: 'them' as const, text: person.opener }] }
      setChats(updated)
      try { localStorage.setItem('unimate-housing-chats', JSON.stringify(updated)) } catch { /* Keep the conversation in this tab. */ }
    }
    setChatWith(person)
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!chatWith || !draft.trim()) return
    const outgoing = draft.trim()
    const current = chats[chatWith.id] ?? [{ from: 'them' as const, text: chatWith.opener }]
    const updated = { ...chats, [chatWith.id]: [...current, { from: 'you' as const, text: outgoing }] }
    setChats(updated); setDraft('')
    try { localStorage.setItem('unimate-housing-chats', JSON.stringify(updated)) } catch { /* Keep chat messages in this tab. */ }
    window.setTimeout(() => {
      setChats(existing => {
        const next = { ...existing, [chatWith.id]: [...(existing[chatWith.id] ?? current), { from: 'them' as const, text: t.reply }] }
        try { localStorage.setItem('unimate-housing-chats', JSON.stringify(next)) } catch { /* Demo replies stay in memory. */ }
        return next
      })
    }, 850)
  }

  return <>
    <section id="housing" className="housing-section page-width"><div className="housing-heading"><div><div className="section-kicker">{t.eyebrow}</div><h2>{t.title}<br /><em>{t.accent}</em></h2><p>{t.subtitle}</p></div><label className="housing-city-select"><span>{t.city}</span><select value={city} onChange={event => onCityChange(event.target.value)}>{cities.map(option => <option value={option} key={option}>{option}</option>)}</select></label></div>
      <div className={`housing-interest-banner ${isLooking ? 'is-looking' : ''}`}><span className="housing-interest-icon">⌂</span><div><strong>{isLooking ? t.listed.replace('{city}', city) : t.noInterest}</strong><small>{isLooking ? t.demo : t.demo}</small></div><button className={isLooking ? 'button button-outline' : 'button button-dark'} onClick={() => onToggleInterest(city)}>{isLooking ? t.remove : t.add}</button></div>
      {people.length ? <div className="housing-people-grid">{people.map(person => <article className="housing-person-card" key={person.id}><div className="housing-person-head"><Avatar initials={person.initials} color={person.color} /><div><h3>{person.name} <span>· {person.age}</span></h3><small>{person.city}</small></div><span className="housing-live-dot" title={t.online} /></div><p className="housing-person-about">{person.about}</p><div className="housing-fact"><span>{t.lookingFor}</span><strong>{person.lookingFor}</strong></div><div className="housing-fact"><span>{t.moveIn}</span><strong>{person.moveIn}</strong></div><button className="button button-dark housing-chat-button" onClick={() => startChat(person)}>{t.chat}</button></article>)}</div> : <div className="housing-empty"><span>⌂</span><p>{t.empty}</p></div>}
      <p className="housing-demo-note">✦ &nbsp;{t.demo}</p>
    </section>
    {chatWith && <div className="modal-backdrop housing-chat-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setChatWith(null) }}><section className="modal housing-chat-modal" role="dialog" aria-modal="true" aria-label={t.chatTitle.replace('{name}', chatWith.name)}><div className="housing-chat-header"><button className="chat-back-button" onClick={() => setChatWith(null)}>{t.back}</button><div className="housing-chat-person"><Avatar initials={chatWith.initials} color={chatWith.color} small /><div><strong>{chatWith.name}</strong><small>{chatWith.city} · {t.online}</small></div></div><button className="modal-close" onClick={() => setChatWith(null)} aria-label={language === 'en' ? 'Close' : 'Chiudi'}>×</button></div><div className="housing-chat-messages">{(chats[chatWith.id] ?? [{ from: 'them' as const, text: chatWith.opener }]).map((message, index) => <div className={`housing-chat-message ${message.from === 'you' ? 'from-you' : ''}`} key={`${chatWith.id}-${index}`}><small>{message.from === 'you' ? profile.name : chatWith.name}</small><p>{message.text}</p></div>)}</div><form className="housing-chat-compose" onSubmit={sendMessage}><input value={draft} onChange={event => setDraft(event.target.value)} placeholder={t.typing} aria-label={t.messageLabel} /><button className="button button-dark" type="submit" disabled={!draft.trim()}>{t.send} ↗</button></form><small className="housing-chat-note">{t.demo}</small></section></div>}
  </>
}

function VacancyPage({ item: rawItem, language, onLanguageChange, profile, filters, onFiltersChange, housingInterests, onToggleHousingInterest }: { item: Listing; language: Language; onLanguageChange: (language: Language) => void; profile: StudentProfile; filters: Filters; onFiltersChange: (filters: Filters) => void; housingInterests: HousingInterest[]; onToggleHousingInterest: (city: string) => void }) {
  const item = localizeListing(rawItem, language)
  const visibleProfile = localizedProfile(profile, language)
  const t = vacancyCopy[language]
  const w = vacancyWords[language]
  const [requests, setRequests] = useState<string[]>([])
  const [toast, setToast] = useState('')
  const [applied, setApplied] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [housingDismissed, setHousingDismissed] = useState(false)
  const housing = housingCopy[language]
  const lookingHere = housingInterests.some(interest => sameCity(interest.city, item.location))
  useEffect(() => { document.title = `${item.title} — SkillUp` }, [item.title])
  const profileSkillList = profileItems(visibleProfile.skills)
  const required = item.id === 2
    ? (() => {
        const skills = profile.skills
        const languages = profile.languages
        const present = [
          hasAnyTerm(skills, ['customer service', 'customer support', 'servizio clienti', 'assistenza clienti']),
          hasAnyTerm(`${skills} ${languages}`, ['english', 'inglese']),
          hasAnyTerm(skills, ['italian for guest conversations', 'conversational italian', 'italiano conversazionale', 'italiano per parlare con gli ospiti', 'italiano per conversazioni con gli ospiti', 'italian b2', 'italian c1', 'italiano b2', 'italiano c1']),
          hasAnyTerm(skills, ['booking system', 'reservation system', 'front desk software', 'sistemi di prenotazione', 'software gestionale reception']),
        ]
        const labels = [...w.have, ...w.missing]
        return { have: labels.filter((_, index) => present[index]), missing: labels.filter((_, index) => !present[index]) }
      })()
    : item.id === 5
      ? { have: [w.skills[1], w.skills[0]], missing: w.roleMissing }
      : { have: profileItems(profile.skills).filter(skill => normalizedText(`${rawItem.requirements} ${rawItem.title}`).includes(normalizedText(skill.split(' ')[0]))), missing: item.requirements.split(/[·,]/).map(skill => skill.trim()).filter(Boolean).slice(0, 3) }
  const company = item.id === 2 ? 'CoLab Pavia' : item.id === 5 ? 'Trattoria del Centro' : t.notFound
  const description = item.id === 2 ? t.frontDesk : item.id === 5 ? t.restaurant : item.description
  const match = Math.round((required.have.length / Math.max(1, required.have.length + required.missing.length)) * 100)
  const action = (name: string) => {
    setRequests(current => current.includes(name) ? current : [...current, name])
    setToast(t.requestMessage.replace('{name}', name))
    window.setTimeout(() => setToast(''), 4500)
  }
  const apply = () => {
    setApplied(true)
    setToast(t.applyMessage)
    window.setTimeout(() => setToast(''), 4500)
  }

  return <div className="vacancy-page">
    <header className="vacancy-header"><div className="vacancy-header-inner"><Logo /><a className="vacancy-back" href="/">{t.back}</a><span className="vacancy-header-note">{t.header}</span><FilterButton language={language} filters={filters} onClick={() => setFiltersOpen(true)} /><LanguageSwitch language={language} onChange={onLanguageChange} /></div></header>
    <main className="vacancy-main">
      <nav className="vacancy-breadcrumb"><a href="/">{t.home}</a><span>›</span><a href="/#opportunities">{t.jobs}</a><span>›</span><span>{company}</span></nav>
      <div className="vacancy-columns"><div className="vacancy-content">
        <section className="vacancy-intro card-surface"><div className="vacancy-company"><span className="company-mark">{company.slice(0, 1)}</span><div><strong>{company}</strong><small>{t.verified}</small></div><span className="vacancy-verified">✓ SkillUp</span></div><span className="listing-tag">{item.tag === 'JUST POSTED' || item.tag === 'APPENA PUBBLICATA' ? t.new : t.student}</span><h1>{item.title}</h1><div className="vacancy-summary"><span>⌖ &nbsp;{item.location}, {t.location}</span><span>◷ &nbsp;{item.availability}</span></div><div className="vacancy-salary">{item.detail}</div><div className="vacancy-facts"><div><span>{t.employment}</span><strong>{item.opportunityType === 'internship' ? filterCopy[language].internship : t.partTime}</strong></div><div><span>{filterCopy[language].mode}</span><strong>{item.workMode === 'online' ? filterCopy[language].online : item.workMode === 'hybrid' ? filterCopy[language].hybrid : filterCopy[language].inPerson}</strong></div><div><span>{t.schedule}</span><strong>{item.id === 2 ? t.days : item.id === 7 ? item.availability : t.weekends}</strong></div><div><span>{t.experience}</span><strong>{t.noExperience}</strong></div><div><span>{language === 'en' ? 'ACCESSIBILITY' : 'ACCESSIBILITÀ'}</span><strong>{item.accessStatus === 'welcoming' ? filterCopy[language].accessWelcoming : item.accessStatus === 'not-welcoming' ? filterCopy[language].accessNo : filterCopy[language].accessUnspecified}</strong></div></div></section>
        <section className="vacancy-description card-surface"><div className="vacancy-section-heading"><span>01</span><div><h2>{t.about}</h2><p>{t.aboutSub}</p></div></div><p>{description}</p><h3>{t.tasks}</h3><ul>{t.tasksList.map(task => <li key={task}>{task}</li>)}</ul><h3>{t.offer}</h3><ul>{t.offerList.map(offer => <li key={offer}>{offer}</li>)}<li>{item.detail}</li></ul></section>
        <section className="vacancy-skills card-surface"><div className="vacancy-section-heading"><span>02</span><div><h2>{t.skills}</h2><p>{t.skillsSub}</p></div><span className="skill-match-score">{match}%</span></div><div className="skills-legend"><span><i className="legend-dot have" /> {t.have}</span><span><i className="legend-dot missing" /> {t.learn}</span></div><div className="skill-chip-list">{required.have.map(skill => <span className="skill-chip skill-have" key={`have-${skill}`}>✓ &nbsp;{skill}</span>)}{required.missing.map(skill => <span className="skill-chip skill-missing" key={`miss-${skill}`}>＋ &nbsp;{skill}</span>)}</div><p className="skills-explainer">{t.skillsNote}</p></section>
        <section className="learning-section"><div className="learning-heading"><div className="section-kicker">{t.next}</div><h2>{t.learnTitle}<br /><em>{t.learnAccent}</em></h2><p>{t.learnSub}</p></div><div className="learning-grid">{required.missing.map((skill, index) => {
          const italian = skill.toLowerCase().includes(language === 'it' ? 'italiano' : 'italian')
          const mentor = italian ? { name: 'Giulia Rossi', initials: 'GR', note: t.mentorItalian, color: 'peach' } : { name: 'Amir K.', initials: 'AK', note: t.mentorService, color: 'sage' }
          const link = italian ? learningLinks.italian : learningLinks.service
          return <article className="learning-card" key={`${skill}-${index}`}><div className="learning-card-top"><span className="learning-number">{t.skill} {String(index + 1).padStart(2, '0')}</span><span className="learning-flower">✳</span></div><h3>{skill}</h3><p className="learning-hint">{t.learnHint}</p><div className="mentor-box"><div className="mentor-info"><Avatar initials={mentor.initials} color={mentor.color} small /><div><strong>{mentor.name}</strong><small>{mentor.note}</small></div></div><button className={`mentor-button ${requests.includes(skill) ? 'requested' : ''}`} onClick={() => action(skill)}>{requests.includes(skill) ? t.requested : t.ask}</button></div><div className="course-divider"><span>{t.or}</span></div><a className="course-link" href={link.href} target="_blank" rel="noreferrer"><span className="course-icon">↗</span><span><strong>{w.links[italian ? 0 : 1]}</strong><small>{t.open}</small></span><span className="course-arrow">↗</span></a></article>
        })}</div></section>
        <section className="vacancy-about card-surface"><div className="vacancy-section-heading"><span>03</span><div><h2>{t.aboutEmployer}</h2><p>{company} · Pavia</p></div></div><p>{t.aboutText}</p><div className="employer-tags"><span>{t.team}</span><span>{t.flexible}</span><span>{t.students}</span></div></section>
        {!housingDismissed && <section className="vacancy-housing-card card-surface"><div className="vacancy-housing-art">⌂<span>✳</span></div><div className="vacancy-housing-copy"><div className="section-kicker">{language === 'en' ? 'A PLACE TO CALL HOME' : 'UNA CASA TUTTA TUA'}</div><h2>{housing.promptTitle.replace('{city}', item.location)}</h2><p>{housing.promptText}</p>{lookingHere ? <div className="vacancy-housing-confirm"><span>✓ &nbsp;{housing.saved.replace('{city}', item.location)}</span><a href={`/#housing`}>{housing.seePeople.replace('{city}', item.location)}</a><button className="text-button" onClick={() => onToggleHousingInterest(item.location)}>{language === 'en' ? 'Remove my interest' : 'Rimuovi la mia ricerca'}</button></div> : <div className="vacancy-housing-actions"><button className="button button-dark" onClick={() => onToggleHousingInterest(item.location)}>{housing.yes}</button><button className="text-button" onClick={() => setHousingDismissed(true)}>{housing.no}</button></div>}</div></section>}
      </div><aside className="vacancy-aside"><div className="apply-card card-surface"><span className="apply-label">{t.match}</span><div className="apply-match"><strong>{match}%</strong><span>{language === 'en' ? <>profile<br />match</> : <>affinità<br />al profilo</>}</span></div><div className="match-meter"><span style={{ width: `${match}%` }} /></div><p>{required.have.length} {language === 'en' ? 'skills already fit. You can learn the rest.' : 'competenze già adatte. Puoi imparare il resto.'}</p><button className="button button-dark apply-button" onClick={apply}>{applied ? t.applied : t.apply}</button><small>{t.applyNote}</small></div><div className="aside-profile card-surface"><div className="aside-profile-head"><Avatar initials={profileInitials(visibleProfile.name)} color="lilac" src={visibleProfile.avatar} /><div><span>{t.profile}</span><strong>{visibleProfile.name}</strong><small>{visibleProfile.university}</small></div></div><div className="aside-skills-title">{t.profileSkills}</div>{profileSkillList.map(skill => <div className="aside-skill" key={skill}><span className={required.have.includes(skill) ? 'aside-check' : 'aside-neutral'}>{required.have.includes(skill) ? '✓' : '·'}</span>{skill}</div>)}<a href="/#matching" className="aside-profile-link">{t.viewProfile}</a></div><div className="aside-tip"><span>✦</span><p><strong>{t.tipTitle}</strong><br />{t.tip}</p></div></aside></div>
    </main>
    {toast && <div className="toast vacancy-toast" role="status"><span>✳</span>{toast}<button onClick={() => setToast('')}>×</button></div>}
    {filtersOpen && <FilterDialog language={language} filters={filters} onClose={() => setFiltersOpen(false)} onApply={onFiltersChange} />}
  </div>
}

function Logo() { return <a className="logo" href="#top" aria-label="SkillUp"><span className="logo-mark">S<span>·</span></span><span>Skill<span className="logo-mate">Up</span></span></a> }
function Avatar({ initials, color = 'peach', small = false, src }: { initials: string; color?: string; small?: boolean; src?: string }) { return <span className={`avatar avatar-${color} ${small ? 'avatar-small' : ''}`}>{src ? <img src={src} alt="" /> : initials}</span> }
function App() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('unimate-language') === 'it' ? 'it' : 'en')
  const [profile, setProfile] = useState<StudentProfile>(savedProfile)
  const [housingInterests, setHousingInterests] = useState<HousingInterest[]>(savedHousingInterests)
  const [housingCity, setHousingCity] = useState(() => localStorage.getItem('unimate-housing-city') || savedProfile().location.split(',')[0] || 'Pavia')
  const [eventsCity, setEventsCity] = useState(() => localStorage.getItem('unimate-events-city') || savedProfile().location.split(',')[0] || 'Pavia')
  const [filters, setFilters] = useState<Filters>(savedFilters)
  const [listings, setListings] = useState(savedListings)
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All')
  const [selected, setSelected] = useState<Listing | null>(null)
  const [modal, setModal] = useState<'post' | 'profile' | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [posted, setPosted] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileAvatarDraft, setProfileAvatarDraft] = useState('')
  const [showAll, setShowAll] = useState(false)
  const t = copy[language]
  const visibleProfile = localizedProfile(profile, language)

  useEffect(() => {
    const syncLanguage = (event: StorageEvent) => {
      if (event.key === 'unimate-language' && (event.newValue === 'en' || event.newValue === 'it')) setLanguage(event.newValue)
      if (event.key === 'unimate-profile') setProfile(savedProfile())
      if (event.key === 'unimate-filters') setFilters(savedFilters())
      if (event.key === 'unimate-housing-interests') setHousingInterests(savedHousingInterests())
      if (event.key === 'unimate-housing-city' && event.newValue) setHousingCity(event.newValue)
      if (event.key === 'unimate-events-city' && event.newValue) setEventsCity(event.newValue)
    }
    window.addEventListener('storage', syncLanguage)
    return () => window.removeEventListener('storage', syncLanguage)
  }, [])

  function changeLanguage(next: Language) {
    setLanguage(next)
    try { localStorage.setItem('unimate-language', next) } catch { /* Language remains available for this page. */ }
  }

  function updateFilters(next: Filters) {
    setFilters(next)
    try { localStorage.setItem('unimate-filters', JSON.stringify(next)) } catch { /* Keep filters active in this tab. */ }
    setFiltersOpen(false)
    setShowAll(true)
  }

  function chooseHousingCity(city: string) {
    setHousingCity(city)
    try { localStorage.setItem('unimate-housing-city', city) } catch { /* Keep the city in this tab. */ }
  }

  function chooseEventsCity(city: string) {
    setEventsCity(city)
    try { localStorage.setItem('unimate-events-city', city) } catch { /* Keep the selected events city in this tab. */ }
  }

  function toggleHousingInterest(city: string) {
    const existing = housingInterests.some(interest => sameCity(interest.city, city))
    const updated = existing ? housingInterests.filter(interest => !sameCity(interest.city, city)) : [...housingInterests, { city }]
    setHousingInterests(updated)
    try { localStorage.setItem('unimate-housing-interests', JSON.stringify(updated)) } catch { /* Keep housing interest in this tab. */ }
    if (!existing) chooseHousingCity(city)
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const updated: StudentProfile = {
      name: String(data.get('name')).trim(), age: String(data.get('age')).trim(),
      university: String(data.get('university')).trim(), location: String(data.get('location')).trim(),
      degree: String(data.get('degree')).trim(), field: String(data.get('field')).trim(),
      languages: String(data.get('languages')).trim(), skills: String(data.get('skills')).trim(),
      experience: String(data.get('experience')).trim(), availability: String(data.get('availability')).trim(),
      interests: String(data.get('interests')).trim(), preference: String(data.get('preference')).trim(),
      avatar: profileAvatarDraft || profile.avatar,
    }
    setProfile(updated)
    try { localStorage.setItem('unimate-profile', JSON.stringify(updated)) } catch { /* Keep the edited profile in this tab. */ }
    setProfileAvatarDraft('')
    setModal(null)
    setProfileSaved(true)
    window.setTimeout(() => setProfileSaved(false), 4500)
  }

  const filtered = useMemo(() => listings.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory
    const view = localizeListing(item, language)
    const haystack = `${view.title} ${categoryLabels[language][item.category]} ${item.location} ${view.description} ${view.requirements}`.toLowerCase()
    return matchesCategory && matchesFilters(item, filters) && haystack.includes(query.toLowerCase().trim())
  }).sort((a, b) => recommendationRank(b, filters) - recommendationRank(a, filters)), [listings, activeCategory, query, language, filters])
  const matched = useMemo(() => filtered.map(item => {
    const text = `${item.title} ${item.description} ${item.requirements} ${item.availability}`.toLowerCase()
    const skillWords = profileItems(profile.skills).flatMap(value => value.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter(value => value.length >= 4)
    const languageWords = profileItems(profile.languages).flatMap(value => value.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter(value => value.length >= 4)
    const preferenceWords = profileItems(profile.preference).flatMap(value => value.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter(value => value.length >= 4)
    const location = profile.location.split(',')[0].trim().toLowerCase()
    const skillScore = Math.min(24, skillWords.filter(word => text.includes(word)).length * 8)
    const languageScore = Math.min(12, languageWords.filter(word => text.includes(word)).length * 6)
    const preferenceScore = Math.min(12, preferenceWords.filter(word => text.includes(word)).length * 6)
    const locationScore = location && item.location.toLowerCase().includes(location) ? 20 : 0
    const availabilityWords = profileItems(profile.availability).flatMap(value => value.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter(value => value.length >= 4)
    const availabilityScore = availabilityWords.some(word => text.includes(word)) ? 10 : 0
    return { ...item, match: Math.min(99, 40 + skillScore + languageScore + preferenceScore + locationScore + availabilityScore) }
  }).sort((a, b) => recommendationRank(b, filters) - recommendationRank(a, filters) || (b.match ?? 0) - (a.match ?? 0)).slice(0, 3), [filtered, profile, filters])
  const selectedView = selected ? localizeListing(selected, language) : null

  const vacancyId = new URLSearchParams(window.location.search).get('vacancy')
  useEffect(() => {
    document.documentElement.lang = language
    if (!vacancyId) document.title = language === 'en' ? 'SkillUp — Your student life, connected' : 'SkillUp — La vita da studente, in connessione'
  }, [language, vacancyId])
  if (vacancyId) {
    const vacancy = listings.find(item => String(item.id) === vacancyId)
    return vacancy ? <VacancyPage item={vacancy} language={language} onLanguageChange={changeLanguage} profile={profile} filters={filters} onFiltersChange={updateFilters} housingInterests={housingInterests} onToggleHousingInterest={toggleHousingInterest} /> : <div className="vacancy-not-found"><h1>{vacancyCopy[language].notFound}</h1><a href="/">{vacancyCopy[language].return}</a></div>
  }

  function openListing(item: Listing) {
    if (item.category === 'Job') {
      window.open(`${window.location.origin}/?vacancy=${encodeURIComponent(item.id)}`, '_blank', 'noopener,noreferrer')
      return
    }
    setSelected(item)
  }

  function browse(category: Category | 'All' = 'All') {
    setActiveCategory(category); setShowAll(true)
    document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' })
  }
  function coverShift() {
    setSelected(null); setNotice(t.toast.covered)
    window.setTimeout(() => setNotice(''), 5000)
  }
  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const category = data.get('category') as Category
    const title = String(data.get('title')).trim()
    const newListing: Listing = withListingDefaults({
      id: Date.now(), title, category, location: String(data.get('location')).trim(),
      description: String(data.get('description')).trim(), requirements: String(data.get('requirements') || 'No special requirements'),
      availability: String(data.get('availability')).trim(), author: 'You', initials: 'YO', color: 'peach',
      detail: String(data.get('detail') || (language === 'en' ? 'Get in touch to find out more' : 'Contattaci per maggiori dettagli')), tag: language === 'en' ? 'JUST POSTED' : 'APPENA PUBBLICATA', match: 88,
      opportunityType: category === 'Job' || category === 'Shift swap' ? data.get('opportunityType') as OpportunityType : 'other', workMode: data.get('workMode') as WorkMode,
      accessStatus: data.get('accessStatus') as AccessStatus, accessSupportLevel: (String(data.get('accessSupportLevel') || '') || undefined) as Listing['accessSupportLevel'],
      roommateGender: data.get('roommateGender') as RoommateGender,
      accessCategories: data.getAll('accessCategories') as AccessCategory[],
      inclusiveFor: data.getAll('inclusiveFor') as InclusiveGroup[],
    })
    const updated = [newListing, ...listings]
    setListings(updated)
    try { localStorage.setItem('unimate-listings', JSON.stringify(updated)) } catch { /* Keep the new post in memory for this tab. */ }
    setQuery(''); setActiveCategory('All'); setModal(null); setPosted(true); setShowAll(true)
    window.setTimeout(() => setPosted(false), 5000)
    window.setTimeout(() => document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }
  function closeModal() { setModal(null); setSelected(null) }

  return <div id="top">
    <header className="topbar"><div className="nav-wrap"><Logo /><nav className="nav-links"><a href="#opportunities">{t.nav[0]}</a><a href="#events">{t.eventsNav}</a><a href="#housing">{t.nav[5]}</a><a href="#how">{t.nav[1]}</a><a href="#matching">{t.nav[2]}</a></nav><div className="nav-actions"><FilterButton language={language} filters={filters} onClick={() => setFiltersOpen(true)} /><LanguageSwitch language={language} onChange={changeLanguage} /><button className="nav-profile" onClick={() => { setProfileAvatarDraft(profile.avatar); setModal('profile') }}><Avatar initials={profileInitials(profile.name)} color="lilac" small src={profile.avatar} /><span>{t.nav[3]}</span></button><button className="button button-dark button-small" aria-label={t.nav[4]} onClick={() => setModal('post')}>＋ <span>{t.nav[4]}</span></button></div><a className="mobile-post" aria-label={t.nav[4]} href="#opportunities" onClick={(e) => { e.preventDefault(); setModal('post') }}>＋</a></div></header>

    <main>
      <section className="hero page-width">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> {t.hero.eyebrow}</div><h1>{t.hero.title}<br /><em>{t.hero.accent}</em></h1><p className="hero-lede">{t.hero.subtitle}</p>
          <form className="hero-search" onSubmit={e => { e.preventDefault(); browse('All') }}><span className="search-icon">⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.hero.placeholder} aria-label={t.board.search} /><span className="search-separator" /><button type="submit" aria-label={t.hero.search}>{t.hero.search} <span>↗</span></button></form>
          <div className="hero-footnote"><span className="avatar-stack"><Avatar initials="GR" color="peach" small /><Avatar initials="MB" color="sage" small /><Avatar initials="EV" color="lilac" small /></span><span>{t.hero.made}</span><span className="foot-sep">·</span><span>🌍 {t.hero.welcome}</span></div>
        </div>
        <div className="hero-art" aria-label={t.hero.art}><div className="art-sun" /><div className="art-label label-top"><span>✦</span> {t.hero.people}</div><div className="art-blob"><div className="person person-one"><div className="head head-one" /><div className="body body-one" /><div className="arm arm-one" /></div><div className="person person-two"><div className="head head-two" /><div className="body body-two" /><div className="arm arm-two" /></div><div className="person person-three"><div className="head head-three" /><div className="body body-three" /></div><div className="coffee-cup">☕</div><div className="plant">✿</div></div><div className="art-label label-bottom"><span className="mini-dot" /> {t.hero.nearby}</div><div className="spark spark-one">✳</div><div className="spark spark-two">✦</div></div>
      </section>

      <section className="category-section page-width" aria-label={t.categories.eyebrow}><div className="section-kicker">{t.categories.eyebrow}</div><div className="category-grid">{categories.map((item, index) => <button key={item.name} className="category-card" onClick={() => browse(item.name)}><span className={`category-icon ${item.tone}`}>{item.icon}</span><span className="category-title">{t.categories.title[index]}</span><span className="category-sub">{t.categories.sub[index]}</span><span className="category-arrow">↗</span></button>)}</div></section>

      <section id="opportunities" className="opportunities-section"><div className="page-width"><div className="section-heading"><div><div className="section-kicker">{t.board.eyebrow}</div><h2>{t.board.title}<br />{t.board.second}</h2></div><button className="button button-outline" onClick={() => setModal('post')}>＋ {t.board.post}</button></div>
        <div className="listing-tools"><div className="filter-pills">{(['All', ...categories.map(c => c.name)] as (Category | 'All')[]).map(category => <button key={category} className={`filter-pill ${activeCategory === category ? 'selected' : ''}`} onClick={() => { setActiveCategory(category); setShowAll(true) }}>{categoryLabels[language][category]}</button>)}</div><div className="listing-search-tools"><FilterButton language={language} filters={filters} onClick={() => setFiltersOpen(true)} /><label className="listing-search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.board.search} aria-label={t.board.search} />{query && <button onClick={() => setQuery('')} aria-label={t.modal.close}>×</button>}</label></div></div>
        {filtered.length ? <div className="listing-grid">{(showAll ? filtered : filtered.slice(0, 4)).map(item => { const view = localizeListing(item, language); const workLabel = item.workMode === 'online' ? filterCopy[language].online : item.workMode === 'hybrid' ? filterCopy[language].hybrid : filterCopy[language].inPerson; const typeLabel = item.opportunityType === 'internship' ? filterCopy[language].internship : item.opportunityType === 'job' ? filterCopy[language].job : filterCopy[language].other; return <article className="listing-card" key={item.id} onClick={() => openListing(item)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && openListing(item)}><div className="listing-card-top"><span className={`listing-tag ${item.category === 'Shift swap' ? 'tag-hot' : ''}`}>{view.tag}</span><button className="save-button" aria-label={t.board.save} onClick={e => { e.stopPropagation(); setNotice(t.toast.saved); window.setTimeout(() => setNotice(''), 3000) }}>♡</button></div><div className="listing-category">{categoryLabels[language][item.category]} <span>·</span> {item.location} <span>·</span> {workLabel} <span>·</span> {typeLabel}</div>{filters.hasDisability && <span className={`access-indicator ${item.accessStatus === 'welcoming' ? 'access-good' : 'access-neutral'}`}>{item.accessStatus === 'welcoming' ? filterCopy[language].accessWelcoming : filterCopy[language].accessUnspecified}</span>}{filters.prioritizeInclusion && item.inclusiveFor?.length ? <span className="access-indicator inclusion-indicator">{language === 'en' ? 'Inclusive welcome noted' : 'Inclusione indicata'}</span> : null}<h3>{view.title}</h3><p className="listing-description">{view.description}</p><div className="listing-meta"><span>◷ &nbsp;{view.availability}</span><strong>{view.detail}</strong></div><div className="listing-bottom"><div className="author"><Avatar initials={item.initials} color={item.color} small /><span>{item.author}</span></div><span className="listing-open">{item.opportunityType === 'job' || item.opportunityType === 'internship' ? t.board.openJob : t.board.details}</span></div></article> })}</div> : <div className="empty-state"><span>✿</span><h3>{t.board.emptyTitle}</h3><p>{activeFilterCount(filters) ? filterCopy[language].empty : t.board.empty}</p><button className="button button-outline" onClick={() => { setQuery(''); setActiveCategory('All'); updateFilters(emptyFilters) }}>{t.board.showAll}</button></div>}
        {filtered.length > 4 && <div className="center-button"><button className="text-button" onClick={() => setShowAll(!showAll)}>{showAll ? t.board.less : t.board.seeAll}</button></div>}
      </div></section>

      <EventsSection language={language} city={eventsCity} onCityChange={chooseEventsCity} />

      <HousingHub language={language} city={housingCity} profile={profile} interests={housingInterests} onCityChange={chooseHousingCity} onToggleInterest={toggleHousingInterest} />

      <section id="how" className="how-section page-width"><div className="how-intro"><div className="section-kicker">{t.how.eyebrow}</div><h2>{t.how.title}<br />{t.how.second}</h2><p>{t.how.subtitle}</p></div><div className="steps-grid">{t.how.steps.map(([title, body], index) => <div className="step-card" key={title}><span className="step-number">0{index + 1}</span><div className={`step-illustration ${['step-search', 'step-wave', 'step-heart'][index]}`}>{['⌕', '↗', '♡'][index]}<span>{['⋯', '✳', '✦'][index]}</span></div><h3>{title}</h3><p>{body}</p></div>)}</div></section>

      <section className="difference-section"><div className="page-width difference-inner"><div className="difference-copy"><div className="section-kicker">{t.difference.eyebrow}</div><h2>{t.difference.title}<br /><em>{t.difference.accent}</em></h2><p>{t.difference.paragraph}</p><div className="difference-list">{t.difference.points.map(([title, body], index) => <div key={title}><span>{['✳', '♡', '↗'][index]}</span><strong>{title}</strong><small>{body}</small></div>)}</div></div><div className="difference-visual"><div className="chat chat-one"><span className="chat-emoji">🧋</span><div><strong>{t.difference.chat[0]}</strong><small>{t.difference.chat[1]}</small></div></div><div className="chat chat-two"><span className="chat-emoji">🌿</span><div><strong>{t.difference.chat[2]}</strong><small>{t.difference.chat[3]}</small></div></div><div className="chat chat-three"><div className="unimate-mini"><span>S·</span></div><div><strong>{t.difference.chat[4]}</strong><small>{t.difference.chat[5]}</small></div><span className="chat-check">✓</span></div><div className="scribble">{language === 'en' ? <>less searching,<br />more connecting</> : <>meno ricerche,<br />più incontri</>} <span>↗</span></div><div className="diff-flower">✳</div></div></div></section>

      <section id="matching" className="matching-section page-width"><div className="match-head"><div><div className="section-kicker">{t.matching.eyebrow}</div><h2>{t.matching.title}<br />{t.matching.second}</h2><p>{t.matching.subtitle}</p></div><div className="match-badge"><span>✦</span> {t.matching.badge}</div></div><div className="match-layout"><div className="profile-card"><div className="profile-top"><div><span className="profile-label">{t.matching.profile}</span><h3>{visibleProfile.name} <span>· {visibleProfile.age}</span></h3><p>{visibleProfile.university} · {visibleProfile.location}</p></div><Avatar initials={profileInitials(visibleProfile.name)} color="lilac" src={visibleProfile.avatar} /></div><div className="profile-divider" /><div className="profile-detail"><span>{t.matching.languages}</span><div>{profileItems(visibleProfile.languages).map(item => <i key={item}>{item}</i>)}</div></div><div className="profile-detail"><span>{t.matching.skills}</span><div className="skill-pills">{profileItems(visibleProfile.skills).map(item => <i key={item}>{item}</i>)}</div></div><div className="profile-detail"><span>{profileFormCopy[language].education}</span><div className="skill-pills"><i>{visibleProfile.degree}</i><i>{visibleProfile.field}</i></div></div><div className="profile-detail"><span>{t.matching.availability}</span><div className="skill-pills">{profileItems(visibleProfile.availability).map(item => <i key={item}>{item}</i>)}</div></div><button className="text-button profile-edit" onClick={() => { setProfileAvatarDraft(profile.avatar); setModal('profile') }}>{t.matching.viewProfile} · {profileFormCopy[language].edit}</button></div>
        <div className="match-results"><div className="match-results-head"><span>{t.matching.picked}</span><span className="match-spark">✳</span></div>{matched.map(item => { const view = localizeListing(item, language); return <button className="match-row" key={item.id} onClick={() => openListing(item)}><div className="match-icon">{item.category === 'Shift swap' ? '⇄' : item.category === 'Job' ? '↗' : item.category === 'Roommate' ? '⌂' : '✳'}</div><div className="match-info"><span>{categoryLabels[language][item.category]} · {item.location}</span><strong>{view.title}</strong><small>{view.availability}</small></div><span className="match-score">{item.match}%<small>{t.matching.match}</small></span></button> })}<div className="match-note">✦ &nbsp;{t.matching.based}</div></div></div><p className="prototype-note">{t.matching.note}</p></section>

      <section className="cta-section page-width"><div className="cta-card"><div className="cta-flower">✳</div><div><div className="section-kicker">{t.cta.eyebrow}</div><h2>{t.cta.title}<br />{t.cta.second} <em>{t.cta.accent}</em></h2></div><button className="button button-dark" onClick={() => setModal('post')}>{t.cta.button} <span>↗</span></button><div className="cta-orbit">S·</div></div></section>
    </main>

    <footer className="footer"><div className="page-width footer-top"><div className="footer-brand"><Logo /><p>{t.footer.description.split('\n').map((line, index) => <Fragment key={line}>{index > 0 && <br />}{line}</Fragment>)}</p></div><div className="footer-links"><div><span>{t.footer.explore}</span><a href="#opportunities">{t.footer.opportunities}</a><a href="#matching">{t.footer.forYou}</a></div><div><span>{t.footer.brand}</span><a href="#how">{t.footer.how}</a><a href="#top">{t.footer.community}</a></div><div><span>{t.footer.made}</span><div className="footer-made">{t.footer.forStudentLife}</div><small>{t.footer.prototype}</small></div></div></div><div className="page-width footer-bottom"><span>{t.footer.copyright}</span><span>{t.footer.slogan} <b>✳</b></span></div></footer>

    {(notice || posted || profileSaved) && <div className="toast" role="status"><span>✳</span>{profileSaved ? profileFormCopy[language].saved : posted ? t.toast.posted : notice}<button onClick={() => { setNotice(''); setPosted(false); setProfileSaved(false) }}>×</button></div>}
    {(selected || modal) && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal() }}><section className="modal" role="dialog" aria-modal="true" aria-label={modal === 'post' ? t.modal.postTitle : modal === 'profile' ? t.nav[3] : t.modal.details}><button className="modal-close" onClick={closeModal} aria-label={t.modal.close}>×</button>
      {selected && selectedView && <><span className={`listing-tag ${selected.category === 'Shift swap' ? 'tag-hot' : ''}`}>{selectedView.tag}</span><div className="listing-category modal-category">{categoryLabels[language][selected.category]} <span>·</span> {selected.location}</div><h2 className="modal-title">{selectedView.title}</h2><p className="modal-desc">{selectedView.description}</p><div className="modal-facts"><div><small>{t.modal.when}</small><strong>{selectedView.availability}</strong></div><div><small>{t.modal.detail}</small><strong>{selectedView.detail}</strong></div><div><small>{t.modal.goodToKnow}</small><strong>{selectedView.requirements}</strong></div></div><div className="modal-author"><Avatar initials={selected.initials} color={selected.color} /><div><strong>{language === 'en' ? `Posted by ${selected.author}` : `Pubblicato da ${selected.author}`}</strong><small>{t.modal.author}</small></div></div><button className="button button-dark modal-action" onClick={selected.category === 'Shift swap' && selected.id === 1 ? coverShift : () => { setSelected(null); setNotice(t.toast.message.replace('{name}', selected.author)); window.setTimeout(() => setNotice(''), 5000) }}>{selected.category === 'Shift swap' && selected.id === 1 ? t.modal.shift : t.modal.interested}</button><small className="modal-foot">{t.modal.friendly}</small></>}
      {modal === 'post' && <><div className="section-kicker">{t.modal.postKicker}</div><h2 className="modal-title">{t.modal.postTitle}</h2><p className="modal-desc">{t.modal.postSubtitle}</p><form className="post-form" onSubmit={publish}><label>{t.modal.category}<select name="category" required defaultValue="Job">{categories.map(c => <option key={c.name} value={c.name}>{categoryLabels[language][c.name]}</option>)}</select></label><label>{filterCopy[language].roommatePreference}<select name="roommateGender" defaultValue="all"><option value="all">{filterCopy[language].anyGender}</option><option value="women">{filterCopy[language].women}</option><option value="men">{filterCopy[language].men}</option></select><small className="filter-privacy">{filterCopy[language].genderNote}</small></label><div className="form-row"><label>{filterCopy[language].type}<select name="opportunityType" defaultValue="job"><option value="job">{filterCopy[language].job}</option><option value="internship">{filterCopy[language].internship}</option><option value="other">{filterCopy[language].other}</option></select></label><label>{filterCopy[language].mode}<select name="workMode" defaultValue="in-person"><option value="in-person">{filterCopy[language].inPerson}</option><option value="online">{filterCopy[language].online}</option><option value="hybrid">{filterCopy[language].hybrid}</option></select></label></div><div className="form-row"><label>{t.modal.title}<input name="title" required maxLength={80} placeholder={t.modal.titlePlaceholder} /></label><label>{t.modal.where}<input name="location" required placeholder={t.modal.locationPlaceholder} /></label></div><div className="form-row"><label>{t.modal.time}<input name="availability" required placeholder={t.modal.timePlaceholder} /></label><label>{t.modal.pay} <small>{t.modal.optional}</small><input name="detail" placeholder={t.modal.payPlaceholder} /></label></div><label>{t.modal.description}<textarea name="description" required maxLength={220} placeholder={t.modal.descriptionPlaceholder} rows={3} /></label><div className="form-row"><label>{t.modal.requirements} <small>{t.modal.optional}</small><input name="requirements" placeholder={t.modal.requirementPlaceholder} /></label><label>{language === 'en' ? 'Accessibility information' : 'Informazioni sull’accessibilità'}<select name="accessStatus" defaultValue="unspecified"><option value="unspecified">{filterCopy[language].accessUnspecified}</option><option value="welcoming">{filterCopy[language].accessWelcoming}</option><option value="not-welcoming">{filterCopy[language].accessNo}</option></select></label></div><fieldset className="filter-options post-access-options"><legend>{filterCopy[language].accessIntro}</legend>{accessCategoryValues.map((category, index) => <label key={category} className="filter-check"><input type="checkbox" name="accessCategories" value={category} /><span>{filterCopy[language].categories[index]}</span></label>)}</fieldset><fieldset className="filter-options post-access-options"><legend>{filterCopy[language].minorityInclusion}</legend>{(['international', 'lgbtq', 'underrepresented', 'all-backgrounds'] as InclusiveGroup[]).map((group, index) => <label key={group} className="filter-check"><input type="checkbox" name="inclusiveFor" value={group} /><span>{filterCopy[language].minorityGroups[index]}</span></label>)}<small className="filter-privacy post-inclusion-note">{filterCopy[language].minorityNote}</small></fieldset><label>{filterCopy[language].accessLevel}<select name="accessSupportLevel" defaultValue=""><option value="">{filterCopy[language].anyLevel}</option><option value="light">{filterCopy[language].light}</option><option value="moderate">{filterCopy[language].moderate}</option><option value="significant">{filterCopy[language].significant}</option></select></label><button className="button button-dark modal-action" type="submit">{t.modal.publish} <span>↗</span></button></form></>}
      {modal === 'profile' && <><div className="section-kicker">{t.modal.profileKicker}</div><h2 className="modal-title">{profileFormCopy[language].title}</h2><p className="modal-desc">{profileFormCopy[language].subtitle}</p><form className="post-form profile-form" onSubmit={saveProfile}>
        <div className="profile-photo-row"><Avatar initials={profileInitials(profile.name)} color="lilac" src={profileAvatarDraft || profile.avatar} /><label className="photo-picker">{profileFormCopy[language].photo}<small>{profileFormCopy[language].photoHint}</small><input type="file" accept="image/*" onChange={event => { const file = event.currentTarget.files?.[0]; if (file) void compressAvatar(file).then(setProfileAvatarDraft).catch(() => setProfileAvatarDraft(profile.avatar)) }} /></label></div>
        <div className="form-row"><label>{profileFormCopy[language].name}<input name="name" required maxLength={70} defaultValue={visibleProfile.name} /></label><label>{profileFormCopy[language].age}<input name="age" type="number" required min="16" max="100" placeholder={profileFormCopy[language].ageHint} defaultValue={visibleProfile.age} /></label></div>
        <div className="form-row"><label>{profileFormCopy[language].university}<input name="university" required maxLength={100} defaultValue={visibleProfile.university} /></label><label>{profileFormCopy[language].location}<input name="location" required maxLength={80} defaultValue={visibleProfile.location} /></label></div>
        <div className="form-row"><label>{profileFormCopy[language].education}<input name="degree" required maxLength={80} placeholder={profileFormCopy[language].degree} defaultValue={visibleProfile.degree} /></label><label>{profileFormCopy[language].field}<input name="field" required maxLength={80} placeholder={profileFormCopy[language].fieldHint} defaultValue={visibleProfile.field} /></label></div>
        <label>{profileFormCopy[language].languages}<small>{profileFormCopy[language].listHint}</small><input name="languages" required maxLength={150} defaultValue={visibleProfile.languages} /></label>
        <label>{profileFormCopy[language].skills}<small>{profileFormCopy[language].listHint}</small><input name="skills" required maxLength={180} defaultValue={visibleProfile.skills} /></label>
        <label>{profileFormCopy[language].experience}<input name="experience" maxLength={160} placeholder={profileFormCopy[language].experienceHint} defaultValue={visibleProfile.experience} /></label>
        <label>{profileFormCopy[language].availability}<small>{profileFormCopy[language].listHint}</small><input name="availability" required maxLength={150} defaultValue={visibleProfile.availability} /></label>
        <label>{profileFormCopy[language].interests}<small>{profileFormCopy[language].listHint}</small><input name="interests" maxLength={150} defaultValue={visibleProfile.interests} /></label>
        <label>{profileFormCopy[language].preference}<input name="preference" maxLength={160} placeholder={profileFormCopy[language].preferenceHint} defaultValue={visibleProfile.preference} /></label>
        <button className="button button-dark modal-action" type="submit">{profileFormCopy[language].save} <span>↗</span></button><small className="modal-foot">{t.modal.privacy}</small>
      </form></>}
    </section></div>}
    {filtersOpen && <FilterDialog language={language} filters={filters} onClose={() => setFiltersOpen(false)} onApply={updateFilters} />}
  </div>
}

export default App
