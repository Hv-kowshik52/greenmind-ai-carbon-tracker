import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ActiveTab,
  UserProfile,
  ActivityLog,
  Challenge,
  AchievementBadge,
  AIRecommendation,
  CarbonPrediction,
  WeeklySustainabilityReport,
  ActivityCategory,
  LeaderboardEntry
} from './types';
import { INITIAL_ACTIVITIES, INITIAL_CHALLENGES, INITIAL_BADGES, LEADERBOARD_ENTRIES } from './data';
import { 
  isRealFirebase, 
  auth, 
  db, 
  handleFirestoreError, 
  OperationType, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut 
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, collection, query, where } from 'firebase/firestore';

interface EcoContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  activities: ActivityLog[];
  challenges: Challenge[];
  badges: AchievementBadge[];
  leaderboard: LeaderboardEntry[];
  aiRecommendations: AIRecommendation[];
  carbonPrediction: CarbonPrediction | null;
  weeklyReport: WeeklySustainabilityReport | null;
  isLoadingAI: Record<string, boolean>;
  addActivity: (category: ActivityCategory, value: number, description: string, suboption?: string) => Promise<ActivityLog>;
  triggerAIRecommendations: () => Promise<void>;
  triggerAIPrediction: () => Promise<void>;
  triggerWeeklyReport: () => Promise<void>;
  completeChallenge: (challengeId: string) => void;
  signInWithGoogleMock: (displayName?: string, email?: string) => void;
  signOutMock: () => void;
  resetAllData: () => void;
  isRealFirebase: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const EcoContext = createContext<EcoContextType | undefined>(undefined);

export const useEco = () => {
  const context = useContext(EcoContext);
  if (!context) {
    throw new Error('useEco must be used within an EcoProvider');
  }
  return context;
};

// Coefficient factors for carbon calculations (kg of CO2 equivalent)
export const CARBON_FACTORS: Record<ActivityCategory, { factor: number; unit: string; fallbackText: string }> = {
  transportation: { factor: 0.21, unit: 'km', fallbackText: 'Petrol Car Commute' }, // 0.21kg co2 per km for average passenger car
  electricity: { factor: 0.47, unit: 'kWh', fallbackText: 'Grid Electricity Consumed' }, // 0.47kg co2 per kWh
  water: { factor: 0.003, unit: 'liters', fallbackText: 'Domestic Water Consumed' }, // 0.003kg co2 per liter (pumping + delivery)
  food: { factor: 2.1, unit: 'servings', fallbackText: 'Mixed Meat/Veg Meal cooked' }, // mixed Average servings co2, beef is higher, vegan is lower
  waste: { factor: 0.5, unit: 'kg', fallbackText: 'Refuse Discarded to Landfill' }, // 0.5kg co2 equivalent per kg of standard landfill waste
};

