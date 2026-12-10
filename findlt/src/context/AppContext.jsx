import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CLAIMS,
  INITIAL_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
} from '../data/demoData';
import { runGlobalMatching } from '../services/matchingEngine';
import { AGENT_DEFINITIONS, runAutonomousAgentPipeline } from '../services/agentOrchestrator';
import {
  checkBackendHealth,
  createClaimApi,
  createItemApi,
  fetchClaimsApi,
  fetchItems,
  fetchNotificationsApi,
  loginUser,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  registerUser,
  reviewClaimApi,
  seedItemsApi,
  setAuthToken,
} from '../services/api';

const AppContext = createContext(null);

const STORAGE_KEY = 'findit_ai_state_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    users: INITIAL_USERS,
    currentUser: INITIAL_USERS[0], // Logged in as demo user Aarav by default? Or null? Let's keep null or demo-ready; let's start logged in as null so Login/Signup works, AND provide 1-click Demo User & Demo Admin login!
    items: INITIAL_ITEMS,
    claims: INITIAL_CLAIMS,
    notifications: INITIAL_NOTIFICATIONS,
    geminiApiKey: '',
  };
}

export function AppProvider({ children }) {
  const initial = useMemo(() => loadInitialState(), []);

  const [users, setUsers] = useState(initial.users || INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(initial.currentUser || null);
  const [items, setItems] = useState(initial.items || INITIAL_ITEMS);
  const [claims, setClaims] = useState(initial.claims || INITIAL_CLAIMS);
  const [notifications, setNotifications] = useState(initial.notifications || INITIAL_NOTIFICATIONS);
  const [geminiApiKey, setGeminiApiKey] = useState(initial.geminiApiKey || '');

  const [matches, setMatches] = useState(() => runGlobalMatching(initial.items || INITIAL_ITEMS));
  const [activePage, setActivePage] = useState('landing');
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [toast, setToast] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ online: false, dbConnected: false });

  // Sync with Express + MongoDB backend on mount (with seamless localStorage fallback)
  useEffect(() => {
    let active = true;
    async function syncWithBackend() {
      const health = await checkBackendHealth();
      if (!active) return;
      setBackendStatus(health);

      if (health.online && health.dbConnected) {
        try {
          const itemRes = await fetchItems();
          if (active && Array.isArray(itemRes.items) && itemRes.items.length > 0) {
            setItems(itemRes.items);
            setMatches(runGlobalMatching(itemRes.items));
          } else if (active) {
            const seeded = await seedItemsApi(INITIAL_ITEMS, false);
            if (active && Array.isArray(seeded.items)) {
              setItems(seeded.items);
              setMatches(runGlobalMatching(seeded.items));
            }
          }

          const [claimRes, notifRes] = await Promise.all([
            fetchClaimsApi().catch(() => null),
            fetchNotificationsApi().catch(() => null),
          ]);
          if (active && claimRes?.claims?.length) setClaims(claimRes.claims);
          if (active && notifRes?.notifications?.length) setNotifications(notifRes.notifications);
        } catch {
          // Keep localStorage state if sync fails
        }
      }
    }
    syncWithBackend();
    return () => {
      active = false;
    };
  }, []);

  // Autonomous Agent Live State
  const [agentState, setAgentState] = useState({
    running: false,
    progress: 0,
    activeAgentId: null,
    targetItemName: '',
    statuses: AGENT_DEFINITIONS.reduce((acc, a) => ({ ...acc, [a.id]: 'idle' }), {}),
    logs: [],
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ users, currentUser, items, claims, notifications, geminiApiKey })
      );
    } catch {
      // ignore quota errors
    }
  }, [users, currentUser, items, claims, notifications, geminiApiKey]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  };

  // Auth actions
  const login = async (email, password) => {
    if (backendStatus.online && backendStatus.dbConnected) {
      try {
        const res = await loginUser({ email, password });
        setCurrentUser(res.user);
        showToast(`Welcome back, ${res.user.name}!`);
        return { ok: true, user: res.user };
      } catch (err) {
        // Fall through to demo user check if not in DB yet
        const demoFound = users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
        );
        if (!demoFound) {
          return { ok: false, error: err.message || 'Invalid email or password.' };
        }
      }
    }

    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    setCurrentUser(found);
    showToast(`Welcome back, ${found.name}!`);
    return { ok: true, user: found };
  };

  const quickLogin = (role = 'user') => {
    const target = users.find((u) => u.role === role) || users[0];
    setCurrentUser(target);
    showToast(`Signed in as ${target.name} (${target.role.toUpperCase()})`);
    return target;
  };

  const register = async ({ name, email, password, department }) => {
    if (backendStatus.online && backendStatus.dbConnected) {
      try {
        const res = await registerUser({ name, email, password, department });
        setUsers((prev) => [...prev, res.user]);
        setCurrentUser(res.user);
        showToast(`Account created in MongoDB! Welcome, ${res.user.name}.`);
        return { ok: true, user: res.user };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }

    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const initials = name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'user',
      avatar: initials || 'U',
      department: department || 'General',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    showToast(`Account created! Welcome, ${newUser.name}.`);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setAuthToken('');
    setCurrentUser(null);
    setActivePage('landing');
    showToast('Signed out successfully.', 'info');
  };

  // Trigger Autonomous 7-Agent Pipeline on an item
  const executeAgentPipeline = async (targetItem, currentItemsList = items) => {
    const resetStatuses = AGENT_DEFINITIONS.reduce((acc, a) => ({ ...acc, [a.id]: 'pending' }), {});
    setAgentState({
      running: true,
      progress: 5,
      activeAgentId: AGENT_DEFINITIONS[0].id,
      targetItemName: targetItem.itemName,
      statuses: resetStatuses,
      logs: [],
    });

    const result = await runAutonomousAgentPipeline({
      targetItem,
      allItems: currentItemsList,
      geminiApiKey,
      onStepUpdate: ({ agentId, status, progress, logs }) => {
        setAgentState((prev) => ({
          ...prev,
          activeAgentId: agentId,
          progress,
          statuses: { ...prev.statuses, [agentId]: status },
          logs,
        }));
      },
    });

    setAgentState((prev) => ({
      ...prev,
      running: false,
      progress: 100,
      activeAgentId: null,
    }));

    return result;
  };

  // Report Lost or Found Item
  const submitItemReport = async (formData, type) => {
    const activeUser = currentUser || users[0];
    const newItem = {
      id: `${type}-${Date.now()}`,
      type,
      userId: activeUser.id,
      reporterName: activeUser.name,
      itemName: formData.itemName.trim(),
      category: formData.category,
      description: formData.description.trim(),
      image: formData.image || '',
      date: formData.date,
      time: formData.time || '12:00',
      location: formData.location.trim(),
      color: formData.color.trim(),
      brand: formData.brand.trim(),
      identifyingFeatures: formData.identifyingFeatures.trim(),
      contactPrivate: formData.contactDetails?.trim() || activeUser.email,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    const updatedItems = [newItem, ...items];
    setItems(updatedItems);

    if (backendStatus.online && backendStatus.dbConnected) {
      createItemApi({ ...newItem, clientId: newItem.id }).catch(() => {});
    }

    const updatedMatches = runGlobalMatching(updatedItems);
    setMatches(updatedMatches);

    // Run 7-agent pipeline
    const pipelineResult = await executeAgentPipeline(newItem, updatedItems);

    // Create notifications for strong matches (>= 65%)
    const strongMatches = pipelineResult.evaluated.filter((m) => m.score >= 65);
    if (strongMatches.length > 0) {
      const top = strongMatches[0];
      const counterpartId = type === 'lost' ? top.foundItemId : top.lostItemId;
      const counterpart = updatedItems.find((i) => i.id === counterpartId);
      const notifyUserId = type === 'lost' ? activeUser.id : counterpart?.userId || activeUser.id;

      const newNotif = {
        id: `notif-${Date.now()}`,
        userId: notifyUserId,
        type: 'match',
        title: `Potential Match Found! (${top.score}%)`,
        message: `Potential Match Found! "${newItem.itemName}" has a ${top.score}% similarity with "${counterpart?.itemName || 'a reported item'}" near ${newItem.location}. Verify ownership to continue.`,
        matchId: top.id,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);
      showToast(`AI found a ${top.score}% match! Check notifications or Match Comparison.`);
    } else {
      showToast(`${type === 'lost' ? 'Lost' : 'Found'} item reported & indexed by FindIt AI.`);
    }

    return { newItem, topMatch: pipelineResult.topMatch };
  };

  // Run Global AI Matching manually
  const triggerGlobalMatching = async () => {
    const latestMatches = runGlobalMatching(items);
    setMatches(latestMatches);
    if (items.length > 0) {
      await executeAgentPipeline(items[0], items);
    }
    showToast(`AI Matching complete: ${latestMatches.length} potential matches ranked.`);
    return latestMatches;
  };

  // Submit Ownership Verification Claim
  const submitClaim = ({ matchId, lostItemId, foundItemId, answers, notes }) => {
    const activeUser = currentUser || users[0];
    const newClaim = {
      id: `claim-${Date.now()}`,
      matchId,
      lostItemId,
      foundItemId,
      claimantId: activeUser.id,
      claimantName: activeUser.name,
      answers, // Kept private: only visible to claimant & admin
      notes: notes || '',
      status: 'pending',
      recoveryStatus: 'verification_pending',
      createdAt: new Date().toISOString(),
    };

    setClaims((prev) => [newClaim, ...prev]);

    if (backendStatus.online && backendStatus.dbConnected) {
      createClaimApi(newClaim).catch(() => {});
    }

    const lostItem = items.find((i) => i.id === lostItemId);
    const notif = {
      id: `notif-${Date.now()}`,
      userId: activeUser.id,
      type: 'claim',
      title: 'Ownership Verification Submitted',
      message: `Your private verification answers for "${lostItem?.itemName || 'item'}" have been securely submitted for admin review.`,
      matchId,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
    showToast('Verification submitted securely! Admin will review your claim.');
    return newClaim;
  };

  // Admin: Approve or Reject Claim, or Update Recovery Status
  const reviewClaim = (claimId, decision, recoveryStatus) => {
    if (!currentUser || currentUser.role !== 'admin') {
      showToast('Admin access required to review claims.', 'error');
      return;
    }

    if (backendStatus.online && backendStatus.dbConnected) {
      reviewClaimApi(claimId, decision, recoveryStatus).catch(() => {});
    }

    let targetClaim = null;
    setClaims((prev) =>
      prev.map((c) => {
        if (c.id !== claimId) return c;
        targetClaim = {
          ...c,
          status: decision,
          recoveryStatus:
            recoveryStatus || (decision === 'approved' ? 'ready_for_pickup' : 'rejected'),
          reviewedAt: new Date().toISOString(),
        };
        return targetClaim;
      })
    );

    if (targetClaim) {
      const lostItem = items.find((i) => i.id === targetClaim.lostItemId);
      if (recoveryStatus === 'recovered' || decision === 'approved') {
        const nextStatus = recoveryStatus === 'recovered' ? 'recovered' : 'matched';
        setItems((prev) =>
          prev.map((item) =>
            item.id === targetClaim.lostItemId || item.id === targetClaim.foundItemId
              ? { ...item, status: nextStatus }
              : item
          )
        );
      }

      const notif = {
        id: `notif-${Date.now()}`,
        userId: targetClaim.claimantId,
        type: recoveryStatus === 'recovered' ? 'recovery' : 'claim',
        title:
          recoveryStatus === 'recovered'
            ? 'Item Successfully Recovered!'
            : decision === 'approved'
            ? 'Ownership Claim Approved!'
            : 'Ownership Claim Rejected',
        message:
          recoveryStatus === 'recovered'
            ? `"${lostItem?.itemName || 'Your item'}" has been marked as Recovered.`
            : decision === 'approved'
            ? `Your ownership claim for "${lostItem?.itemName || 'your item'}" was approved! Coordinate pickup at Campus Security Desk.`
            : `Your claim for "${lostItem?.itemName || 'the item'}" could not be verified.`,
        matchId: targetClaim.matchId,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [notif, ...prev]);
      showToast(`Claim ${recoveryStatus === 'recovered' ? 'marked recovered' : decision}.`);
    }
  };

  // Notifications
  const markNotificationRead = (notifId) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
    if (backendStatus.online && backendStatus.dbConnected) {
      markNotificationReadApi(notifId).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (backendStatus.online && backendStatus.dbConnected) {
      markAllNotificationsReadApi().catch(() => {});
    }
  };

  // Demo Data Controls
  const loadDemoData = () => {
    setItems(INITIAL_ITEMS);
    setClaims(INITIAL_CLAIMS);
    setNotifications(INITIAL_NOTIFICATIONS);
    const computed = runGlobalMatching(INITIAL_ITEMS);
    setMatches(computed);
    if (backendStatus.online && backendStatus.dbConnected) {
      seedItemsApi(INITIAL_ITEMS, true).catch(() => {});
    }
    showToast('Loaded realistic demo dataset & computed AI matches!');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(INITIAL_USERS);
    setItems(INITIAL_ITEMS);
    setClaims(INITIAL_CLAIMS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setMatches(runGlobalMatching(INITIAL_ITEMS));
    showToast('Demo data reset to clean initial state.', 'info');
  };

  const openMatchComparison = (matchId) => {
    setSelectedMatchId(matchId);
    setActivePage('match-comparison');
  };

  const stats = useMemo(() => {
    const totalLost = items.filter((i) => i.type === 'lost').length;
    const totalFound = items.filter((i) => i.type === 'found').length;
    const recovered = items.filter((i) => i.status === 'recovered').length / 2;
    const recoveredCount = Math.max(
      claims.filter((c) => c.recoveryStatus === 'recovered').length,
      Math.floor(recovered)
    );
    const activeMatches = matches.filter((m) => m.score >= 65).length;
    const pendingClaims = claims.filter((c) => c.status === 'pending').length;

    return {
      totalUsers: users.length,
      totalLost,
      totalFound,
      recoveredCount,
      activeMatches,
      pendingClaims,
    };
  }, [items, matches, claims, users]);

  const unreadNotifications = useMemo(() => {
    if (!currentUser) return notifications.filter((n) => !n.read);
    return notifications.filter(
      (n) => !n.read && (n.userId === currentUser.id || currentUser.role === 'admin')
    );
  }, [notifications, currentUser]);

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        items,
        matches,
        claims,
        notifications,
        unreadNotifications,
        stats,
        activePage,
        setActivePage,
        selectedMatchId,
        setSelectedMatchId,
        openMatchComparison,
        toast,
        showToast,
        backendStatus,
        geminiApiKey,
        setGeminiApiKey,
        agentState,
        executeAgentPipeline,
        login,
        quickLogin,
        register,
        logout,
        submitItemReport,
        triggerGlobalMatching,
        submitClaim,
        reviewClaim,
        markNotificationRead,
        markAllNotificationsRead,
        loadDemoData,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
