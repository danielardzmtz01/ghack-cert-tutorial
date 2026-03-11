import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  BookOpen, 
  GraduationCap, 
  MessageSquare, 
  CheckCircle2, 
  Check,
  ChevronRight, 
  BrainCircuit,
  LayoutDashboard,
  Menu,
  X,
  ArrowLeft,
  RefreshCw,
  Send,
  User,
  Target,
  Clock,
  Zap,
  ChevronLeft,
  Lightbulb,
  Moon,
  Sun,
  PlayCircle,
  Image as ImageIcon,
  Headphones,
  Code,
  PlusCircle,
  ExternalLink,
  ShoppingBag,
  Award,
  Palette,
  Coins,
  Trophy
} from 'lucide-react';
import { certifications, Chapter } from './data/studyGuide';
import { generateQuizQuestions, QuizQuestion, askTutor, generateStudyContent, generateAudio, startVideoGeneration, pollVideoOperation, generateAudioScript, generateRemediation, Remediation, investigateTopic } from './services/gemini';
import Mermaid from './components/Mermaid';

type View = 'onboarding' | 'dashboard' | 'chapter' | 'quiz' | 'tutor' | 'plan' | 'profile' | 'shop';

interface UserProfile {
  name: string;
  certification_id: string;
  experience_level: string;
  learning_style: string;
  exam_timeline: string;
  weekly_hours: number;
  onboarded: boolean;
  points: number;
  total_study_time: number;
  avatar_url?: string;
  theme_id: string;
  purchased_items: string[];
  badges: string[];
  awarded_ids: string[];
}