export const EcoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Ref to prevent simultaneous double-fetching
  const fetchInProgress = React.useRef<boolean>(false);

  // Theme State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('gm_dark') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('gm_dark', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  // Navigation State
  const [activeTab, setActiveTabState] = useState<ActiveTab>('onboarding');

  // Core User Context
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('gm_user');
    if (saved) return JSON.parse(saved);
    return null; // Start with onboarding welcome screen
  });

  // Logs database
  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('gm_activities');
    if (saved) return JSON.parse(saved);
    return INITIAL_ACTIVITIES;
  });

  // Ecological challenges
  const [challenges, setChallenges] = useState<Challenge[]>(() => {
    const saved = localStorage.getItem('gm_challenges');
    if (saved) return JSON.parse(saved);
    return INITIAL_CHALLENGES;
  });

  // Dynamic achievement badges
  const [badges, setBadges] = useState<AchievementBadge[]>(() => {
    const saved = localStorage.getItem('gm_badges');
    if (saved) return JSON.parse(saved);
    return INITIAL_BADGES;
  });

  // Leaderboard lists
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(LEADERBOARD_ENTRIES);

  // AI-powered elements
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>(() => {
    const saved = localStorage.getItem('gm_recs');
    if (saved) return JSON.parse(saved);
    return [];
  });

  const [carbonPrediction, setCarbonPrediction] = useState<CarbonPrediction | null>(() => {
    const saved = localStorage.getItem('gm_prediction');
    if (saved) return JSON.parse(saved);
    return null;
  });

  const [weeklyReport, setWeeklyReport] = useState<WeeklySustainabilityReport | null>(() => {
    const saved = localStorage.getItem('gm_weekly_report');
    if (saved) return JSON.parse(saved);
    return null;
  });

  // State flags for AI server pending
  const [isLoadingAI, setIsLoadingAI] = useState<Record<string, boolean>>({
    recommendations: false,
    prediction: false,
    report: false
  });

  // Listen to Auth State if Firebase is real
  useEffect(() => {
    if (!isRealFirebase || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userId = firebaseUser.uid;
        try {
          // 1. Fetch public profile
          const publicRef = doc(db, 'users', userId, 'public', 'profile');
          const publicSnap = await getDoc(publicRef).catch(err => handleFirestoreError(err, OperationType.GET, `users/${userId}/public/profile`));
          
          let profileData: UserProfile;
          if (publicSnap && publicSnap.exists()) {
            profileData = publicSnap.data() as UserProfile;
          } else {
            // Document doesn't exist yet, populate initial profile
            profileData = {
              uid: userId,
              displayName: firebaseUser.displayName || 'Eco Ally',
              email: firebaseUser.email || null,
              photoURL: firebaseUser.photoURL || null,
              ecoPoints: 340,
              greenScore: 78,
              streakDays: 5,
              rankName: 'Carbon Reducer',
              joinedAt: new Date().toISOString()
            };
            await setDoc(publicRef, profileData).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${userId}/public/profile`));
          }
          
          setUser(profileData);

          // 2. Load Activities
          const q = query(collection(db, 'activities'), where('userId', '==', userId));
          const querySnap = await getDocs(q).catch(err => handleFirestoreError(err, OperationType.LIST, 'activities'));
          const loadedActivities: ActivityLog[] = [];
          
          querySnap.forEach((docSnap) => {
            loadedActivities.push(docSnap.data() as ActivityLog);
          });

          if (loadedActivities.length > 0) {
            setActivities(loadedActivities);
          } else {
            // If they have no activities in firestore, initialize them
            for (const act of INITIAL_ACTIVITIES) {
              const actRef = doc(db, 'activities', act.id);
              await setDoc(actRef, { ...act, userId }).catch(err => handleFirestoreError(err, OperationType.CREATE, `activities/${act.id}`));
            }
            setActivities(INITIAL_ACTIVITIES.map(a => ({ ...a, userId })));
          }

          // 3. Load user challenges
          const challengesList: Challenge[] = [];
          for (const chal of INITIAL_CHALLENGES) {
            const chalRef = doc(db, 'users', userId, 'challenges', chal.id);
            const chalSnap = await getDoc(chalRef).catch(err => handleFirestoreError(err, OperationType.GET, `users/${userId}/challenges/${chal.id}`));
            if (chalSnap && chalSnap.exists()) {
              challengesList.push(chalSnap.data() as Challenge);
            } else {
              await setDoc(chalRef, chal).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${userId}/challenges/${chal.id}`));
              challengesList.push(chal);
            }
          }
          setChallenges(challengesList);

        } catch (error) {
          console.error("Error synchronizing with Firestore:", error);
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [isRealFirebase]);

  // Set local persistence and sync highlights
  useEffect(() => {
    if (user) {
      localStorage.setItem('gm_user', JSON.stringify(user));
      // Set activeTab to dashboard if signed in and starts in onboarding
      if (activeTab === 'onboarding') {
        setActiveTabState('dashboard');
      }
    } else {
      localStorage.removeItem('gm_user');
      setActiveTabState('onboarding');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('gm_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('gm_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('gm_badges', JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    if (aiRecommendations.length > 0) {
      localStorage.setItem('gm_recs', JSON.stringify(aiRecommendations));
    }
  }, [aiRecommendations]);

  useEffect(() => {
    if (carbonPrediction) {
      localStorage.setItem('gm_prediction', JSON.stringify(carbonPrediction));
    }
  }, [carbonPrediction]);

  useEffect(() => {
    if (weeklyReport) {
      localStorage.setItem('gm_weekly_report', JSON.stringify(weeklyReport));
    }
  }, [weeklyReport]);

  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
  };

  // User auth triggers
  const signInWithGoogleMock = async (displayName = "Kowshikh V", email = "kowshikhv52@gmail.com") => {
    if (isRealFirebase && auth) {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (err) {
        console.error("Real Google Popup authentication failed:", err);
      }
    } else {
      // Mock Fallback
      const freshUser: UserProfile = {
        uid: 'user-default',
        displayName,
        email,
        photoURL: null,
        ecoPoints: 340,
        greenScore: 78,
        streakDays: 5,
        rankName: 'Carbon Reducer',
        joinedAt: new Date().toISOString()
      };
      setUser(freshUser);
      setActiveTabState('dashboard');
    }
  };

  const signOutMock = async () => {
    if (isRealFirebase && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Real SignOut failed:", err);
      }
    } else {
      setUser(null);
      setActiveTabState('onboarding');
    }
  };

  // Core Calculator function: adds logs, computes dynamic values, updates milestones
  const addActivity = async (
    category: ActivityCategory,
    value: number,
    description: string,
    suboption?: string
  ): Promise<ActivityLog> => {
    // Determine strict co2 factor modifier based on suboptions (e.g. Electric vehicle, Vegan food)
    let modifier = 1.0;
    let actualUnit = CARBON_FACTORS[category].unit;

    if (category === 'transportation') {
      if (suboption === 'walk_or_cycle') {
        modifier = 0; // zero emissions!
        actualUnit = 'km';
      } else if (suboption === 'electric_car' || suboption === 'train' || suboption === 'metro') {
        modifier = 0.25; // 75% emission reduction
      } else if (suboption === 'bus') {
        modifier = 0.4; // 60% reduction
      } else {
        modifier = 1.0; // standard fossil fuel car
      }
    } else if (category === 'food') {
      if (suboption === 'vegan') {
        modifier = 0.15; // 0.3kg co2 per serving
      } else if (suboption === 'vegetarian') {
        modifier = 0.3; // 0.6kg co2 per serving
      } else if (suboption === 'poultry_or_pork') {
        modifier = 0.8; // poultry intermediate
      } else {
        modifier = 3.5; // giant beef/lamb carbon footprint
      }
    }

    const calculatedCo2 = Number((value * CARBON_FACTORS[category].factor * modifier).toFixed(2));

    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      userId: user?.uid || 'user-default',
      category,
      value,
      unit: actualUnit,
      co2InKg: calculatedCo2,
      description: description || CARBON_FACTORS[category].fallbackText,
      timestamp: new Date().toISOString()
    };

    // Append to logs
    setActivities(prev => [newLog, ...prev]);

    // Update public scores
    if (user) {
      // Awarding points based on environmental choices
      // Low Carbon yields high points!
      let earnedPoints = 10; // baseline for logging
      if (calculatedCo2 === 0) {
        earnedPoints += 25; // Bonus for completely zero emissions
      } else if (calculatedCo2 < 2.0) {
        earnedPoints += 15; // Bonus for ultra-efficient choices
      }

      // If active option was completed walking, reward highly
      if (category === 'transportation' && suboption === 'walk_or_cycle') {
        earnedPoints += 15;
      }

      const updatedPoints = user.ecoPoints + earnedPoints;

      // recalculate GreenScore index slightly based on last actions
      // high emissions lower it slightly, efficiency increases it
      let greenScoreDelta = 0;
      if (calculatedCo2 > 10) {
        greenScoreDelta = -1; // heavy footprint action
      } else if (calculatedCo2 < 1.0) {
        greenScoreDelta = 2; // great action
      } else {
        greenScoreDelta = 1;
      }
      const updatedGreenScore = Math.min(100, Math.max(10, user.greenScore + greenScoreDelta));

      // Calculate new rank name using standard badge parameters
      let updatedRank = user.rankName;
      if (updatedPoints > 1000) {
        updatedRank = 'Sage Decarbonizer';
      } else if (updatedPoints > 600) {
        updatedRank = 'Green Champion';
      } else if (updatedPoints > 300) {
        updatedRank = 'Carbon Reducer';
      } else {
        updatedRank = 'Eco-Novice';
      }

      setUser({
        ...user,
        ecoPoints: updatedPoints,
        greenScore: updatedGreenScore,
        rankName: updatedRank
      });

      // Update current default user row in leaderboard if it is present
      setLeaderboard(prev =>
        prev.map(entry => {
          if (entry.userId === user.uid) {
            return {
              ...entry,
              ecoPoints: updatedPoints,
              greenScore: updatedGreenScore
            };
          }
          return entry;
        }).sort((a, b) => b.ecoPoints - a.ecoPoints)
          .map((item, idx) => ({ ...item, rank: idx + 1 }))
      );

      // Track challenge advancements
      setChallenges(prev =>
        prev.map(chal => {
          if (chal.completed) return chal;
          if (chal.category === category) {
            const addedVal = category === 'transportation' && suboption === 'walk_or_cycle' ? value : 1;
            const nextVal = Math.min(chal.targetValue, chal.currentValue + addedVal);
            const isCompletedNow = nextVal >= chal.targetValue;

            if (isCompletedNow) {
              // Complete challenge sideeffect points award
              setUser(current => {
                if (!current) return current;
                return {
                  ...current,
                  ecoPoints: current.ecoPoints + chal.pointsValue
                };
              });
            }

            return {
              ...chal,
              currentValue: nextVal,
              completed: isCompletedNow
            };
          }
          return chal;
        })
      );

      // Audit Badge criteria dynamically
      setBadges(prev => {
        let isModified = false;
        const mapped = prev.map(badge => {
          if (badge.unlocked) return badge;

          let shouldUnlock = false;
          if (badge.id === 'badge-3' && category === 'food' && (suboption === 'vegan' || suboption === 'vegetarian')) {
            // Count total vegetarian meals logged
            const veggieCount = activities.filter(a => a.category === 'food' && a.description.toLowerCase().includes('vegetarian')).length + 1;
            if (veggieCount >= 3) shouldUnlock = true;
          }

          if (badge.id === 'badge-4' && updatedPoints >= 1000) {
            shouldUnlock = true;
          }

          if (badge.id === 'badge-6' && aiRecommendations.length > 0) {
            shouldUnlock = true;
          }

          if (shouldUnlock) {
            isModified = true;
            return {
              ...badge,
              unlocked: true,
              unlockedAt: new Date().toISOString()
            };
          }
          return badge;
        });

        return mapped;
      });

      // Firebase writes if real connectivity is live
      if (isRealFirebase && auth?.currentUser) {
        const userId = auth.currentUser.uid;
        // 1. Save Activity Log
        const actRef = doc(db, 'activities', newLog.id);
        setDoc(actRef, newLog).catch(err => handleFirestoreError(err, OperationType.CREATE, `activities/${newLog.id}`));

        // 2. Save Updated User Profile
        const publicRef = doc(db, 'users', userId, 'public', 'profile');
        const updatedProfile = {
          ...user,
          ecoPoints: updatedPoints,
          greenScore: updatedGreenScore,
          rankName: updatedRank
        };
        setDoc(publicRef, updatedProfile).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${userId}/public/profile`));

        // 3. Save modified challenges to Firestore
        challenges.forEach(chal => {
          if (chal.category === category && !chal.completed) {
            const addedVal = category === 'transportation' && suboption === 'walk_or_cycle' ? value : 1;
            const nextVal = Math.min(chal.targetValue, chal.currentValue + addedVal);
            const isCompletedNow = nextVal >= chal.targetValue;
            
            const chalRef = doc(db, 'users', userId, 'challenges', chal.id);
            setDoc(chalRef, {
              ...chal,
              currentValue: nextVal,
              completed: isCompletedNow
            }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${userId}/challenges/${chal.id}`));
          }
        });
      }
    }

    return newLog;
  };

  // Complete challenge direct trigger
  const completeChallenge = (challengeId: string) => {
    setChallenges(prev =>
      prev.map(chal => {
        if (chal.id === challengeId && !chal.completed) {
          const awardPoints = chal.pointsValue;
          if (user) {
            setUser({
              ...user,
              ecoPoints: user.ecoPoints + awardPoints
            });
          }

          if (isRealFirebase && auth?.currentUser) {
            const userId = auth.currentUser.uid;
            
            // Update profile
            const publicRef = doc(db, 'users', userId, 'public', 'profile');
            const updatedProfile = {
              ...user,
              ecoPoints: (user?.ecoPoints || 0) + awardPoints
            } as UserProfile;
            setDoc(publicRef, updatedProfile).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${userId}/public/profile`));

            // Update challenge state in Firestore
            const chalRef = doc(db, 'users', userId, 'challenges', challengeId);
            setDoc(chalRef, {
              ...chal,
              currentValue: chal.targetValue,
              completed: true
            }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${userId}/challenges/${challengeId}`));
          }

          return {
            ...chal,
            currentValue: chal.targetValue,
            completed: true
          };
        }
        return chal;
      })
    );
  };

  // AI Connection: calling server-side unified insights endpoint
  const triggerAllAI = async () => {
    if (fetchInProgress.current) return;
    fetchInProgress.current = true;

    setIsLoadingAI({
      recommendations: true,
      prediction: true,
      report: true
    });

    try {
      const response = await fetch('/api/ai/all-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activities, userProfile: user })
      });
      if (response.ok) {
        const data = await response.json();
        setAiRecommendations(data.recommendations || []);
        setCarbonPrediction(data.prediction || null);
        setWeeklyReport(data.report || null);

        // Unlock AI Badge if not unlocked already
        setBadges(prev => {
          return prev.map(badge => {
            if (badge.id === 'badge-6' && !badge.unlocked) {
              return {
                ...badge,
                unlocked: true,
                unlockedAt: new Date().toISOString()
              };
            }
            return badge;
          });
        });
      }
    } catch (err) {
      console.warn('Failed to load combined AI insights:', err);
    } finally {
      setIsLoadingAI({
        recommendations: false,
        prediction: false,
        report: false
      });
      fetchInProgress.current = false;
    }
  };

  // Compatibility wrappers for existing code
  const triggerAIRecommendations = async () => {
    await triggerAllAI();
  };

  const triggerAIPrediction = async () => {
    await triggerAllAI();
  };

  const triggerWeeklyReport = async () => {
    await triggerAllAI();
  };

  const resetAllData = () => {
    localStorage.clear();
    setActivities(INITIAL_ACTIVITIES);
    setChallenges(INITIAL_CHALLENGES);
    setBadges(INITIAL_BADGES);
    setAiRecommendations([]);
    setCarbonPrediction(null);
    setWeeklyReport(null);
    if (user) {
      setUser({
        ...user,
        ecoPoints: 340,
        greenScore: 78,
        streakDays: 5,
        rankName: 'Carbon Reducer'
      });
    }
  };

  return (
    <EcoContext.Provider
      value={{
        activeTab,
        setActiveTab,
        user,
        setUser,
        activities,
        challenges,
        badges,
        leaderboard,
        aiRecommendations,
        carbonPrediction,
        weeklyReport,
        isLoadingAI,
        addActivity,
        triggerAIRecommendations,
        triggerAIPrediction,
        triggerWeeklyReport,
        completeChallenge,
        signInWithGoogleMock,
        signOutMock,
        resetAllData,
        isRealFirebase,
        darkMode,
        toggleDarkMode
      }}
    >
      {children}
    </EcoContext.Provider>
  );
};
