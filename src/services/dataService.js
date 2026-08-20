import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore'
import { db } from './firebase'

const toMillis = (value) => {
  if (!value) return 0
  if (typeof value === 'number') return value
  if (typeof value.toMillis === 'function') return value.toMillis()
  return 0
}

const mapSnapshot = (snapshot) =>
  snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data()
  }))

export const createMoodLog = async ({ user, mood, text }) => {
  const createdAtMillis = Date.now()
  const payload = {
    userId: user.uid,
    username: user.username,
    mood,
    text,
    date: new Date(createdAtMillis).toLocaleString(),
    createdAtMillis,
    createdAt: serverTimestamp()
  }

  const reference = await addDoc(collection(db, 'moodLogs'), payload)
  return { id: reference.id, ...payload }
}

export const fetchMoodLogs = async (uid) => {
  const snapshot = await getDocs(query(collection(db, 'moodLogs'), where('userId', '==', uid)))
  return mapSnapshot(snapshot).sort((a, b) => toMillis(b.createdAtMillis) - toMillis(a.createdAtMillis))
}

export const createCommunityPost = async ({ user, text }) => {
  const createdAtMillis = Date.now()
  const payload = {
    userId: user.uid,
    author: user.username,
    role: user.role,
    text,
    date: new Date(createdAtMillis).toLocaleString(),
    createdAtMillis,
    createdAt: serverTimestamp(),
    likes: [],
    replies: []
  }

  const reference = await addDoc(collection(db, 'communityPosts'), payload)
  return { id: reference.id, ...payload }
}

export const fetchCommunityPosts = async () => {
  const snapshot = await getDocs(collection(db, 'communityPosts'))
  return mapSnapshot(snapshot)
    .sort((a, b) => toMillis(b.createdAtMillis) - toMillis(a.createdAtMillis))
    .map((post) => ({
      ...post,
      likes: post.likes || [],
      replies: post.replies || []
    }))
}

export const updateCommunityPost = (postId, updates) =>
  updateDoc(doc(db, 'communityPosts', postId), {
    ...updates,
    updatedAt: serverTimestamp()
  })

export const deleteCommunityPost = (postId) => deleteDoc(doc(db, 'communityPosts', postId))

export const fetchClinics = async () => {
  const snapshot = await getDocs(collection(db, 'clinics'))
  return mapSnapshot(snapshot).sort((a, b) => (a.name || '').localeCompare(b.name || ''))
}

export const fetchResources = async () => {
  const snapshot = await getDocs(collection(db, 'resources'))
  return mapSnapshot(snapshot).sort((a, b) => (a.title || '').localeCompare(b.title || ''))
}

export const fetchRatings = async (clinicId) => {
  const snapshot = await getDocs(query(collection(db, 'ratings'), where('clinicId', '==', clinicId)))
  return mapSnapshot(snapshot)
}

export const fetchUserRating = async ({ clinicId, uid }) => {
  const snapshot = await getDoc(doc(db, 'ratings', `${clinicId}_${uid}`))
  return snapshot.exists() ? snapshot.data() : null
}

export const saveClinicRating = async ({ clinicId, user, score }) => {
  const payload = {
    clinicId,
    userId: user.uid,
    username: user.username,
    score,
    updatedAt: serverTimestamp()
  }

  await setDoc(doc(db, 'ratings', `${clinicId}_${user.uid}`), payload, { merge: true })
  return payload
}

export const fetchUsers = async () => {
  const snapshot = await getDocs(collection(db, 'users'))
  return mapSnapshot(snapshot).sort((a, b) => (a.username || '').localeCompare(b.username || ''))
}

export const fetchAdminDashboardStats = async () => {
  const [users, posts, moodLogs, clinics, resources, ratings, emailRequests] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'communityPosts')),
    getDocs(collection(db, 'moodLogs')),
    getDocs(collection(db, 'clinics')),
    getDocs(collection(db, 'resources')),
    getDocs(collection(db, 'ratings')),
    getDocs(collection(db, 'emailRequests'))
  ])

  const userRows = mapSnapshot(users)
  const roleCounts = userRows.reduce((summary, user) => {
    const role = user.role || 'unknown'
    summary[role] = (summary[role] || 0) + 1
    return summary
  }, {})

  return {
    users: users.size,
    communityPosts: posts.size,
    moodLogs: moodLogs.size,
    clinics: clinics.size,
    resources: resources.size,
    ratings: ratings.size,
    emailRequests: emailRequests.size,
    roleCounts
  }
}