const DEFAULT_AVATARS = [
  { id: 'def_1', name: 'Alpha', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alpha' },
  { id: 'def_2', name: 'Beta', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Beta' },
  { id: 'def_3', name: 'Gamma', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Gamma' },
  { id: 'def_4', name: 'Delta', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Delta' },
  { id: 'def_5', name: 'Epsilon', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Epsilon' },
];

const SHOP_ITEMS = {
  avatars: [
    { id: 'avatar_1', name: 'Cloud Explorer', cost: 100, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=explorer' },
    { id: 'avatar_2', name: 'Data Wizard', cost: 250, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=wizard' },
    { id: 'avatar_3', name: 'Security Ninja', cost: 500, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=ninja' },
    { id: 'avatar_dino', name: 'Chrome Dino', cost: 300, image: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=dino' },
    { id: 'avatar_android', name: 'Android Bot', cost: 300, image: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=android' },
    { id: 'avatar_astronaut', name: 'Space Voyager', cost: 400, image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=astronaut' },
    { id: 'avatar_cyber', name: 'Cyber Hero', cost: 600, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=cyber' },
    { id: 'avatar_samurai', name: 'Neon Samurai', cost: 800, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=samurai' },
    { id: 'avatar_dragon', name: 'Cloud Dragon', cost: 1000, image: 'https://api.dicebear.com/7.x/shapes/svg?seed=dragon' },
    { id: 'avatar_robot', name: 'AI Core', cost: 500, image: 'https://api.dicebear.com/7.x/bottts/svg?seed=aicore' },
    { id: 'avatar_nature', name: 'Eco Spirit', cost: 350, image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nature' },
    { id: 'avatar_pixel', name: 'Pixel Knight', cost: 450, image: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=knight' },
    { id: 'avatar_zen', name: 'Zen Master', cost: 700, image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zen' },
  ],
  themes: [
    { id: 'theme_emerald', name: 'Emerald Forest', cost: 500, class: 'theme-emerald', color: 'bg-emerald-500' },
    { id: 'theme_sunset', name: 'Sunset Glow', cost: 750, class: 'theme-sunset', color: 'bg-orange-500' },
    { id: 'theme_midnight', name: 'Midnight Blue', cost: 1000, class: 'theme-midnight', color: 'bg-blue-600' },
    { id: 'theme_tropical', name: 'Tropical Paradise', cost: 600, class: 'theme-tropical', color: 'bg-cyan-500' },
    { id: 'theme_dino', name: 'Dino Desert', cost: 800, class: 'theme-dino', color: 'bg-zinc-400' },
    { id: 'theme_gcloud', name: 'Google Cloud', cost: 900, class: 'theme-gcloud', color: 'bg-blue-500' },
    { id: 'theme_cyberpunk', name: 'Cyberpunk Neon', cost: 1200, class: 'theme-cyberpunk', color: 'bg-fuchsia-600' },
    { id: 'theme_space', name: 'Deep Space', cost: 1500, class: 'theme-space', color: 'bg-indigo-900' },
    { id: 'theme_retro', name: '8-Bit Retro', cost: 700, class: 'theme-retro', color: 'bg-purple-500' },
  ],
  badges: [
    { id: 'badge_moma_1', name: 'Moma Certified', cost: 200, icon: 'Award' },
    { id: 'badge_moma_2', name: 'Moma Expert', cost: 500, icon: 'Zap' },
    { id: 'badge_moma_3', name: 'Moma Legend', cost: 1000, icon: 'GraduationCap' },
  ],
  gifts: [
    { id: 'gift_1', name: 'Digital Sticker Pack', cost: 2000, description: 'A collection of exclusive digital stickers.' },
    { id: 'gift_2', name: '1-on-1 Mentoring Session', cost: 5000, description: '30-minute session with a GCP expert.' },
    { id: 'gift_3', name: 'GCP Exam Voucher', cost: 10000, description: 'Full coverage for one GCP certification exam.' },
  ]
};

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentChapters, setCurrentChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [completedChapters, setCompletedChapters] = useState<Record<string, number[]>>({});
  const [recentScores, setRecentScores] = useState<any[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [pursuedCertIds, setPursuedCertIds] = useState<string[]>([]);
  const [expandedCerts, setExpandedCerts] = useState<string[]>([]);
  const [chapterStudyContent, setChapterStudyContent] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('study_content_cache');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [chapterFeedback, setChapterFeedback] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('chapter_feedback');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [remediationData, setRemediationData] = useState<Record<string, Remediation>>(() => {
    try {
      const saved = localStorage.getItem('remediation_cache');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [quizQuestionsCache, setQuizQuestionsCache] = useState<Record<string, QuizQuestion[]>>(() => {
    try {
      const saved = localStorage.getItem('quiz_questions_cache');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('study_content_cache', JSON.stringify(chapterStudyContent));
    } catch (e) {}
  }, [chapterStudyContent]);

  useEffect(() => {
    try {
      localStorage.setItem('chapter_feedback', JSON.stringify(chapterFeedback));
    } catch (e) {}
  }, [chapterFeedback]);

  useEffect(() => {
    try {
      localStorage.setItem('remediation_cache', JSON.stringify(remediationData));
    } catch (e) {}
  }, [remediationData]);

  useEffect(() => {
    try {
      localStorage.setItem('quiz_questions_cache', JSON.stringify(quizQuestionsCache));
    } catch (e) {}
  }, [quizQuestionsCache]);

  const [isContentLoading, setIsContentLoading] = useState(false);
  const [chapterAudio, setChapterAudio] = useState<Record<string, string>>({});
  const [chapterVideo, setChapterVideo] = useState<Record<string, string>>({});
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [feedbackInput, setFeedbackInput] = useState('');

  const submitFeedback = () => {
    if (!selectedChapter || !userProfile || !feedbackInput.trim()) return;
    const key = `${userProfile.certification_id}_${selectedChapter.id}`;
    setChapterFeedback(prev => ({ ...prev, [key]: feedbackInput }));
    setFeedbackInput('');
  };

  const pcmToWav = (pcmBase64: string, sampleRate: number = 24000) => {
    const binaryString = window.atob(pcmBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const wavHeader = new ArrayBuffer(44);
    const view = new DataView(wavHeader);

    // RIFF identifier
    view.setUint32(0, 0x52494646, false); // "RIFF"
    // file length
    view.setUint32(4, 36 + len, true);
    // RIFF type
    view.setUint32(8, 0x57415645, false); // "WAVE"
    // format chunk identifier
    view.setUint32(12, 0x666d7420, false); // "fmt "
    // format chunk length
    view.setUint32(16, 16, true);
    // sample format (raw)
    view.setUint16(20, 1, true);
    // channel count
    view.setUint16(22, 1, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sample rate * block align)
    view.setUint32(28, sampleRate * 2, true);
    // block align (channel count * bytes per sample)
    view.setUint16(32, 2, true);
    // bits per sample
    view.setUint16(34, 16, true);
    // data chunk identifier
    view.setUint32(36, 0x64617461, false); // "data"
    // data chunk length
    view.setUint32(40, len, true);

    const blob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  };

  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    } catch (e) {
      // Fallback if localStorage is restricted
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      try { localStorage.setItem('theme', 'dark'); } catch (e) {}
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      try { localStorage.setItem('theme', 'light'); } catch (e) {}
    }
  }, [isDarkMode]);

  const getStudyPace = (certId: string) => {
    if (!userProfile) return null;
    const cert = certifications.find(c => c.id === certId);
    if (!cert) return null;

    const weeks = userProfile.exam_timeline === '1 month' ? 4 : 
                 userProfile.exam_timeline === '3 months' ? 12 : 
                 userProfile.exam_timeline === '6 months' ? 24 : 52;
    
    const chaptersLeft = cert.chapters.length - (completedChapters[certId]?.length || 0);
    const chaptersPerWeek = Math.ceil(chaptersLeft / weeks);
    const hoursPerChapter = Math.round((userProfile.weekly_hours / (chaptersPerWeek || 1)) * 10) / 10;

    return {
      chaptersPerWeek,
      hoursPerChapter,
      weeksLeft: weeks,
      totalChapters: cert.chapters.length
    };
  };

  const getNextChapters = (certId: string) => {
    const cert = certifications.find(c => c.id === certId);
    if (!cert) return [];
    return cert.chapters.filter(c => !(completedChapters[certId] || []).includes(c.id)).slice(0, 3);
  };

  const getStudyPlan = (certId: string) => {
    if (!userProfile) return [];
    const cert = certifications.find(c => c.id === certId);
    if (!cert) return [];
    
    const pace = getStudyPace(certId);
    if (!pace) return [];
    
    const plan: { week: number; chapters: Chapter[] }[] = [];
    let chapterIndex = 0;
    
    // We assume a max of 52 weeks to avoid infinite loops
    for (let week = 1; week <= 52 && chapterIndex < cert.chapters.length; week++) {
      const weekChapters = cert.chapters.slice(chapterIndex, chapterIndex + pace.chaptersPerWeek);
      if (weekChapters.length > 0) {
        plan.push({
          week,
          chapters: weekChapters
        });
        chapterIndex += pace.chaptersPerWeek;
      }
    }
    return plan;
  };

  const getNextChaptersWithWeek = (certId: string) => {
    const plan = getStudyPlan(certId);
    const nextChapters = getNextChapters(certId);
    if (!nextChapters) return [];
    
    return nextChapters.map(chapter => {
      const weekInfo = plan.find(p => p.chapters.some(c => c.id === chapter.id));
      return {
        ...chapter,
        week: weekInfo ? weekInfo.week : null
      };
    });
  };

  const getStudyTip = () => {
    if (!userProfile) return "Stay consistent and keep pushing!";
    const tips: Record<string, string> = {
      'Reading': "Deep dive into the official Google Cloud documentation for the services mentioned in these chapters.",
      'Visual diagrams': "Try sketching out the architecture diagrams for the data flow described in the next lessons.",
      'Video': "Look for the Google Cloud Next sessions related to the topics in your upcoming chapters.",
      'Audio': "Listen to the GCP Podcast episodes that cover the core services in your current domain.",
      'Practice-focused': "Open the GCP Console and try to manually configure the services you're reading about today."
    };
    return tips[userProfile.learning_style] || "Focus on one concept at a time and take regular breaks.";
  };

  const getWeeklyGoal = (certId: string) => {
    const pace = getStudyPace(certId);
    if (!pace) return null;
    return {
      target: pace.chaptersPerWeek,
      completed: 0, // In a real app, we'd track weekly progress
      remaining: pace.chaptersPerWeek
    };
  };

  // Fetch initial data
  useEffect(() => {
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data && data.onboarded) {
          setUserProfile(data);
          const cert = certifications.find(c => c.id === data.certification_id) || certifications[0];
          setCurrentChapters(cert.chapters);
          setPursuedCertIds([data.certification_id]);
          setExpandedCerts([data.certification_id]);
          setCurrentView('dashboard');
        } else {
          setCurrentView('onboarding');
        }
      });
  }, []);

  useEffect(() => {
    fetch('/api/progress')
      .then(res => res.json())
      .then(data => setCompletedChapters(data));
    
    fetch('/api/scores')
      .then(res => res.json())
      .then(data => setRecentScores(data));
  }, []);

  const pregenerateChapterData = async (chapter: Chapter, certId: string, profile: UserProfile) => {
    const cacheKey = `${certId}_${chapter.id}_${profile.learning_style}`;
    const quizCacheKey = `${certId}_${chapter.id}`;

    // Get feedback from previous chapter if available
    const cert = certifications.find(c => c.id === certId);
    let previousFeedback = "";
    if (cert) {
      const currentIndex = cert.chapters.findIndex(c => c.id === chapter.id);
      if (currentIndex > 0) {
        const prevChapter = cert.chapters[currentIndex - 1];
        previousFeedback = chapterFeedback[`${certId}_${prevChapter.id}`] || "";
      }
    }

    // 1. Pregenerate Study Content
    if (!chapterStudyContent[cacheKey]) {
      const certTitle = certifications.find(c => c.id === certId)?.title || "Google Cloud Certification";
      generateStudyContent(
        certTitle,
        chapter.title,
        chapter.summary,
        chapter.keyConcepts,
        profile.learning_style,
        previousFeedback
      ).then(content => {
        setChapterStudyContent(prev => ({ ...prev, [cacheKey]: content }));
      }).catch(err => console.error("Background content generation failed", err));
    }

    // 2. Pregenerate Quiz Questions
    if (!quizQuestionsCache[quizCacheKey]) {
      const certTitle = certifications.find(c => c.id === certId)?.title || "Google Cloud Certification";
      generateQuizQuestions(certTitle, chapter.title, chapter.summary).then(questions => {
        setQuizQuestionsCache(prev => ({ ...prev, [quizCacheKey]: questions }));
      }).catch(err => console.error("Background quiz generation failed", err));
    }
  };

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUserProfile(profile);
    const cert = certifications.find(c => c.id === profile.certification_id) || certifications[0];
    setCurrentChapters(cert.chapters);
    setPursuedCertIds(prev => Array.from(new Set([...prev, profile.certification_id])));
    setExpandedCerts(prev => Array.from(new Set([...prev, profile.certification_id])));
    setCurrentView('dashboard');
    setTutorMessages([]); // Clear tutor messages on certification change
    setSelectedChapter(null); // Clear selected chapter on certification change

    // Pregenerate first chapter immediately
    if (cert.chapters.length > 0) {
      pregenerateChapterData(cert.chapters[0], cert.id, profile);
      // Also pregenerate second chapter in background
      if (cert.chapters.length > 1) {
        pregenerateChapterData(cert.chapters[1], cert.id, profile);
      }
    }

    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: profile.name,
        certificationId: profile.certification_id,
        experienceLevel: profile.experience_level,
        learningStyle: profile.learning_style,
        examTimeline: profile.exam_timeline,
        weeklyHours: profile.weekly_hours
      })
    });

    // Refresh progress and scores
    const progressRes = await fetch('/api/progress');
    const progressData = await progressRes.json();
    setCompletedChapters(progressData);

    const scoresRes = await fetch('/api/scores');
    const scoresData = await scoresRes.json();
    setRecentScores(scoresData);
  };

  // Study Time Tracking
  useEffect(() => {
    if (currentView === 'chapter' && selectedChapter) {
      const interval = setInterval(() => {
        fetch('/api/gamification/study-time', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seconds: 10 })
        }).then(res => res.json())
          .then(data => {
            if (data.success) {
              setUserProfile(prev => prev ? { ...prev, total_study_time: data.total_study_time } : null);
            }
          });
      }, 10000); // Track every 10 seconds
      return () => clearInterval(interval);
    }
  }, [currentView, selectedChapter]);

  const awardPoints = async (awardId: string, points: number) => {
    try {
      const res = await fetch('/api/gamification/award', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ awardId, points })
      });
      const data = await res.json();
      if (data.success) {
        setUserProfile(prev => prev ? { 
          ...prev, 
          points: data.points,
          awarded_ids: [...(prev.awarded_ids || []), awardId]
        } : null);
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to award points", e);
      return false;
    }
  };

  const formatStudyTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const handlePurchase = async (item: any, category: string) => {
    if (!userProfile || userProfile.points < item.cost) return;
    
    try {
      const res = await fetch('/api/gamification/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: item.id, cost: item.cost, category })
      });
      const data = await res.json();
      if (data.success) {
        setUserProfile(prev => prev ? { 
          ...prev, 
          points: data.points,
          purchased_items: [...(prev.purchased_items || []), item.id],
          badges: category === 'badge' ? [...(prev.badges || []), item.id] : prev.badges
        } : null);
      }
    } catch (e) {
      console.error("Purchase failed", e);
    }
  };

  const handleCustomize = async (updates: any) => {
    const previousProfile = userProfile;
    
    // Map camelCase to snake_case for state update to ensure instant UI reflection
    const stateUpdates: any = { ...updates };
    if (updates.avatarUrl !== undefined) {
      stateUpdates.avatar_url = updates.avatarUrl;
      delete stateUpdates.avatarUrl;
    }
    if (updates.themeId !== undefined) {
      stateUpdates.theme_id = updates.themeId;
      delete stateUpdates.themeId;
    }

    // Optimistic update
    setUserProfile(prev => prev ? { ...prev, ...stateUpdates } : null);

    try {
      const res = await fetch('/api/gamification/customize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : userProfile?.avatar_url,
          themeId: updates.themeId !== undefined ? updates.themeId : userProfile?.theme_id,
          name: updates.name !== undefined ? updates.name : userProfile?.name
        })
      });
      if (!res.ok) {
        setUserProfile(previousProfile);
      }
    } catch (e) {
      setUserProfile(previousProfile);
      console.error("Customization failed", e);
    }
  };

  // Theme Application
  useEffect(() => {
    if (userProfile?.theme_id) {
      const themeClass = SHOP_ITEMS.themes.find(t => t.id === userProfile.theme_id)?.class || '';
      // Remove other theme classes first
      const otherThemeClasses = SHOP_ITEMS.themes.map(t => t.class);
      document.body.classList.remove(...otherThemeClasses);
      if (themeClass) document.body.classList.add(themeClass);
    }
  }, [userProfile?.theme_id]);

  const toggleChapterCompletion = async (id: number, certId?: string) => {
    const targetCertId = certId || userProfile?.certification_id;
    if (!targetCertId) return;

    const certCompleted = completedChapters[targetCertId] || [];
    const isCompleted = certCompleted.includes(id);
    
    if (!isCompleted) {
      // Award points for lesson completion
      await awardPoints(`lesson_${targetCertId}_${id}`, 50);
      
      // Check if certification is fully completed
      const cert = certifications.find(c => c.id === targetCertId);
      if (cert) {
        const newCompleted = [...certCompleted, id];
        if (newCompleted.length === cert.chapters.length) {
          // Award bonus for full certification
          await awardPoints(`cert_bonus_${targetCertId}`, 500);
        }
      }
    }

    const newCertCompleted = isCompleted 
      ? certCompleted.filter(c => c !== id) 
      : [...certCompleted, id];
    
    setCompletedChapters(prev => ({
      ...prev,
      [targetCertId]: newCertCompleted
    }));

    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chapterId: id, completed: !isCompleted, certificationId: targetCertId })
    });
  };

  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Deep Dive State
  const [deepDives, setDeepDives] = useState<{[key: string]: {topic: string, content: string}[]}>({});
  const [isDeepDiveLoading, setIsDeepDiveLoading] = useState(false);
  const [selectionMenu, setSelectionMenu] = useState<{x: number, y: number, text: string} | null>(null);

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelectionMenu({
        x: rect.left + window.scrollX + rect.width / 2,
        y: rect.top + window.scrollY - 40,
        text: selection.toString().trim()
      });
    } else {
      setSelectionMenu(null);
    }
  };

  const requestDeepDive = async (topic: string) => {
    if (!selectedChapter || !userProfile) return;
    setSelectionMenu(null);
    setIsDeepDiveLoading(true);
    
    const certTitle = certifications.find(c => c.id === userProfile.certification_id)?.title || "Google Cloud";
    const cacheKey = `${userProfile.certification_id}_${selectedChapter.id}`;
    
    try {
      const content = await investigateTopic(topic, selectedChapter.summary, certTitle);
      setDeepDives(prev => ({
        ...prev,
        [cacheKey]: [...(prev[cacheKey] || []), { topic, content }]
      }));
      
      // Scroll to bottom after a short delay to allow rendering
      setTimeout(() => {
        const element = document.getElementById('deep-dive-section');
        element?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error("Deep dive failed", error);
    } finally {
      setIsDeepDiveLoading(false);
    }
  };

  // Tutor State
  const [tutorMessages, setTutorMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [tutorInput, setTutorInput] = useState('');
  const [isTutorLoading, setIsTutorLoading] = useState(false);

  const startQuiz = async (chapter: Chapter) => {
    const certId = userProfile?.certification_id;
    const quizCacheKey = `${certId}_${chapter.id}`;
    
    setCurrentView('quiz');
    setSelectedChapter(chapter);
    setCurrentQuestionIndex(0);
    setQuizScore(0);
    setShowQuizResults(false);
    setSelectedAnswer(null);

    if (quizQuestionsCache[quizCacheKey]) {
      setQuizQuestions(quizQuestionsCache[quizCacheKey]);
    } else {
      setIsQuizLoading(true);
      setQuizQuestions([]);
      const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
      const questions = await generateQuizQuestions(certTitle || "Google Cloud", chapter.title, chapter.summary);
      setQuizQuestions(questions);
      setQuizQuestionsCache(prev => ({ ...prev, [quizCacheKey]: questions }));
      setIsQuizLoading(false);
    }
  };

  const handleAnswerSelect = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === quizQuestions[currentQuestionIndex].correctAnswer) {
      setQuizScore(prev => prev + 1);
    }
  };

  const [isRemediationLoading, setIsRemediationLoading] = useState(false);

  const nextQuestion = async () => {
    if (currentQuestionIndex + 1 < quizQuestions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      const missedCount = quizQuestions.length - quizScore;
      
      if (missedCount >= 2 && selectedChapter) {
        setIsRemediationLoading(true);
        const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
        const missedTopics = quizQuestions.map(q => q.topicId); // Simple approach: pass all topics for context

        try {
          const remediation = await generateRemediation(certTitle || "GCP", selectedChapter.title, missedTopics);
          setRemediationData(prev => ({ ...prev, [`${userProfile?.certification_id}_${selectedChapter.id}`]: remediation }));
        } catch (e) {
          console.error("Remediation failed", e);
        } finally {
          setIsRemediationLoading(false);
        }
      }

      setShowQuizResults(true);
      if (selectedChapter && userProfile) {
        await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            chapterId: selectedChapter.id, 
            score: quizScore, 
            total: quizQuestions.length,
            certificationId: userProfile.certification_id
          })
        });
        // Refresh recent scores
        const res = await fetch('/api/scores');
        const data = await res.json();
        setRecentScores(data);
      }
    }
  };

  const handleTutorSubmitDirect = async (message: string, context: string) => {
    setIsTutorLoading(true);
    const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
    const response = await askTutor(message, context, certTitle, userProfile?.learning_style || 'Reading');
    setTutorMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsTutorLoading(false);
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorInput.trim() || isTutorLoading) return;

    const userMsg = tutorInput;
    setTutorMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setTutorInput('');
    
    const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
    const context = selectedChapter ? selectedChapter.summary : `General ${certTitle} topics`;
    await handleTutorSubmitDirect(userMsg, context);
  };

  const handleChapterSelect = async (chapter: Chapter, certId?: string) => {
    const targetCertId = certId || userProfile?.certification_id;
    
    if (targetCertId && targetCertId !== userProfile?.certification_id) {
      // Switch active certification
      const cert = certifications.find(c => c.id === targetCertId);
      if (cert && userProfile) {
        const updatedProfile = { ...userProfile, certification_id: targetCertId };
        setUserProfile(updatedProfile);
        setCurrentChapters(cert.chapters);
        
        // Update profile on server
        fetch('/api/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: userProfile.name,
            certificationId: targetCertId,
            experienceLevel: userProfile.experience_level,
            learningStyle: userProfile.learning_style,
            examTimeline: userProfile.exam_timeline,
            weeklyHours: userProfile.weekly_hours
          })
        });
      }
    }

    setSelectedChapter(chapter);
    setCurrentView('chapter');
    
    const cacheKey = `${targetCertId}_${chapter.id}_${userProfile?.learning_style}`;
    
    // Get feedback from previous chapter if available
    const cert = certifications.find(c => c.id === targetCertId);
    let previousFeedback = "";
    if (cert) {
      const currentIndex = cert.chapters.findIndex(c => c.id === chapter.id);
      if (currentIndex > 0) {
        const prevChapter = cert.chapters[currentIndex - 1];
        previousFeedback = chapterFeedback[`${targetCertId}_${prevChapter.id}`] || "";
      }
    }

    // Pregenerate NEXT chapter in background
    if (userProfile) {
      if (cert) {
        const currentIndex = cert.chapters.findIndex(c => c.id === chapter.id);
        if (currentIndex !== -1 && currentIndex + 1 < cert.chapters.length) {
          pregenerateChapterData(cert.chapters[currentIndex + 1], targetCertId, userProfile);
        }
      }
    }

    // Generate content if not already cached
    if (!chapterStudyContent[cacheKey]) {
      setIsContentLoading(true);
      const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
      try {
        const content = await generateStudyContent(
          certTitle || "GCP Certification",
          chapter.title,
          chapter.summary,
          chapter.keyConcepts,
          userProfile?.learning_style || 'Reading',
          previousFeedback
        );
        setChapterStudyContent(prev => ({ ...prev, [cacheKey]: content }));
        
        // If learning style is Audio, also generate audio
        if (userProfile?.learning_style === 'Audio') {
          setIsAudioLoading(true);
          try {
            const script = await generateAudioScript(certTitle || "Google Cloud", chapter.title, chapter.summary, chapter.keyConcepts);
            const audioData = await generateAudio(script, certTitle || "Google Cloud");
            if (audioData) {
              const wavUrl = pcmToWav(audioData);
              setChapterAudio(prev => ({ ...prev, [chapter.id]: wavUrl }));
            }
          } catch (e) {
            console.error("Audio generation failed", e);
          } finally {
            setIsAudioLoading(false);
          }
        }
      } catch (error) {
        console.error("Failed to generate study content", error);
      } finally {
        setIsContentLoading(false);
      }
    } else {
      // Content is already cached, ensure we're not showing a loading state
      setIsContentLoading(false);
      
      // If learning style is Audio and no audio cached, generate it
      if (userProfile?.learning_style === 'Audio' && !chapterAudio[chapter.id]) {
        setIsAudioLoading(true);
        const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
        try {
          const script = await generateAudioScript(certTitle || "Google Cloud", chapter.title, chapter.summary, chapter.keyConcepts);
          const audioData = await generateAudio(script, certTitle || "Google Cloud");
          if (audioData) {
            const wavUrl = pcmToWav(audioData);
            setChapterAudio(prev => ({ ...prev, [chapter.id]: wavUrl }));
          }
        } catch (e) {
          console.error("Audio generation failed", e);
        } finally {
          setIsAudioLoading(false);
        }
      }
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedChapter || !userProfile) return;
    
    // Check if user has selected a key
    if (typeof (window as any).aistudio !== 'undefined') {
      if (!(await (window as any).aistudio.hasSelectedApiKey())) {
        await (window as any).aistudio.openSelectKey();
      }
    }

    setIsVideoGenerating(true);
    try {
      const prompt = `A professional educational video summary for ${selectedChapter.title} in the context of ${userProfile.certification_id}. Summary: ${selectedChapter.summary}`;
      let operation = await startVideoGeneration(prompt);
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await pollVideoOperation(operation);
      }
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const apiKey = (process.env as any).API_KEY || (process.env as any).GEMINI_API_KEY;
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': apiKey,
          },
        });
        const blob = await response.blob();
        const videoUrl = URL.createObjectURL(blob);
        setChapterVideo(prev => ({ ...prev, [selectedChapter.id]: videoUrl }));
      }
    } catch (error: any) {
      console.error("Video generation failed", error);
      if (error.message?.includes("Requested entity was not found") && typeof (window as any).aistudio !== 'undefined') {
        await (window as any).aistudio.openSelectKey();
      }
    } finally {
      setIsVideoGenerating(false);
    }
  };

  const addCertification = () => {
    setCurrentView('onboarding');
    setIsSidebarOpen(false);
  };

  return (
    <div className={`flex h-screen w-full overflow-hidden transition-colors duration-300 ${isDarkMode ? 'dark bg-zinc-950 text-zinc-50' : 'bg-zinc-50 text-zinc-900'}`}>
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden"
      >
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-100 dark:bg-brand-500/10 rounded-xl flex items-center justify-center border border-brand-500/20 overflow-hidden">
            {userProfile?.avatar_url ? (
              <img src={userProfile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={20} className="text-brand-600 dark:text-brand-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-zinc-900 dark:text-zinc-50 leading-tight truncate">
              {userProfile?.name || 'Cloud Learner'}
            </h1>
            <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest">Student Profile</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'dashboard' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>
          <button 
            onClick={() => setCurrentView('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'profile' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
          >
            <User size={18} />
            Profile
          </button>
          <button 
            onClick={() => setCurrentView('shop')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'shop' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
          >
            <ShoppingBag size={18} />
            Shop / Redeem
          </button>
          <button 
            onClick={() => setCurrentView('tutor')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${currentView === 'tutor' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
          >
            <MessageSquare size={18} />
            AI Tutor
          </button>
          
          <div className="pt-6 pb-2 px-4">
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Certifications</p>
          </div>
          
          {certifications.filter(c => pursuedCertIds.includes(c.id)).map(cert => (
            <div key={cert.id} className="space-y-1">
              <button
                onClick={() => {
                  setExpandedCerts(prev => 
                    prev.includes(cert.id) 
                      ? prev.filter(id => id !== cert.id) 
                      : [...prev, cert.id]
                  );
                }}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${userProfile?.certification_id === cert.id ? 'text-brand-600 dark:text-brand-400' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${userProfile?.certification_id === cert.id ? 'bg-brand-500' : 'bg-transparent'}`} />
                <span className="flex-1 text-left truncate">{cert.title.replace('Professional ', '').replace('Associate ', '')}</span>
                <motion.div
                  animate={{ rotate: expandedCerts.includes(cert.id) ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronRight size={14} />
                </motion.div>
              </button>

              <AnimatePresence>
                {expandedCerts.includes(cert.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pl-4 space-y-1"
                  >
                    {cert.chapters.map(chapter => (
                      <button
                        key={chapter.id}
                        onClick={() => handleChapterSelect(chapter, cert.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-medium transition-colors group ${selectedChapter?.id === chapter.id && userProfile?.certification_id === cert.id && currentView === 'chapter' ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
                      >
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[8px] ${(completedChapters[cert.id] || []).includes(chapter.id) ? 'bg-brand-500 border-brand-500 text-white' : 'border-zinc-300 dark:border-zinc-700'}`}>
                          {(completedChapters[cert.id] || []).includes(chapter.id) ? <CheckCircle2 size={10} /> : chapter.id}
                        </div>
                        <span className="truncate flex-1 text-left">{chapter.title}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          <div className="pt-6 pb-2 px-4">
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Settings</p>
          </div>
          <button 
            onClick={addCertification}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <PlusCircle size={18} />
            Add Certification to Curriculum
          </button>
        </nav>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 dark:text-zinc-400"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                console.log("Toggling dark mode to:", !isDarkMode);
                setIsDarkMode(!isDarkMode);
              }}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 dark:text-zinc-400 transition-colors relative z-50"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>
          </div>
          
          <div className="flex items-center gap-4">
            {userProfile && (
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-full shadow-sm"
              >
                <span className="text-sm font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <Coins size={16} className="text-amber-500" />
                  {userProfile.points}
                </span>
              </motion.div>
            )}
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Progress</p>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{Math.round(((completedChapters[userProfile?.certification_id || '']?.length || 0) / (currentChapters.length || 1)) * 100)}% Complete</p>
            </div>
            <div className="w-24 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-500 transition-all duration-500" 
                style={{ width: `${((completedChapters[userProfile?.certification_id || '']?.length || 0) / (currentChapters.length || 1)) * 100}%` }}
              />
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <AnimatePresence mode="wait">
            {currentView === 'onboarding' && (
              <OnboardingWizard onComplete={handleOnboardingComplete} />
            )}

            {currentView === 'profile' && userProfile && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-brand-100 dark:bg-brand-500/10 rounded-3xl flex items-center justify-center border-2 border-brand-500/20 overflow-hidden">
                      {userProfile.avatar_url ? (
                        <img src={userProfile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <User size={48} className="text-brand-600 dark:text-brand-400" />
                      )}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-brand-500 text-white p-1.5 rounded-xl shadow-lg">
                      <Trophy size={16} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{userProfile.name}</h2>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">{certifications.find(c => c.id === userProfile.certification_id)?.title}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Total Points</p>
                    <div className="flex items-center gap-2">
                      <Coins className="text-amber-500" size={24} />
                      <p className="text-3xl font-black text-zinc-900 dark:text-zinc-50">{userProfile.points}</p>
                    </div>
                  </div>
                  <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Study Time</p>
                    <div className="flex items-center gap-2">
                      <Clock className="text-brand-500" size={24} />
                      <p className="text-3xl font-black text-zinc-900 dark:text-zinc-50">{formatStudyTime(userProfile.total_study_time)}</p>
                    </div>
                  </div>
                  <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Completed Lessons</p>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="text-emerald-500" size={24} />
                      <p className="text-3xl font-black text-zinc-900 dark:text-zinc-50">
                        {Object.values(completedChapters).reduce((acc, val) => acc + val.length, 0)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Customization</h3>
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-6">
                      <div className="space-y-4">
                        <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Display Name</p>
                        <input 
                          type="text" 
                          value={userProfile.name}
                          onChange={(e) => handleCustomize({ name: e.target.value })}
                          className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>
                      <div className="space-y-4">
                        <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Choose Avatar</p>
                        <div className="grid grid-cols-5 gap-2">
                          {DEFAULT_AVATARS.map(avatar => {
                            const isSelected = userProfile.avatar_url === avatar.url;
                            return (
                              <button 
                                key={avatar.id}
                                onClick={() => handleCustomize({ avatarUrl: avatar.url })}
                                className={`aspect-square rounded-xl border-2 transition-all relative overflow-hidden ${isSelected ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 ring-2 ring-brand-500/20' : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700'}`}
                              >
                                <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                                {isSelected && (
                                  <div className="absolute top-0 right-0 bg-brand-500 text-white p-0.5 rounded-bl-lg">
                                    <Check size={10} strokeWidth={4} />
                                  </div>
                                )}
                              </button>
                            );
                          })}
                          {Array.isArray(userProfile.purchased_items) && SHOP_ITEMS.avatars.filter(a => userProfile.purchased_items.includes(a.id)).map(avatar => {
                            const isSelected = userProfile.avatar_url === avatar.image;
                            return (
                              <button 
                                key={avatar.id}
                                onClick={() => handleCustomize({ avatarUrl: avatar.image })}
                                className={`aspect-square rounded-xl border-2 transition-all relative overflow-hidden ${isSelected ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 ring-2 ring-brand-500/20' : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700'}`}
                              >
                                <img src={avatar.image} alt={avatar.name} className="w-full h-full object-cover" />
                                {isSelected && (
                                  <div className="absolute top-0 right-0 bg-brand-500 text-white p-0.5 rounded-bl-lg">
                                    <Check size={10} strokeWidth={4} />
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Active Theme</p>
                        <div className="grid grid-cols-3 gap-3">
                          <button 
                            onClick={() => handleCustomize({ themeId: 'default' })}
                            className={`p-3 rounded-xl border-2 transition-all ${userProfile.theme_id === 'default' ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-zinc-100 dark:border-zinc-800'}`}
                          >
                            <div className="w-full h-8 bg-zinc-200 dark:bg-zinc-700 rounded-lg mb-2" />
                            <p className="text-[10px] font-bold text-center">Default</p>
                          </button>
                          {Array.isArray(userProfile.purchased_items) && SHOP_ITEMS.themes.filter(t => userProfile.purchased_items.includes(t.id)).map(theme => (
                            <button 
                              key={theme.id}
                              onClick={() => handleCustomize({ themeId: theme.id })}
                              className={`p-3 rounded-xl border-2 transition-all ${userProfile.theme_id === theme.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-zinc-100 dark:border-zinc-800'}`}
                            >
                              <div className={`w-full h-8 ${theme.color} rounded-lg mb-2`} />
                              <p className="text-[10px] font-bold text-center">{theme.name}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Badges & Achievements</h3>
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6">
                      {Array.isArray(userProfile.badges) && userProfile.badges.length > 0 ? (
                        <div className="grid grid-cols-3 gap-4">
                          {userProfile.badges.map(badgeId => {
                            const badge = SHOP_ITEMS.badges.find(b => b.id === badgeId);
                            if (!badge) return null;
                            const Icon = badge.icon === 'Award' ? Award : badge.icon === 'Zap' ? Zap : GraduationCap;
                            return (
                              <div key={badgeId} className="flex flex-col items-center gap-2 text-center">
                                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center shadow-inner">
                                  <Icon size={32} />
                                </div>
                                <p className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300">{badge.name}</p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-10 text-center space-y-2">
                          <Award size={40} className="mx-auto text-zinc-200 dark:text-zinc-800" />
                          <p className="text-sm text-zinc-500 italic">No badges earned yet. Visit the shop to redeem your points!</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'shop' && userProfile && (
              <motion.div 
                key="shop"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-5xl mx-auto space-y-10"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Shop & Redeem</h2>
                    <p className="text-zinc-500 dark:text-zinc-400">Exchange your hard-earned points for exclusive rewards</p>
                  </div>
                  <div className="px-6 py-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl flex items-center gap-3">
                    <Coins className="text-amber-500" size={24} />
                    <p className="text-2xl font-black text-amber-600 dark:text-amber-400">{userProfile.points}</p>
                  </div>
                </div>

                <div className="space-y-12">
                  {/* Avatars */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-100 dark:bg-brand-500/10 text-brand-600 rounded-xl">
                        <User size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Exclusive Avatars</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {SHOP_ITEMS.avatars.map(item => {
                        const isOwned = Array.isArray(userProfile.purchased_items) && userProfile.purchased_items.includes(item.id);
                        return (
                          <div key={item.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col items-center text-center space-y-4 group hover:shadow-lg transition-all">
                            <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-800 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-700 group-hover:scale-105 transition-transform">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                              <p className="text-xs text-zinc-500">Profile Icon</p>
                            </div>
                            <button 
                              disabled={isOwned || userProfile.points < item.cost}
                              onClick={() => handlePurchase(item, 'avatar')}
                              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${isOwned ? 'bg-emerald-50 text-emerald-600 cursor-default' : 'bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50'}`}
                            >
                              {isOwned ? (
                                <><CheckCircle2 size={16} /> Owned</>
                              ) : (
                                <><Coins size={14} /> {item.cost} Points</>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Themes */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-100 dark:bg-brand-500/10 text-brand-600 rounded-xl">
                        <Palette size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">UI Themes</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {SHOP_ITEMS.themes.map(item => {
                        const isOwned = Array.isArray(userProfile.purchased_items) && userProfile.purchased_items.includes(item.id);
                        return (
                          <div key={item.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 group hover:shadow-lg transition-all">
                            <div className={`w-full h-32 ${item.color} rounded-2xl shadow-inner relative overflow-hidden`}>
                              <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-white text-xs font-bold uppercase tracking-widest">Preview</p>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                              <p className="text-xs text-zinc-500">Global Color Scheme</p>
                            </div>
                            <button 
                              disabled={isOwned || userProfile.points < item.cost}
                              onClick={() => handlePurchase(item, 'theme')}
                              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${isOwned ? 'bg-emerald-50 text-emerald-600 cursor-default' : 'bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50'}`}
                            >
                              {isOwned ? (
                                <><CheckCircle2 size={16} /> Owned</>
                              ) : (
                                <><Coins size={14} /> {item.cost} Points</>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Badges */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-100 dark:bg-brand-500/10 text-brand-600 rounded-xl">
                        <Award size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Moma Badges</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {SHOP_ITEMS.badges.map(item => {
                        const isOwned = Array.isArray(userProfile.purchased_items) && userProfile.purchased_items.includes(item.id);
                        const Icon = item.icon === 'Award' ? Award : item.icon === 'Zap' ? Zap : GraduationCap;
                        return (
                          <div key={item.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col items-center text-center space-y-4 group hover:shadow-lg transition-all">
                            <div className="w-20 h-20 bg-amber-50 dark:bg-amber-500/10 text-amber-600 rounded-full flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                              <Icon size={40} />
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                              <p className="text-xs text-zinc-500">Digital Credential</p>
                            </div>
                            <button 
                              disabled={isOwned || userProfile.points < item.cost}
                              onClick={() => handlePurchase(item, 'badge')}
                              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${isOwned ? 'bg-emerald-50 text-emerald-600 cursor-default' : 'bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50'}`}
                            >
                              {isOwned ? (
                                <><CheckCircle2 size={16} /> Owned</>
                              ) : (
                                <><Coins size={14} /> {item.cost} Points</>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Gifts */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-brand-100 dark:bg-brand-500/10 text-brand-600 rounded-xl">
                        <Trophy size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Premium Rewards</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {SHOP_ITEMS.gifts.map(item => {
                        const isOwned = Array.isArray(userProfile.purchased_items) && userProfile.purchased_items.includes(item.id);
                        return (
                          <div key={item.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 group hover:shadow-lg transition-all flex flex-col justify-between">
                            <div className="space-y-3">
                              <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400">
                                <ShoppingBag size={24} />
                              </div>
                              <div className="space-y-1">
                                <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                                <p className="text-xs text-zinc-500 leading-relaxed">{item.description}</p>
                              </div>
                            </div>
                            <button 
                              disabled={isOwned || userProfile.points < item.cost}
                              onClick={() => handlePurchase(item, 'gift')}
                              className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 mt-4 ${isOwned ? 'bg-emerald-50 text-emerald-600 cursor-default' : 'bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50'}`}
                            >
                              {isOwned ? (
                                <><CheckCircle2 size={16} /> Claimed</>
                              ) : (
                                <><Coins size={14} /> {item.cost} Points</>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {currentView === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-10"
              >
                {/* Hero Section */}
                {(() => {
                  const certId = userProfile?.certification_id;
                  if (!certId) return null;
                  
                  const completed = completedChapters[certId] || [];
                  const nextChapter = currentChapters.find(c => !completed.includes(c.id));
                  
                  if (!nextChapter) return (
                    <div className="space-y-2">
                      <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Welcome back, {userProfile?.name || 'Engineer'}</h2>
                      <p className="text-zinc-500 dark:text-zinc-400">You've mastered the {certifications.find(c => c.id === certId)?.title || 'GCP Certification'} curriculum!</p>
                    </div>
                  );

                  const hasStarted = completed.length > 0;

                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative overflow-hidden rounded-[2.5rem] bg-brand-600 p-8 md:p-12 text-white shadow-2xl shadow-brand-500/30 border border-brand-500"
                    >
                      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="space-y-6 text-center md:text-left">
                          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 rounded-full text-xs font-black uppercase tracking-widest border border-white/20 backdrop-blur-sm">
                            <Zap size={14} className="fill-white" />
                            {hasStarted ? 'Resume Your Journey' : 'New Journey Awaits'}
                          </div>
                          <div className="space-y-3">
                            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tight">
                              {hasStarted ? 'Ready to pick up where you left off?' : 'Your certification journey starts here.'}
                            </h2>
                            <p className="text-brand-100 text-lg md:text-xl font-medium max-w-2xl opacity-90">
                              {hasStarted 
                                ? `Next up: Chapter ${nextChapter.id} - ${nextChapter.title}`
                                : `Begin with Chapter 1 and master the ${certifications.find(c => c.id === certId)?.title} curriculum.`}
                            </p>
                          </div>
                        </div>
                        
                        <motion.button
                          whileHover={{ scale: 1.05, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleChapterSelect(nextChapter)}
                          className="px-12 py-6 bg-white text-brand-600 rounded-3xl font-black text-2xl shadow-2xl hover:bg-zinc-50 transition-all flex items-center gap-4 whitespace-nowrap group"
                        >
                          {hasStarted ? 'Continue Learning' : 'Start Here'}
                          <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
                        </motion.button>
                      </div>
                      
                      {/* Decorative background elements for high visual impact */}
                      <div className="absolute -right-20 -top-20 w-96 h-96 bg-white/10 rounded-full blur-[100px]" />
                      <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-black/20 rounded-full blur-[100px]" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-white/5 to-transparent pointer-events-none" />
                    </motion.div>
                  );
                })()}

                {/* Study Plan Summary */}
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Personalized Study Plans</h3>
                  {certifications.filter(c => pursuedCertIds.includes(c.id)).map(cert => {
                    const pace = getStudyPace(cert.id);
                    const weeklyGoal = getWeeklyGoal(cert.id);
                    const certChapters = cert.chapters;
                    const completedCount = completedChapters[cert.id]?.length || 0;
                    const totalChapters = certChapters.length;
                    const completionPercentage = Math.round((completedCount / (totalChapters || 1)) * 100);

                    return (
                      <div key={cert.id} className="p-8 bg-zinc-900 dark:bg-zinc-950 rounded-3xl text-white shadow-xl overflow-hidden relative border border-zinc-800">
                        <div className="relative z-10 space-y-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">{cert.title}</h3>
                            </div>
                            <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/10">
                              {userProfile?.exam_timeline} Timeline
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div className="space-y-1">
                              <p className="text-zinc-500 dark:text-zinc-600 text-[10px] uppercase font-bold tracking-widest">Weekly Target</p>
                              <p className="text-2xl font-black">{pace?.chaptersPerWeek} <span className="text-xs font-normal text-zinc-400">Chapters</span></p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-zinc-500 dark:text-zinc-600 text-[10px] uppercase font-bold tracking-widest">Study Load</p>
                              <p className="text-2xl font-black">{userProfile?.weekly_hours} <span className="text-xs font-normal text-zinc-400">Hours/wk</span></p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-zinc-500 dark:text-zinc-600 text-[10px] uppercase font-bold tracking-widest">Pace</p>
                              <p className="text-2xl font-black">{pace?.hoursPerChapter} <span className="text-xs font-normal text-zinc-400">h/Chapter</span></p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-zinc-500 dark:text-zinc-600 text-[10px] uppercase font-bold tracking-widest">Completion</p>
                              <p className="text-2xl font-black">{completionPercentage}%</p>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-4">
                            <div className="flex-1 w-full">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-zinc-400">Overall Curriculum Progress</span>
                                <span className="text-xs font-bold">{completedCount} / {totalChapters} Chapters</span>
                              </div>
                              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${completionPercentage}%` }}
                                  className="h-full bg-brand-500"
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                              <div className="px-4 py-2 bg-brand-500/10 border border-brand-500/20 rounded-xl text-center flex-1 sm:flex-none">
                                <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Weekly Goal</p>
                                <p className="text-lg font-black text-brand-500">{weeklyGoal?.target} <span className="text-[10px] font-normal">Ch.</span></p>
                              </div>
                              <button 
                                onClick={() => setCurrentView('plan')}
                                className="px-4 py-2 bg-white text-zinc-900 rounded-xl text-xs font-bold hover:bg-zinc-100 transition-colors flex items-center gap-2 whitespace-nowrap"
                              >
                                View Full Plan
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                        {/* Decorative background elements */}
                        <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-600/20 rounded-full blur-3xl" />
                        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl" />
                      </div>
                    )
                  })}
                </div>

                {/* Personalized Tip */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 rounded-2xl flex items-start gap-4"
                >
                  <div className="w-10 h-10 bg-brand-500 text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-brand-200 dark:shadow-none">
                    <Lightbulb size={20} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-brand-900 dark:text-brand-400 text-sm">Study Strategy for {userProfile?.learning_style} Learners</h4>
                    <p className="text-sm text-brand-700 dark:text-brand-300 leading-relaxed">{getStudyTip()}</p>
                  </div>
                </motion.div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-lg">Recent Quiz Performance</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">Every attempt is a step towards mastery!</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recentScores.length > 0 ? (
                      recentScores.slice(0, 4).map((score, idx) => {
                        const chapter = certifications.flatMap(c => c.chapters).find(c => c.id === score.chapter_id);
                        const percentage = Math.round((score.score / score.total) * 100);
                        const isLow = percentage < 70;
                        
                        return (
                          <div key={idx} className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between group hover:shadow-md transition-all">
                            <div className="space-y-1">
                              <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Chapter {score.chapter_id}</p>
                              <p className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-brand-500 transition-colors">{chapter?.title || 'Unknown Chapter'}</p>
                              {isLow && (
                                <div className="flex items-center gap-3 mt-1">
                                  <button 
                                    onClick={() => chapter && startQuiz(chapter)}
                                    className="text-[10px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                                  >
                                    <RefreshCw size={10} />
                                    Retake
                                  </button>
                                  {remediationData[`${userProfile?.certification_id}_${score.chapter_id}`] && (
                                    <button 
                                      onClick={() => {
                                        setSelectedChapter(chapter || certifications.flatMap(c => c.chapters).find(c => c.id === score.chapter_id)!);
                                        setCurrentView('quiz');
                                        setShowQuizResults(true);
                                      }}
                                      className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:underline"
                                    >
                                      <Target size={10} />
                                      View Study Plan
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className={`text-xl font-black ${percentage >= 70 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                {score.score}/{score.total}
                              </div>
                              <p className="text-[10px] font-medium text-zinc-400">
                                {percentage >= 70 ? 'Great job!' : 'Keep practicing!'}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-full p-8 bg-zinc-100 dark:bg-zinc-900 rounded-2xl text-center text-zinc-500 dark:text-zinc-400 italic">
                        No quiz scores yet. Start a chapter to test your knowledge!
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-xl">Continue Learning</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">Next steps based on your personalized plan</p>
                    </div>
                    <span className="text-[10px] font-black text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-3 py-1 rounded-full uppercase tracking-widest border border-brand-100 dark:border-brand-500/20">
                      Recommended
                    </span>
                  </div>
                  
                  <div>
                    {pursuedCertIds.map(certId => {
                      const cert = certifications.find(c => c.id === certId);
                      if (!cert) return null;
                      const nextChapters = getNextChaptersWithWeek(certId);
                      const studyPace = getStudyPace(certId);

                      return (
                        <div key={certId}>
                          <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-6 mb-2 text-base">{cert.title}</h4>
                          <div className="grid grid-cols-1 gap-4">
                            {nextChapters.length > 0 ? (
                              nextChapters.map((chapter, index) => (
                                <motion.button 
                                  key={chapter.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                  onClick={() => handleChapterSelect(chapter, cert.id)}
                                  className="flex items-center justify-between p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-md transition-all group relative overflow-hidden"
                                >
                                  <div className="flex items-center gap-5 relative z-10">
                                    <div className="flex flex-col items-center">
                                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg transition-colors ${(completedChapters[cert.id] || []).includes(chapter.id) ? 'bg-brand-500 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 group-hover:bg-brand-50 dark:group-hover:bg-brand-500/20 group-hover:text-brand-600 dark:group-hover:text-brand-400'}`}>
                                        {chapter.id}
                                      </div>
                                      {chapter.week && (
                                        <span className="text-[9px] font-black text-zinc-400 dark:text-zinc-500 mt-1 uppercase tracking-tighter">Week {chapter.week}</span>
                                      )}
                                    </div>
                                    <div className="text-left">
                                      <p className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors">{chapter.title}</p>
                                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 max-w-md">{chapter.summary}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 relative z-10">
                                    <div className="hidden sm:flex flex-col items-end">
                                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Est. Time</span>
                                      <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{studyPace?.hoursPerChapter}h</span>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-300 dark:text-zinc-600 group-hover:bg-brand-500 group-hover:text-white transition-all">
                                      <ChevronRight size={18} />
                                    </div>
                                  </div>
                                  {/* Hover background effect */}
                                  <div className="absolute inset-0 bg-gradient-to-r from-brand-50/0 to-brand-50/50 dark:from-brand-500/0 dark:to-brand-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </motion.button>
                              ))
                            ) : (
                              <motion.div 
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="p-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-3xl border border-emerald-100 dark:border-emerald-500/20 text-center space-y-4"
                              >
                                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-200 dark:shadow-none">
                                  <CheckCircle2 size={40} />
                                </div>
                                <div className="space-y-2">
                                  <h4 className="text-2xl font-black text-emerald-900 dark:text-emerald-400 uppercase tracking-tight">Curriculum Mastered!</h4>
                                  <p className="text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
                                    Incredible work! You've completed every chapter in your study plan for this certification.
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'plan' && (
              <motion.div 
                key="plan"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="w-10 h-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="space-y-1">
                    <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your Study Plan</h2>
                    <p className="text-zinc-500 dark:text-zinc-400">A week-by-week breakdown of your certification journey.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {userProfile && getStudyPlan(userProfile.certification_id).map((weekData) => (
                    <div key={weekData.week} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
                      <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                        <h3 className="font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-widest text-sm">Week {weekData.week}</h3>
                        <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500">{weekData.chapters.length} Chapters</span>
                      </div>
                      <div className="p-6 space-y-4">
                        {weekData.chapters.map((chapter) => (
                          <div 
                            key={chapter.id}
                            className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${(completedChapters[userProfile?.certification_id || ''] || []).includes(chapter.id) ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20' : 'bg-white dark:bg-zinc-800/50 border-zinc-100 dark:border-zinc-800'}`}
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${(completedChapters[userProfile?.certification_id || ''] || []).includes(chapter.id) ? 'bg-emerald-500 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500'}`}>
                                {chapter.id}
                              </div>
                              <div>
                                <p className={`font-bold ${(completedChapters[userProfile?.certification_id || ''] || []).includes(chapter.id) ? 'text-emerald-900 dark:text-emerald-400' : 'text-zinc-900 dark:text-zinc-50'}`}>{chapter.title}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">{chapter.summary}</p>
                              </div>
                            </div>
                            {(completedChapters[userProfile?.certification_id || ''] || []).includes(chapter.id) ? (
                              <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
                                <CheckCircle2 size={14} />
                              </div>
                            ) : (
                              <button 
                                onClick={() => handleChapterSelect(chapter, userProfile?.certification_id)}
                                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300"
                              >
                                Start
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {currentView === 'chapter' && selectedChapter && (
              <motion.div 
                key="chapter"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
                  >
                    <ArrowLeft size={16} />
                    Back to Dashboard
                  </button>
                  <button 
                    onClick={() => toggleChapterCompletion(selectedChapter.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${(completedChapters[userProfile?.certification_id || ''] || []).includes(selectedChapter.id) ? 'bg-brand-500 text-white' : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}
                  >
                    {(completedChapters[userProfile?.certification_id || ''] || []).includes(selectedChapter.id) ? (
                      <>
                        <CheckCircle2 size={16} />
                        Completed
                      </>
                    ) : (
                      'Mark as Complete'
                    )}
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-full text-[10px] font-bold uppercase tracking-wider">Chapter {selectedChapter.id}</span>
                    <h2 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">{selectedChapter.title}</h2>
                  </div>
                  <p className="text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed">{selectedChapter.summary}</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    {/* Audio Player Section */}
                    {userProfile?.learning_style === 'Audio' && (
                      <div className="p-6 bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 rounded-3xl space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-brand-900 dark:text-brand-400 flex items-center gap-2">
                            <Headphones size={18} />
                            Audio Study Summary
                          </h3>
                          {isAudioLoading && <RefreshCw size={14} className="animate-spin text-brand-500" />}
                        </div>
                        {chapterAudio[selectedChapter.id] ? (
                          <audio key={chapterAudio[selectedChapter.id]} controls className="w-full h-10 rounded-lg">
                            <source src={chapterAudio[selectedChapter.id]} type="audio/wav" />
                            Your browser does not support the audio element.
                          </audio>
                        ) : (
                          <div className="p-4 bg-white/50 dark:bg-zinc-900/50 rounded-xl text-center text-sm text-zinc-500 italic">
                            {isAudioLoading || isContentLoading ? (
                              <div className="flex items-center justify-center gap-2">
                                <RefreshCw size={14} className="animate-spin" />
                                Preparing your audio study session...
                              </div>
                            ) : "Audio summary not available."}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Video Player Section */}
                    {userProfile?.learning_style === 'Video' && (
                      <div className="p-6 bg-zinc-900 rounded-3xl border border-white/10 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-white flex items-center gap-2">
                            <PlayCircle size={18} className="text-brand-500" />
                            AI Video Summary
                          </h3>
                          {isVideoGenerating && <RefreshCw size={14} className="animate-spin text-brand-500" />}
                        </div>
                        
                        {chapterVideo[selectedChapter.id] ? (
                          <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-white/5 shadow-2xl">
                            <video key={chapterVideo[selectedChapter.id]} controls className="w-full h-full">
                              <source src={chapterVideo[selectedChapter.id]} type="video/mp4" />
                            </video>
                          </div>
                        ) : (
                          <div className="aspect-video rounded-2xl bg-zinc-800 flex flex-col items-center justify-center gap-4 p-8 text-center border border-dashed border-white/10">
                            {isVideoGenerating ? (
                              <div className="space-y-4">
                                <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                <div className="space-y-1">
                                  <p className="text-white font-bold">Generating Video...</p>
                                  <p className="text-zinc-400 text-xs">This usually takes about 30-60 seconds.</p>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="w-16 h-16 bg-zinc-700/50 rounded-full flex items-center justify-center text-zinc-500">
                                  <PlayCircle size={32} />
                                </div>
                                <div className="space-y-2">
                                  <p className="text-white font-bold">Generate AI Video Summary</p>
                                  <p className="text-zinc-400 text-xs max-w-xs">Create a personalized AI video summary for this chapter using Veo.</p>
                                  <p className="text-zinc-500 text-[10px] max-w-xs italic">Note: AI-generated videos are currently limited to ~10 second high-impact summaries.</p>
                                </div>
                                <button 
                                  onClick={handleGenerateVideo}
                                  className="px-6 py-2 bg-brand-500 text-white rounded-xl text-sm font-bold hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20"
                                >
                                  Generate Video
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Study Material */}
                    <div id="study-material-header" className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
                      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50">
                        <h3 className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                          <BookOpen size={18} className="text-brand-500" />
                          Detailed Study Material
                        </h3>
                        <div className="flex items-center gap-4">
                          {chapterStudyContent[`${userProfile?.certification_id}_${selectedChapter.id}_${userProfile?.learning_style}`] && !isContentLoading && (
                            <button 
                              onClick={async () => {
                                const cacheKey = `${userProfile?.certification_id}_${selectedChapter.id}_${userProfile?.learning_style}`;
                                // Clear cache for this chapter
                                setChapterStudyContent(prev => {
                                  const next = { ...prev };
                                  delete next[cacheKey];
                                  return next;
                                });
                                
                                // Trigger a fresh generation
                                setIsContentLoading(true);
                                const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
                                try {
                                  const content = await generateStudyContent(
                                    certTitle || "GCP Certification",
                                    selectedChapter.title,
                                    selectedChapter.summary,
                                    selectedChapter.keyConcepts,
                                    userProfile?.learning_style || 'Reading'
                                  );
                                  setChapterStudyContent(prev => ({ ...prev, [cacheKey]: content }));
                                } catch (error) {
                                  console.error("Failed to regenerate study content", error);
                                } finally {
                                  setIsContentLoading(false);
                                }
                              }}
                              className="text-xs text-zinc-500 hover:text-brand-600 dark:text-zinc-400 dark:hover:text-brand-400 font-medium flex items-center gap-1 transition-colors"
                              title="Regenerate content"
                            >
                              <RefreshCw size={12} />
                              Regenerate
                            </button>
                          )}
                          {isContentLoading && (
                            <div className="flex items-center gap-2 text-xs text-brand-600 dark:text-brand-400 font-medium">
                              <RefreshCw size={14} className="animate-spin" />
                              Generating...
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="p-8 relative" onMouseUp={handleTextSelection}>
                        {/* Text Selection Menu */}
                        <AnimatePresence>
                          {selectionMenu && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.9 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.9 }}
                              style={{ 
                                position: 'absolute', 
                                left: selectionMenu.x - 100, // Adjust based on parent offset if needed, but absolute in relative parent
                                top: selectionMenu.y - 120, // Adjust for parent padding
                                zIndex: 100 
                              }}
                              className="bg-zinc-900 text-white rounded-xl shadow-2xl p-1 flex items-center gap-1 border border-white/10"
                            >
                              <button 
                                onClick={() => requestDeepDive(selectionMenu.text)}
                                className="px-3 py-1.5 hover:bg-white/10 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors"
                              >
                                <BrainCircuit size={14} className="text-brand-400" />
                                Investigate
                              </button>
                              <div className="w-px h-4 bg-white/10 mx-1" />
                              <button 
                                onClick={() => requestDeepDive(`Define: ${selectionMenu.text}`)}
                                className="px-3 py-1.5 hover:bg-white/10 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors"
                              >
                                <Target size={14} className="text-brand-400" />
                                Define
                              </button>
                              <div className="w-px h-4 bg-white/10 mx-1" />
                              <button 
                                onClick={() => {
                                  const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
                                  const initialMsg = `I'm reading about "${selectedChapter.title}" and I have a question about: "${selectionMenu.text}". Can you explain this in more detail?`;
                                  setTutorMessages([{ role: 'user', text: initialMsg }]);
                                  setCurrentView('tutor');
                                  handleTutorSubmitDirect(initialMsg, selectedChapter.summary);
                                  setSelectionMenu(null);
                                }}
                                className="px-3 py-1.5 hover:bg-white/10 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors"
                              >
                                <MessageSquare size={14} className="text-brand-400" />
                                Ask Tutor
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {isContentLoading ? (
                          <div className="space-y-6 py-10">
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full w-3/4 animate-pulse" />
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full w-full animate-pulse" />
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full w-5/6 animate-pulse" />
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full w-2/3 animate-pulse" />
                            <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full w-full animate-pulse" />
                          </div>
                        ) : chapterStudyContent[`${userProfile?.certification_id}_${selectedChapter.id}_${userProfile?.learning_style}`] ? (
                          <div className="prose dark:prose-invert">
                            <Markdown 
                              remarkPlugins={[remarkGfm]}
                              components={{
                                table: ({node, ...props}) => (
                                  <div className="overflow-x-auto my-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                    <table className="w-full border-collapse" {...props} />
                                  </div>
                                ),
                                code: ({node, className, children, ...props}) => {
                                  const match = /language-(\w+)/.exec(className || '');
                                  if (match && match[1] === 'mermaid') {
                                    return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                                  }
                                  return (
                                    <code className={className} {...props}>
                                      {children}
                                    </code>
                                  );
                                }
                              }}
                            >
                              {chapterStudyContent[`${userProfile?.certification_id}_${selectedChapter.id}_${userProfile?.learning_style}`]}
                            </Markdown>
                          </div>
                        ) : (
                          <div className="text-center py-10 space-y-4">
                            <p className="text-zinc-500 dark:text-zinc-400 italic">Failed to load detailed content.</p>
                            <button 
                              onClick={() => handleChapterSelect(selectedChapter)}
                              className="text-brand-600 dark:text-brand-400 font-bold hover:underline"
                            >
                              Try generating again
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Feedback Section */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 space-y-6 shadow-sm">
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                          <MessageSquare size={20} className="text-brand-500" />
                          How was this section?
                        </h3>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                          Your feedback helps Gemini adjust the presentation of the next chapter to better suit your needs.
                        </p>
                      </div>
                      
                      <div className="space-y-4">
                        <textarea 
                          value={feedbackInput}
                          onChange={(e) => setFeedbackInput(e.target.value)}
                          placeholder="e.g., 'Too many technical details, more analogies please' or 'The diagrams were great, keep them coming'"
                          className="w-full p-4 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm min-h-[100px]"
                        />
                        <button 
                          onClick={submitFeedback}
                          disabled={!feedbackInput.trim()}
                          className="px-6 py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center gap-2"
                        >
                          <Send size={16} />
                          Submit Feedback
                        </button>
                        
                        {chapterFeedback[`${userProfile?.certification_id}_${selectedChapter.id}`] && (
                          <div className="p-4 bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/20 rounded-xl flex items-center gap-3">
                            <CheckCircle2 size={18} className="text-emerald-500" />
                            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">Feedback received! We'll adjust the next chapter for you.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Deep Dive Results Section */}
                    <div id="deep-dive-section" className="space-y-6">
                      {isDeepDiveLoading && (
                        <div className="p-8 bg-brand-50 dark:bg-brand-500/5 border border-dashed border-brand-200 dark:border-brand-500/20 rounded-3xl flex flex-col items-center justify-center gap-4 text-center">
                          <RefreshCw size={32} className="animate-spin text-brand-500" />
                          <div className="space-y-1">
                            <p className="font-bold text-zinc-900 dark:text-zinc-50">Investigating topic...</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">Gemini is performing a deep dive for you.</p>
                          </div>
                        </div>
                      )}

                      {deepDives[`${userProfile?.certification_id}_${selectedChapter.id}`]?.map((dive, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-zinc-900 dark:bg-zinc-950 rounded-3xl border border-zinc-800 p-8 space-y-6 shadow-2xl relative overflow-hidden"
                        >
                          <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-brand-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                                <BrainCircuit size={20} />
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[10px] font-black text-brand-400 uppercase tracking-widest">Deep Dive Investigation</p>
                                <h3 className="text-xl font-bold text-white">{dive.topic}</h3>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => {
                                  const element = document.getElementById('study-material-header');
                                  element?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all border border-white/5"
                              >
                                <ArrowLeft size={14} />
                                Back to Content
                              </button>
                              <button 
                                onClick={() => {
                                  setDeepDives(prev => {
                                    const key = `${userProfile?.certification_id}_${selectedChapter.id}`;
                                    const next = { ...prev };
                                    next[key] = next[key].filter((_, i) => i !== idx);
                                    return next;
                                  });
                                }}
                                className="p-1.5 text-zinc-500 hover:text-white transition-colors"
                              >
                                <X size={20} />
                              </button>
                            </div>
                          </div>

                          <div className="prose prose-invert max-w-none relative z-10">
                            <Markdown remarkPlugins={[remarkGfm]}>
                              {dive.content}
                            </Markdown>
                          </div>

                          {/* Decorative background */}
                          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />
                          <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[100px] -ml-32 -mb-32" />
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-8">
                    {/* Key Concepts */}
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-sm">
                      <h3 className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <div className="w-1.5 h-6 bg-brand-500 rounded-full" />
                        Key Concepts
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedChapter.keyConcepts.map(concept => (
                          <span key={concept} className="px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Card */}
                    <div className="bg-zinc-900 dark:bg-zinc-950 rounded-3xl p-8 text-white space-y-6 border border-zinc-800 shadow-xl relative overflow-hidden">
                      <div className="relative z-10 space-y-6">
                        <div>
                          <h3 className="font-bold text-xl">Practice & Learn</h3>
                          <p className="text-zinc-400 text-sm mt-1">Use AI to test your knowledge or get a deep dive.</p>
                        </div>
                        <div className="space-y-3">
                          <button 
                            onClick={() => startQuiz(selectedChapter)}
                            className="w-full py-5 px-8 bg-brand-500 hover:bg-brand-600 rounded-2xl font-bold transition-all shadow-lg shadow-brand-500/20 flex items-center justify-center gap-3"
                          >
                            <GraduationCap size={20} />
                            Start Chapter Quiz
                          </button>
                          <button 
                            onClick={() => {
                              const certTitle = userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title : "Google Cloud Certification";
                              const initialMsg = `I want to study Chapter ${selectedChapter.id}: ${selectedChapter.title} for the ${certTitle} certification. Can you give me a deep dive into the most important concepts?`;
                              setTutorMessages([{ role: 'user', text: initialMsg }]);
                              setCurrentView('tutor');
                              handleTutorSubmitDirect(initialMsg, selectedChapter.summary);
                            }}
                            className="w-full py-5 px-8 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 border border-white/10"
                          >
                            <BrainCircuit size={20} />
                            Study with AI Tutor
                          </button>
                        </div>
                      </div>
                      {/* Decorative background */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'quiz' && selectedChapter && (
              <motion.div 
                key="quiz"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="max-w-2xl mx-auto"
              >
                {isQuizLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <RefreshCw className="animate-spin text-brand-500" size={48} />
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium">Gemini is crafting your quiz questions...</p>
                  </div>
                ) : showQuizResults ? (
                  <div className="space-y-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-10 text-center space-y-8 shadow-xl">
                      <div className="w-20 h-20 bg-brand-100 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center mx-auto">
                        <GraduationCap size={40} />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Quiz Complete!</h2>
                        <p className="text-zinc-500 dark:text-zinc-400">You scored {quizScore} out of {quizQuestions.length}</p>
                      </div>
                      <div className="flex gap-4">
                        <button 
                          onClick={() => startQuiz(selectedChapter)}
                          className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-50 font-bold rounded-2xl transition-colors"
                        >
                          Try Again
                        </button>
                        <button 
                          onClick={() => setCurrentView('chapter')}
                          className="flex-1 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-colors"
                        >
                          Back to Chapter
                        </button>
                      </div>
                    </div>

                    {isRemediationLoading && (
                      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 flex items-center justify-center gap-4 shadow-lg">
                        <RefreshCw className="animate-spin text-brand-500" size={24} />
                        <p className="text-zinc-600 dark:text-zinc-400 font-medium italic">Gemini is analyzing your results to provide study suggestions...</p>
                      </div>
                    )}

                    {remediationData[`${userProfile?.certification_id}_${selectedChapter.id}`] && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 space-y-6 shadow-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
                            <BookOpen size={24} />
                          </div>
                          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Personalized Study Plan</h3>
                        </div>
                        
                        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {remediationData[`${userProfile?.certification_id}_${selectedChapter.id}`].summary}
                        </p>

                        <div className="space-y-4">
                          {remediationData[`${userProfile?.certification_id}_${selectedChapter.id}`].suggestions.map((s, i) => (
                            <div key={i} className="p-5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-2xl space-y-3">
                              <h4 className="font-bold text-zinc-900 dark:text-zinc-50">{s.topic}</h4>
                              <p className="text-sm text-zinc-600 dark:text-zinc-400">{s.reason}</p>
                              <div className="flex flex-wrap gap-2 pt-2">
                                {s.links.map((link, j) => (
                                  <a 
                                    key={j}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-bold text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/5 transition-all"
                                  >
                                    <ExternalLink size={12} />
                                    {link.title}
                                  </a>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                ) : quizQuestions.length > 0 ? (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {quizQuestions.length}</p>
                        <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{quizQuestions[currentQuestionIndex].question}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {quizQuestions[currentQuestionIndex].options.map((option, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleAnswerSelect(idx)}
                          disabled={selectedAnswer !== null}
                          className={`p-5 text-left rounded-2xl border-2 transition-all ${
                            selectedAnswer === null 
                              ? 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 hover:border-brand-500 dark:hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/5' 
                              : idx === quizQuestions[currentQuestionIndex].correctAnswer
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-400'
                                : selectedAnswer === idx
                                  ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-500 text-rose-900 dark:text-rose-400'
                                  : 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-500 dark:text-zinc-400">{String.fromCharCode(65 + idx)}</span>
                            <span className="font-medium">{option}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {selectedAnswer !== null && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-zinc-100 dark:bg-zinc-900 rounded-2xl space-y-4 border border-zinc-200 dark:border-zinc-800"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`mt-1 p-1 rounded-full ${selectedAnswer === quizQuestions[currentQuestionIndex].correctAnswer ? 'bg-emerald-500' : 'bg-rose-500'} text-white`}>
                            {selectedAnswer === quizQuestions[currentQuestionIndex].correctAnswer ? <CheckCircle2 size={14} /> : <X size={14} />}
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-zinc-50">{selectedAnswer === quizQuestions[currentQuestionIndex].correctAnswer ? 'Correct!' : 'Incorrect'}</p>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mt-1">{quizQuestions[currentQuestionIndex].explanation}</p>
                          </div>
                        </div>
                        <button 
                          onClick={nextQuestion}
                          className="w-full py-3 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 font-bold rounded-xl hover:bg-black dark:hover:bg-white transition-colors"
                        >
                          {currentQuestionIndex + 1 === quizQuestions.length ? 'Finish Quiz' : 'Next Question'}
                        </button>
                      </motion.div>
                    )}
                  </div>
                ) : null}
              </motion.div>
            )}

            {currentView === 'tutor' && (
              <motion.div 
                key="tutor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-3xl mx-auto h-full flex flex-col"
              >
                <div className="flex-1 overflow-y-auto space-y-6 pb-24 pr-4 scrollbar-hide">
                  {tutorMessages.length === 0 && (
                    <div className="text-center py-20 space-y-4">
                      <div className="w-16 h-16 bg-brand-100 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center mx-auto">
                        <MessageSquare size={32} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                          {userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title.split(' ').slice(1).join(' ') : 'Cloud'} Tutor
                        </h3>
                        <p className="text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">Ask me anything about the certification topics, architecture patterns, or GCP services.</p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto">
                        {(userProfile?.certification_id === 'ml-engineer' 
                          ? ['Explain AUC-PR vs AUC-ROC', 'When to use TPU?', 'What is Data Drift?', 'BigQuery ML vs Vertex AI']
                          : userProfile?.certification_id === 'cloud-architect'
                          ? ['SLA vs SLO vs SLI', 'When to use Spanner?', 'Hybrid connectivity options', 'Disaster Recovery strategies']
                          : ['IAM vs Service Accounts', 'VPC Peering vs VPN', 'Cloud Storage classes', 'GCE vs GKE vs Cloud Run']
                        ).map(q => (
                          <button 
                            key={q}
                            onClick={() => setTutorInput(q)}
                            className="px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {tutorMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none shadow-sm'}`}>
                        <div className="text-sm leading-relaxed prose prose-zinc dark:prose-invert prose-sm max-w-none">
                          <Markdown 
                            remarkPlugins={[remarkGfm]}
                            components={{
                              table: ({node, ...props}) => (
                                <div className="overflow-x-auto my-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                                  <table className="w-full border-collapse" {...props} />
                                </div>
                              ),
                              code: ({node, className, children, ...props}) => {
                                const match = /language-(\w+)/.exec(className || '');
                                if (match && match[1] === 'mermaid') {
                                  return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                                }
                                return (
                                  <code className={className} {...props}>
                                    {children}
                                  </code>
                                );
                              }
                            }}
                          >
                            {msg.text}
                          </Markdown>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTutorLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-2">
                        <div className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-2 h-2 bg-zinc-300 dark:bg-zinc-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="absolute bottom-6 left-6 right-6 lg:left-10 lg:right-10">
                  <form 
                    onSubmit={handleTutorSubmit}
                    className="max-w-3xl mx-auto relative"
                  >
                    <input 
                      type="text"
                      value={tutorInput}
                      onChange={(e) => setTutorInput(e.target.value)}
                      placeholder={`Ask your ${userProfile ? certifications.find(c => c.id === userProfile.certification_id)?.title.split(' ').slice(1).join(' ') : 'cloud'} question...`}
                      className="w-full p-4 pr-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-zinc-900 dark:text-zinc-50"
                    />
                    <button 
                      type="submit"
                      disabled={!tutorInput.trim() || isTutorLoading}
                      className="absolute right-2 top-2 bottom-2 px-4 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function OnboardingWizard({ onComplete }: { onComplete: (profile: UserProfile) => void }) {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    certification_id: certifications[0].id,
    experience_level: 'Intermediate',
    learning_style: 'Reading',
    exam_timeline: '3 months',
    weekly_hours: 10,
    onboarded: true,
    points: 0,
    total_study_time: 0,
    avatar_url: DEFAULT_AVATARS[0].url,
    theme_id: 'default',
    purchased_items: [],
    badges: [],
    awarded_ids: []
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const steps = [
    { title: "Welcome", icon: <User size={24} /> },
    { title: "Avatar", icon: <Palette size={24} /> },
    { title: "Certification", icon: <Target size={24} /> },
    { title: "Experience", icon: <Zap size={24} /> },
    { title: "Style", icon: <BookOpen size={24} /> },
    { title: "Timeline", icon: <Clock size={24} /> },
    { title: "Ready", icon: <CheckCircle2 size={24} /> }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-6 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col"
      >
        {/* Progress Bar */}
        <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 w-full flex">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`flex-1 transition-all duration-500 ${i < step ? 'bg-brand-500' : ''}`}
            />
          ))}
        </div>

        <div className="p-8 md:p-12 flex-1">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-brand-100 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center">
                    <User size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">What's your name?</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">Let's personalize your study experience.</p>
                </div>
                <input 
                  autoFocus
                  type="text" 
                  value={profile.name}
                  onChange={e => setProfile({ ...profile, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full p-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-zinc-900 dark:text-zinc-50"
                />
                <button 
                  disabled={!profile.name.trim()}
                  onClick={nextStep}
                  className="w-full py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-2xl font-bold text-lg hover:bg-black dark:hover:bg-white transition-all disabled:opacity-50"
                >
                  Continue
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2_avatar"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center">
                    <Palette size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Choose your avatar</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">Pick a robot that represents you.</p>
                </div>
                <div className="grid grid-cols-5 gap-3">
                  {DEFAULT_AVATARS.map(avatar => (
                    <button
                      key={avatar.id}
                      onClick={() => setProfile({ ...profile, avatar_url: avatar.url })}
                      className={`aspect-square rounded-2xl border-2 transition-all overflow-hidden ${profile.avatar_url === avatar.url ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700 hover:border-zinc-200 dark:hover:border-zinc-600'}`}
                    >
                      <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all">Back</button>
                  <button onClick={nextStep} className="flex-1 py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-black dark:hover:bg-white transition-all">Continue</button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3_cert"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
                    <Target size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Choose your goal</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">Which certification are you aiming for?</p>
                </div>
                <div className="grid grid-cols-1 gap-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                  {certifications.map(cert => (
                    <button
                      key={cert.id}
                      onClick={() => setProfile({ ...profile, certification_id: cert.id })}
                      className={`p-4 text-left rounded-2xl border-2 transition-all ${profile.certification_id === cert.id ? 'bg-brand-50 dark:bg-brand-500/10 border-brand-500 text-brand-900 dark:text-brand-400' : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700 hover:border-zinc-200 dark:hover:border-zinc-600'}`}
                    >
                      <p className="font-bold">{cert.title}</p>
                    </button>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all">Back</button>
                  <button onClick={nextStep} className="flex-1 py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-black dark:hover:bg-white transition-all">Continue</button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4_exp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center">
                    <Zap size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Experience level</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">How familiar are you with Google Cloud?</p>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {['Beginner', 'Intermediate', 'Experienced'].map(level => (
                    <button
                      key={level}
                      onClick={() => setProfile({ ...profile, experience_level: level })}
                      className={`p-4 text-left rounded-2xl border-2 transition-all ${profile.experience_level === level ? 'bg-brand-50 dark:bg-brand-500/10 border-brand-500 text-brand-900 dark:text-brand-400' : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700 hover:border-zinc-200 dark:hover:border-zinc-600'}`}
                    >
                      <p className="font-bold">{level}</p>
                    </button>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all">Back</button>
                  <button onClick={nextStep} className="flex-1 py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-black dark:hover:bg-white transition-all">Continue</button>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div 
                key="step5_style"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
                    <BookOpen size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Learning style</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">How do you learn best?</p>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { style: 'Reading', icon: <BookOpen size={18} /> },
                    { style: 'Visual diagrams', icon: <ImageIcon size={18} /> },
                    { style: 'Video', icon: <PlayCircle size={18} /> },
                    { style: 'Audio', icon: <Headphones size={18} /> },
                    { style: 'Practice-focused', icon: <Code size={18} /> }
                  ].map(({ style, icon }) => (
                    <button
                      key={style}
                      onClick={() => setProfile({ ...profile, learning_style: style })}
                      className={`p-4 text-left rounded-2xl border-2 transition-all flex items-center gap-4 ${profile.learning_style === style ? 'bg-brand-50 dark:bg-brand-500/10 border-brand-500 text-brand-900 dark:text-brand-400' : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700 hover:border-zinc-200 dark:hover:border-zinc-600'}`}
                    >
                      <div className={`${profile.learning_style === style ? 'text-brand-500' : 'text-zinc-400'}`}>
                        {icon}
                      </div>
                      <p className="font-bold">{style}</p>
                    </button>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all">Back</button>
                  <button onClick={nextStep} className="flex-1 py-4 bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-black dark:hover:bg-white transition-all">Continue</button>
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div 
                key="step6_time"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                    <Clock size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Timeline & Commitment</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">When is your exam and how much time can you commit?</p>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Exam Timeline</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['1 month', '3 months', '6 months', 'flexible'].map(time => (
                        <button
                          key={time}
                          onClick={() => setProfile({ ...profile, exam_timeline: time })}
                          className={`p-3 text-center rounded-xl border-2 transition-all ${profile.exam_timeline === time ? 'bg-brand-50 dark:bg-brand-500/10 border-brand-500 text-brand-900 dark:text-brand-400' : 'bg-white dark:bg-zinc-800 border-zinc-100 dark:border-zinc-700 hover:border-zinc-200 dark:hover:border-zinc-600'}`}
                        >
                          <p className="text-sm font-bold">{time}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Weekly Study Hours: {profile.weekly_hours}h</label>
                    <input 
                      type="range" 
                      min="1" 
                      max="40" 
                      value={profile.weekly_hours}
                      onChange={e => setProfile({ ...profile, weekly_hours: parseInt(e.target.value) })}
                      className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                    <div className="flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500 font-bold">
                      <span>1H</span>
                      <span>20H</span>
                      <span>40H</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={prevStep} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-2xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all">Back</button>
                  <button onClick={nextStep} className="flex-1 py-4 bg-brand-500 text-white rounded-2xl font-bold hover:bg-brand-600 transition-all">Generate My Plan</button>
                </div>
              </motion.div>
            )}

            {step === 7 && (
              <motion.div 
                key="step7_ready"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-8"
              >
                <div className="w-20 h-20 bg-brand-100 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={40} />
                </div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">You're all set!</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg">Your personalized study plan is ready. Let's get you certified.</p>
                </div>
                <button 
                  onClick={() => onComplete(profile)}
                  className="w-full py-5 bg-brand-500 text-white rounded-2xl font-bold text-xl hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20 flex items-center justify-center gap-3"
                >
                  Ready to Learn
                  <ChevronRight size={24} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