const daysAgo = (days, hour = 9) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 30, 0, 0)
  return date
}

const formatDemoDate = (date) => date.toLocaleString()

export const seedDemoData = async (currentUser) => {
  const batch = writeBatch(db)

  const currentUserProfile = {
    username: currentUser.username,
    email: currentUser.email || 'admin.demo@safespace.test',
    role: currentUser.role || 'admin',
    status: 'active',
    alias: 'SafeSpace Admin',
    age: 22,
    school: 'Monash / Suzhou exchange program',
    city: 'Melbourne',
    country: 'Australia',
    supportNeeds: ['moderation demo', 'evidence collection', 'Firebase presentation'],
    preferredLanguage: 'English / Mandarin',
    timeZone: 'AEST / CST',
    wellbeingGoal: 'Demonstrate privacy, moderation, dashboard, and support-sharing workflows clearly.',
    trustedSupport: 'SafeSpace admin dashboard and assignment evidence checklist',
    bio: 'Demo administrator profile used to present moderation, dashboards, community safety, and support workflows.',
    lastActive: formatDemoDate(daysAgo(0, 14))
  }

  const demoProfiles = [
    {
      id: 'demo_user_maya',
      username: 'MayaCare',
      email: 'maya.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Maya',
      age: 19,
      school: 'Monash University',
      city: 'Melbourne',
      country: 'Australia',
      supportNeeds: ['exam anxiety', 'sleep routine'],
      preferredLanguage: 'English',
      timeZone: 'AEST',
      wellbeingGoal: 'Keep revision sustainable without losing sleep.',
      trustedSupport: 'University counselling and peer study group',
      bio: 'Trying to build steadier study routines and support others during exam periods.',
      lastActive: formatDemoDate(daysAgo(0, 11))
    },
    {
      id: 'demo_user_liwei',
      username: 'LiWei_Study',
      email: 'liwei.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Li Wei',
      age: 21,
      school: 'Suzhou / Melbourne exchange',
      city: 'Suzhou',
      country: 'China',
      supportNeeds: ['homesickness', 'bilingual counselling'],
      preferredLanguage: 'Mandarin / English',
      timeZone: 'CST / AEST',
      wellbeingGoal: 'Balance exchange study, family contact, and bilingual help-seeking.',
      trustedSupport: 'Bilingual counsellor and international student advisor',
      bio: 'International student interested in bilingual wellbeing resources.',
      lastActive: formatDemoDate(daysAgo(1, 20))
    },
    {
      id: 'demo_user_sam',
      username: 'SamPeer',
      email: 'sam.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Sam',
      age: 20,
      school: 'Clayton campus',
      city: 'Melbourne',
      country: 'Australia',
      supportNeeds: ['peer support', 'study planning'],
      preferredLanguage: 'English',
      timeZone: 'AEST',
      wellbeingGoal: 'Support peers without taking on more than one student can carry.',
      trustedSupport: 'Peer support lead and campus wellbeing mentor',
      bio: 'Peer supporter who likes practical, low-pressure study habits.',
      lastActive: formatDemoDate(daysAgo(0, 9))
    },
    {
      id: 'demo_user_amina',
      username: 'AminaGlobal',
      email: 'amina.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Amina',
      age: 22,
      school: 'International exchange program',
      city: 'Singapore',
      country: 'Singapore',
      supportNeeds: ['culture shock', 'social connection'],
      preferredLanguage: 'English',
      timeZone: 'SGT',
      wellbeingGoal: 'Build routines that work across campus and home time zones.',
      trustedSupport: 'International student network and online support chat',
      bio: 'Looking for international student support resources across time zones.',
      lastActive: formatDemoDate(daysAgo(2, 16))
    },
    {
      id: 'demo_user_noah',
      username: 'NoahNotes',
      email: 'noah.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Noah',
      age: 18,
      school: 'London study abroad',
      city: 'London',
      country: 'United Kingdom',
      supportNeeds: ['low mood', 'routine building'],
      preferredLanguage: 'English',
      timeZone: 'GMT',
      wellbeingGoal: 'Use mood records to prepare honestly for counselling appointments.',
      trustedSupport: 'Student Minds drop-in and trusted flatmate',
      bio: 'Uses journaling and short walks to notice mood changes.',
      lastActive: formatDemoDate(daysAgo(3, 15))
    },
    {
      id: 'demo_user_yuki',
      username: 'YukiCalm',
      email: 'yuki.demo@safespace.test',
      role: 'student',
      status: 'active',
      alias: 'Yuki',
      age: 23,
      school: 'Tokyo student support network',
      city: 'Tokyo',
      country: 'Japan',
      supportNeeds: ['panic symptoms', 'multilingual support'],
      preferredLanguage: 'Japanese / English',
      timeZone: 'JST',
      wellbeingGoal: 'Practise grounding skills before crowded public transport.',
      trustedSupport: 'Multilingual student care clinic',
      bio: 'Practises grounding strategies before crowded commutes.',
      lastActive: formatDemoDate(daysAgo(1, 8))
    },
    {
      id: 'demo_user_mentor',
      username: 'WellbeingMentor',
      email: 'mentor.demo@safespace.test',
      role: 'admin',
      status: 'active',
      alias: 'Mentor',
      age: 28,
      school: 'SafeSpace support team',
      city: 'Melbourne',
      country: 'Australia',
      supportNeeds: ['moderation', 'resource review'],
      preferredLanguage: 'English',
      timeZone: 'AEST',
      wellbeingGoal: 'Keep community support safe, respectful, and evidence-ready for demo review.',
      trustedSupport: 'SafeSpace admin dashboard and moderation logs',
      bio: 'Admin demo profile for resource announcements and moderation examples.',
      lastActive: formatDemoDate(daysAgo(0, 13))
    }
  ]

  demoProfiles.forEach((profile) => {
    batch.set(doc(db, 'users', profile.id), {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true })
  })

  if (currentUser?.uid) {
    batch.set(doc(db, 'users', currentUser.uid), {
      ...currentUserProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true })
  }

  const clinics = [
    {
      id: 'clinic_monash_wellness',
      name: 'University Wellness Center',
      type: 'Counselling',
      suburb: 'Clayton, Australia',
      address: '21 Campus Walk, Clayton VIC',
      lat: -37.9105,
      lng: 145.1362,
      isFree: true,
      confidential: true
    },
    {
      id: 'clinic_suzhou_student_support',
      name: 'Suzhou Student Wellbeing Clinic',
      type: 'Youth Mental Health',
      suburb: 'Suzhou, China',
      address: '88 Renai Road, Suzhou Industrial Park',
      lat: 31.2756,
      lng: 120.7382,
      isFree: false,
      confidential: true
    },
    {
      id: 'clinic_suzhou_university_counselling',
      name: 'Soochow University Counselling Room',
      type: 'University Counselling',
      suburb: 'Suzhou, China',
      address: '1 Shizi Street, Gusu District, Suzhou',
      lat: 31.3092,
      lng: 120.6205,
      isFree: true,
      confidential: true
    },
    {
      id: 'clinic_singapore_youthline',
      name: 'Singapore Youthline Support Hub',
      type: 'Youth Helpline',
      suburb: 'Singapore',
      address: 'Somerset Road, Singapore',
      lat: 1.3006,
      lng: 103.8391,
      isFree: true,
      confidential: true
    },
    {
      id: 'clinic_london_student_minds',
      name: 'London Student Minds Drop-in',
      type: 'Peer Support',
      suburb: 'London, UK',
      address: 'Bloomsbury, London',
      lat: 51.5237,
      lng: -0.1291,
      isFree: true,
      confidential: true
    },
    {
      id: 'clinic_nyc_campus_care',
      name: 'NYC Campus Care Center',
      type: 'Crisis Counselling',
      suburb: 'New York, USA',
      address: 'Washington Square, New York',
      lat: 40.7308,
      lng: -73.9973,
      isFree: false,
      confidential: true
    },
    {
      id: 'clinic_tokyo_student_care',
      name: 'Tokyo Student Care Clinic',
      type: 'Multilingual Counselling',
      suburb: 'Tokyo, Japan',
      address: 'Shibuya, Tokyo',
      lat: 35.6595,
      lng: 139.7005,
      isFree: false,
      confidential: true
    }
  ]

  clinics.forEach((clinic) => {
    batch.set(doc(db, 'clinics', clinic.id), {
      ...clinic,
      updatedAt: serverTimestamp()
    }, { merge: true })
  })

  const resources = [
    {
      id: 'resource_headspace_exam_anxiety',
      title: 'Managing Exam Anxiety',
      category: 'Anxiety',
      audience: 'Students',
      summary: 'Short grounding strategies for stressful study periods.',
      url: 'https://headspace.org.au/',
      isEmergency: false
    },
    {
      id: 'resource_suzhou_bilingual_support',
      title: 'Suzhou Bilingual Counselling Guide',
      category: 'Local Support',
      audience: 'International students in Suzhou',
      summary: 'A practical checklist for finding Mandarin or English-speaking support near campus.',
      url: 'https://www.suda.edu.cn/',
      isEmergency: false
    },
    {
      id: 'resource_lifeline_au',
      title: 'Lifeline Australia',
      category: 'Crisis',
      audience: 'Australia',
      summary: '24/7 crisis support and suicide prevention service.',
      url: 'https://www.lifeline.org.au/',
      isEmergency: true
    },
    {
      id: 'resource_samaritans_uk',
      title: 'Samaritans UK',
      category: 'Crisis',
      audience: 'United Kingdom',
      summary: 'Confidential emotional support for anyone in distress.',
      url: 'https://www.samaritans.org/',
      isEmergency: true
    },
    {
      id: 'resource_988_us',
      title: '988 Lifeline',
      category: 'Crisis',
      audience: 'United States',
      summary: 'Free crisis support by call, text, or chat in the United States.',
      url: 'https://988lifeline.org/',
      isEmergency: true
    },
    {
      id: 'resource_who_self_care',
      title: 'WHO Self-care Tips',
      category: 'Wellbeing',
      audience: 'Global',
      summary: 'Simple daily self-care ideas from a global health perspective.',
      url: 'https://www.who.int/',
      isEmergency: false
    },
    {
      id: 'resource_singapore_sos',
      title: 'SOS Singapore',
      category: 'Crisis',
      audience: 'Singapore',
      summary: 'Suicide prevention and crisis support in Singapore.',
      url: 'https://www.sos.org.sg/',
      isEmergency: true
    }
  ]

  resources.forEach((resource) => {
    batch.set(doc(db, 'resources', resource.id), {
      ...resource,
      updatedAt: serverTimestamp()
    }, { merge: true })
  })

  const posts = [
    {
      id: 'demo_post_exam_week',
      userId: 'demo_user_maya',
      author: 'MayaCare',
      role: 'student',
      text: 'Exam week has been intense, but breaking revision into 25-minute blocks helped me feel less stuck.',
      replies: [
        { id: 'reply_exam_sam_focus', userId: 'demo_user_sam', author: 'SamPeer', text: 'Same here. I also leave my phone in another room for one block at a time.', date: Date.now() - 86000000 },
        { id: 'reply_exam_mentor_rest', userId: 'demo_user_mentor', author: 'WellbeingMentor', text: 'Great strategy. Remember that rest is part of learning, not a reward after everything is done.', date: Date.now() - 82000000 },
        { id: 'reply_exam_yuki_grounding', userId: 'demo_user_yuki', author: 'YukiCalm', text: 'I use a 5-4-3-2-1 grounding note before starting revision. It makes the first step less scary.', date: Date.now() - 79000000 }
      ],
      likes: ['demo_user_liwei', 'demo_user_sam', currentUser.uid],
      createdAtMillis: daysAgo(1, 14).getTime()
    },
    {
      id: 'demo_post_homesick_suzhou',
      userId: 'demo_user_liwei',
      author: 'LiWei_Study',
      role: 'student',
      text: 'I moved between Suzhou and Melbourne this year and felt homesick in both places. Walking near campus after dinner helped me reset.',
      replies: [
        { id: 'reply_suzhou_maya_routine', userId: 'demo_user_maya', author: 'MayaCare', text: 'That sounds familiar. Having one small routine in each city makes a big difference.', date: Date.now() - 172000000 },
        { id: 'reply_suzhou_amina_timezone', userId: 'demo_user_amina', author: 'AminaGlobal', text: 'I saved two support links for different time zones so I do not feel stuck when one campus is closed.', date: Date.now() - 169000000 }
      ],
      likes: ['demo_user_maya', 'demo_user_amina', 'demo_user_mentor'],
      createdAtMillis: daysAgo(2, 18).getTime()
    },
    {
      id: 'demo_post_admin_resources',
      userId: 'demo_user_mentor',
      author: 'WellbeingMentor',
      role: 'admin',
      text: 'New clinic and resource records have been added for local and international students. Use the Help page filters to compare confidential and free options.',
      replies: [
        { id: 'reply_resources_liwei_bilingual', userId: 'demo_user_liwei', author: 'LiWei_Study', text: 'The bilingual counselling filter is helpful for explaining options to my family too.', date: Date.now() - 258000000 },
        { id: 'reply_resources_noah_crisis', userId: 'demo_user_noah', author: 'NoahNotes', text: 'It is useful that emergency resources are marked clearly. I can screenshot that section for my report.', date: Date.now() - 252000000 }
      ],
      likes: ['demo_user_maya', 'demo_user_liwei', 'demo_user_sam'],
      createdAtMillis: daysAgo(3, 10).getTime()
    },
    {
      id: 'demo_post_amina_timezones',
      userId: 'demo_user_amina',
      author: 'AminaGlobal',
      role: 'student',
      text: 'Does anyone else study across time zones? I am trying to plan support contacts before late-night assignment deadlines.',
      replies: [
        { id: 'reply_amina_liwei_wechat', userId: 'demo_user_liwei', author: 'LiWei_Study', text: 'Yes. I keep one local campus contact and one online resource saved. It helps when Suzhou and Melbourne hours do not match.', date: Date.now() - 341000000 },
        { id: 'reply_amina_mentor_plan', userId: 'demo_user_mentor', author: 'WellbeingMentor', text: 'Good idea. A simple plan can include preferred contact, backup hotline, and one trusted peer.', date: Date.now() - 338000000 }
      ],
      likes: ['demo_user_liwei', 'demo_user_noah', 'demo_user_mentor'],
      createdAtMillis: daysAgo(4, 21).getTime()
    },
    {
      id: 'demo_post_noah_low_mood',
      userId: 'demo_user_noah',
      author: 'NoahNotes',
      role: 'student',
      text: 'Low mood days are easier to explain when I can show a mood curve instead of trying to remember everything in one counselling session.',
      replies: [
        { id: 'reply_noah_maya_chart', userId: 'demo_user_maya', author: 'MayaCare', text: 'The chart helped me notice that poor sleep was connected with anxious days.', date: Date.now() - 431000000 },
        { id: 'reply_noah_sam_export', userId: 'demo_user_sam', author: 'SamPeer', text: 'Exporting the CSV is a good way to prepare without sharing every detail in the app screen.', date: Date.now() - 428000000 }
      ],
      likes: ['demo_user_maya', 'demo_user_sam', currentUser.uid],
      createdAtMillis: daysAgo(5, 17).getTime()
    },
    {
      id: 'demo_post_yuki_commute',
      userId: 'demo_user_yuki',
      author: 'YukiCalm',
      role: 'student',
      text: 'Crowded commutes can trigger panic for me. Today I tried counting blue signs and it kept me anchored until I reached campus.',
      replies: [
        { id: 'reply_yuki_amina_senses', userId: 'demo_user_amina', author: 'AminaGlobal', text: 'That sensory trick works for me too. I use sounds instead of colours when the train is packed.', date: Date.now() - 515000000 },
        { id: 'reply_yuki_mentor_resource', userId: 'demo_user_mentor', author: 'WellbeingMentor', text: 'This is a strong example of grounding. I added a global self-care resource that matches this strategy.', date: Date.now() - 511000000 }
      ],
      likes: ['demo_user_amina', 'demo_user_mentor', 'demo_user_liwei'],
      createdAtMillis: daysAgo(6, 8).getTime()
    },
    {
      id: 'demo_post_sam_boundary',
      userId: 'demo_user_sam',
      author: 'SamPeer',
      role: 'student',
      text: 'I like helping friends, but today I realised I need boundaries too. I suggested a counsellor appointment instead of trying to solve everything myself.',
      replies: [
        { id: 'reply_boundary_mentor', userId: 'demo_user_mentor', author: 'WellbeingMentor', text: 'That is a healthy peer-support boundary. Helping someone connect with professional support is still support.', date: Date.now() - 598000000 },
        { id: 'reply_boundary_maya', userId: 'demo_user_maya', author: 'MayaCare', text: 'I needed this reminder. Sometimes I feel guilty for not replying instantly.', date: Date.now() - 592000000 },
        { id: 'reply_boundary_noah', userId: 'demo_user_noah', author: 'NoahNotes', text: 'A delayed thoughtful reply is often better than an exhausted immediate one.', date: Date.now() - 588000000 }
      ],
      likes: ['demo_user_maya', 'demo_user_noah', 'demo_user_mentor', currentUser.uid],
      createdAtMillis: daysAgo(7, 19).getTime()
    },
    {
      id: 'demo_post_maya_sleep',
      userId: 'demo_user_maya',
      author: 'MayaCare',
      role: 'student',
      text: 'My mood chart showed that two short nights in a row made anxiety spike. I am going to screenshot the curve for my support plan.',
      replies: [
        { id: 'reply_sleep_liwei', userId: 'demo_user_liwei', author: 'LiWei_Study', text: 'The curve makes patterns easier to explain than a long paragraph.', date: Date.now() - 681000000 },
        { id: 'reply_sleep_yuki', userId: 'demo_user_yuki', author: 'YukiCalm', text: 'I also noticed sleep affects panic symptoms the next morning.', date: Date.now() - 676000000 }
      ],
      likes: ['demo_user_liwei', 'demo_user_yuki', 'demo_user_sam'],
      createdAtMillis: daysAgo(8, 22).getTime()
    },
    {
      id: 'demo_post_liwei_family',
      userId: 'demo_user_liwei',
      author: 'LiWei_Study',
      role: 'student',
      text: 'I found it easier to talk with family after translating “confidential counselling” into simpler words. Language really changes whether support feels safe.',
      replies: [
        { id: 'reply_family_amina', userId: 'demo_user_amina', author: 'AminaGlobal', text: 'Yes, explaining confidentiality in plain language helps parents understand why the service matters.', date: Date.now() - 769000000 },
        { id: 'reply_family_mentor', userId: 'demo_user_mentor', author: 'WellbeingMentor', text: 'This is exactly why bilingual resource notes are useful in the Help section.', date: Date.now() - 764000000 }
      ],
      likes: ['demo_user_amina', 'demo_user_mentor', 'demo_user_yuki'],
      createdAtMillis: daysAgo(9, 12).getTime()
    },
    {
      id: 'demo_post_mentor_moderation',
      userId: 'demo_user_mentor',
      author: 'WellbeingMentor',
      role: 'admin',
      text: 'Moderator note: replies can now be removed individually when a comment becomes unsafe, while the original supportive post remains visible.',
      replies: [
        { id: 'reply_moderation_sam', userId: 'demo_user_sam', author: 'SamPeer', text: 'That makes the community feel safer without deleting helpful context.', date: Date.now() - 852000000 },
        { id: 'reply_moderation_noah', userId: 'demo_user_noah', author: 'NoahNotes', text: 'This is a good admin demo step for the presentation.', date: Date.now() - 846000000 }
      ],
      likes: ['demo_user_sam', 'demo_user_noah', 'demo_user_maya', currentUser.uid],
      createdAtMillis: daysAgo(10, 10).getTime()
    }
  ]

  posts.forEach((post) => {
    const createdAtDate = new Date(post.createdAtMillis)
    batch.set(doc(db, 'communityPosts', post.id), {
      ...post,
      date: formatDemoDate(createdAtDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true })
  })

  const currentUserMoodSequence = [
    ['Happy', 'Finished a study sprint and felt proud of the progress.'],
    ['Anxious', 'Worried about a deadline, used breathing exercise before sleeping.'],
    ['Low', 'Energy dipped after class, messaged a friend instead of isolating.'],
    ['Anxious', 'Presentation preparation felt heavy, made a smaller checklist.'],
    ['Happy', 'Clinic resource search made support feel more reachable.'],
    ['Happy', 'Had a calm morning routine and a clear plan.'],
    ['Low', 'Missed home today, wrote a short journal note and went for a walk.'],
    ['Happy', 'Shared something in the community and received kind replies.']
  ]

  currentUserMoodSequence.forEach(([mood, text], index) => {
    const createdAtDate = daysAgo(currentUserMoodSequence.length - index, 20)
    batch.set(doc(db, 'moodLogs', `demo_mood_${currentUser.uid}_${index}`), {
      userId: currentUser.uid,
      username: currentUser.username,
      mood,
      text,
      date: formatDemoDate(createdAtDate),
      createdAtMillis: createdAtDate.getTime(),
      createdAt: serverTimestamp()
    }, { merge: true })
  })

  const demoUserMoodPlans = {
    demo_user_maya: [
      ['Anxious', 'Felt pressure before a quiz and used a breathing timer.'],
      ['Happy', 'Completed revision early and cooked dinner with a friend.'],
      ['Low', 'Slept badly after scrolling too late.']
    ],
    demo_user_liwei: [
      ['Low', 'Missed family in Suzhou after a long lab session.'],
      ['Happy', 'Found a bilingual support resource and saved it.'],
      ['Anxious', 'Worried about switching between time zones for group work.']
    ],
    demo_user_sam: [
      ['Happy', 'Peer study group went smoothly today.'],
      ['Anxious', 'A friend shared something heavy and I needed a quiet reset.'],
      ['Happy', 'Posted a supportive reply in the community.']
    ],
    demo_user_amina: [
      ['Anxious', 'First week in a new city felt overwhelming.'],
      ['Happy', 'Joined an international student chat and felt less alone.']
    ],
    demo_user_noah: [
      ['Low', 'Had a quiet day and did not want to attend class.'],
      ['Happy', 'Took a short walk and wrote down three achievable tasks.']
    ],
    demo_user_yuki: [
      ['Anxious', 'Crowded train made breathing feel tight.'],
      ['Happy', 'Grounding technique helped before the commute home.']
    ]
  }

  let demoMoodLogCount = currentUserMoodSequence.length
  Object.entries(demoUserMoodPlans).forEach(([userId, moods], userIndex) => {
    const profile = demoProfiles.find((user) => user.id === userId)
    moods.forEach(([mood, text], moodIndex) => {
      const createdAtDate = daysAgo(userIndex + moodIndex + 1, 12 + moodIndex)
      demoMoodLogCount += 1
      batch.set(doc(db, 'moodLogs', `demo_mood_${userId}_${moodIndex}`), {
        userId,
        username: profile.username,
        mood,
        text,
        date: formatDemoDate(createdAtDate),
        createdAtMillis: createdAtDate.getTime(),
        createdAt: serverTimestamp()
      }, { merge: true })
    })
  })

  const demoRatings = [
    ['clinic_monash_wellness', 'demo_user_maya', 'MayaCare', 5],
    ['clinic_monash_wellness', 'demo_user_sam', 'SamPeer', 4],
    ['clinic_suzhou_student_support', 'demo_user_liwei', 'LiWei_Study', 5],
    ['clinic_suzhou_university_counselling', 'demo_user_liwei', 'LiWei_Study', 4],
    ['clinic_singapore_youthline', 'demo_user_amina', 'AminaGlobal', 5],
    ['clinic_london_student_minds', 'demo_user_noah', 'NoahNotes', 4],
    ['clinic_tokyo_student_care', 'demo_user_yuki', 'YukiCalm', 4],
    ['clinic_nyc_campus_care', 'demo_user_mentor', 'WellbeingMentor', 3]
  ]

  demoRatings.forEach(([clinicId, userId, username, score]) => {
    batch.set(doc(db, 'ratings', `${clinicId}_${userId}`), {
      clinicId,
      userId,
      username,
      score,
      updatedAt: serverTimestamp()
    }, { merge: true })
  })

  const demoEmailRequests = [
    {
      id: `demo_email_${currentUser.uid}_counsellor`,
      to: 'counsellor.demo@safespace.test',
      subject: `SafeSpace mood summary for ${currentUser.username}`,
      attachmentName: `safespace-mood-logs-${currentUser.username}.csv`,
      status: 'sent',
      createdAt: serverTimestamp()
    },
    {
      id: 'demo_email_maya_support',
      to: 'wellbeing.demo@safespace.test',
      subject: 'SafeSpace mood summary for MayaCare',
      attachmentName: 'safespace-mood-logs-MayaCare.csv',
      status: 'sent',
      createdAt: serverTimestamp()
    }
  ]

  demoEmailRequests.forEach(({ id, ...request }) => {
    batch.set(doc(db, 'emailRequests', id), request, { merge: true })
  })

  await batch.commit()

  return {
    users: demoProfiles.length + (currentUser?.uid ? 1 : 0),
    clinics: clinics.length,
    resources: resources.length,
    communityPosts: posts.length,
    moodLogs: demoMoodLogCount,
    ratings: demoRatings.length,
    emailRequests: demoEmailRequests.length
  }
}
