import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ScamAnalysisResult,
  ScanRecord,
  ScanType,
  SupportedLanguage,
  UserProfile,
} from '../types/scamShield';

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function makeClientId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function redactSensitiveInput(text: string): string {
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[CARD_REDACTED]')
    .replace(/\b\d{12}\b/g, '[ID_REDACTED]')
    .replace(/(otp|pin|cvv|password)\s*[:=\-]?\s*[a-zA-Z0-9]{3,12}/gi, '$1: [REDACTED]')
    .trim()
    .slice(0, 290);
}

export async function checkIsAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (user.email === 'shaikmullasadik01@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const fallback: UserProfile = {
    uid: user.uid,
    displayName: (user.displayName || user.email?.split('@')[0] || 'Shield User').slice(0, 100),
    email: user.email || undefined,
    preferredLanguage: 'English',
    theme: 'dark',
    saveHistoryConsent: true,
    redactSensitiveBeforeSave: true,
    role: user.email === 'shaikmullasadik01@gmail.com' && user.emailVerified ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!user.emailVerified) {
    return fallback;
  }

  const userPath = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const role: 'user' | 'admin' =
        user.email === 'shaikmullasadik01@gmail.com' ? 'admin' : 'user';
      await setDoc(userRef, {
        uid: user.uid,
        displayName: fallback.displayName,
        preferredLanguage: 'English',
        theme: 'dark',
        saveHistoryConsent: true,
        redactSensitiveBeforeSave: true,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (user.email) {
        const privatePath = `users/${user.uid}/private/info`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
            uid: user.uid,
            email: user.email.slice(0, 254),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, privatePath);
        }
      }

      return { ...fallback, role };
    }

    const data = snap.data();
    return {
      uid: user.uid,
      displayName: String(data.displayName || fallback.displayName),
      email: user.email || undefined,
      preferredLanguage: (data.preferredLanguage as SupportedLanguage) || 'English',
      theme: data.theme === 'light' ? 'light' : 'dark',
      saveHistoryConsent: Boolean(data.saveHistoryConsent ?? true),
      redactSensitiveBeforeSave: Boolean(data.redactSensitiveBeforeSave ?? true),
      role: data.role === 'admin' ? 'admin' : 'user',
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}

export async function updateUserPreferences(
  user: User,
  updates: Partial<
    Pick<
      UserProfile,
      'displayName' | 'preferredLanguage' | 'theme' | 'saveHistoryConsent' | 'redactSensitiveBeforeSave'
    >
  >
): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };

  if (typeof updates.displayName === 'string' && updates.displayName.trim()) {
    payload.displayName = updates.displayName.trim().slice(0, 100);
  }
  if (updates.preferredLanguage) {
    payload.preferredLanguage = updates.preferredLanguage;
  }
  if (updates.theme) {
    payload.theme = updates.theme;
  }
  if (typeof updates.saveHistoryConsent === 'boolean') {
    payload.saveHistoryConsent = updates.saveHistoryConsent;
  }
  if (typeof updates.redactSensitiveBeforeSave === 'boolean') {
    payload.redactSensitiveBeforeSave = updates.redactSensitiveBeforeSave;
  }

  try {
    await updateDoc(doc(db, 'users', user.uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function writeAuditLog(
  user: User,
  action: string,
  resourceType: string
): Promise<void> {
  if (!user.emailVerified) return;
  const logId = makeClientId('audit');
  const logPath = `audit_logs/${logId}`;
  try {
    await setDoc(doc(db, 'audit_logs', logId), {
      logId,
      userId: user.uid,
      action: action.slice(0, 64),
      resourceType: resourceType.slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, logPath);
  }
}

export async function saveScanRecordToCloud(params: {
  user: User;
  scanType: ScanType;
  language: SupportedLanguage;
  rawInput: string;
  analysis: ScamAnalysisResult;
  redactSensitive: boolean;
}): Promise<ScanRecord> {
  const { user, scanType, language, rawInput, analysis, redactSensitive } = params;
  const scanId = makeClientId('scan');
  const preview = redactSensitive
    ? redactSensitiveInput(rawInput)
    : rawInput.trim().slice(0, 290);

  const boundedRedFlags = (analysis.red_flags || []).slice(0, 10).map((rf) => ({
    signal: String(rf.signal || '').slice(0, 120),
    evidence: String(rf.evidence || '').slice(0, 260),
    explanation: String(rf.explanation || '').slice(0, 380),
  }));

  const boundedConsequences = (analysis.potential_consequences || [])
    .slice(0, 8)
    .map((c) => String(c).slice(0, 380));

  const boundedActions = (analysis.recommended_actions || [])
    .slice(0, 8)
    .map((a) => String(a).slice(0, 380));

  const boundedIndiaFlags = (analysis.india_context_flags || [])
    .slice(0, 8)
    .map((f) => String(f).slice(0, 380));

  const urlSummary = analysis.url_inspection
    ? `${analysis.url_inspection.hostname} · HTTPS:${analysis.url_inspection.isHttps ? 'Yes' : 'No'} · Probe:${analysis.url_inspection.reachabilityStatus} · SafeBrowsing:${analysis.url_inspection.safeBrowsingStatus}`.slice(0, 580)
    : undefined;

  const localRecord: ScanRecord = {
    scanId,
    userId: user.uid,
    scanType,
    language,
    inputPreview: preview || '(empty preview)',
    riskScore: analysis.risk_score,
    riskLevel: analysis.risk_level,
    confidence: analysis.confidence,
    threatCategory: analysis.threat_category.slice(0, 64),
    summary: analysis.summary.slice(0, 990),
    redFlags: boundedRedFlags,
    potentialConsequences: boundedConsequences,
    recommendedActions: boundedActions,
    verificationRequired: analysis.verification_required,
    uncertaintyNote: analysis.uncertainty_note.slice(0, 490),
    indiaContextFlags: boundedIndiaFlags,
    urlInspectionSummary: urlSummary,
    createdAt: new Date().toISOString(),
    source: 'session',
  };

  if (!user.emailVerified) {
    return localRecord;
  }

  const scanPath = `scans/${scanId}`;
  try {
    const docPayload: Record<string, unknown> = {
      scanId,
      userId: user.uid,
      scanType,
      language,
      inputPreview: localRecord.inputPreview,
      riskScore: localRecord.riskScore,
      riskLevel: localRecord.riskLevel,
      confidence: localRecord.confidence,
      threatCategory: localRecord.threatCategory,
      summary: localRecord.summary,
      redFlags: boundedRedFlags,
      potentialConsequences: boundedConsequences,
      recommendedActions: boundedActions,
      verificationRequired: localRecord.verificationRequired,
      uncertaintyNote: localRecord.uncertaintyNote,
      indiaContextFlags: boundedIndiaFlags,
      createdAt: serverTimestamp(),
    };
    if (urlSummary) {
      docPayload.urlInspectionSummary = urlSummary;
    }

    await setDoc(doc(db, 'scans', scanId), docPayload);

    // Also record privacy-safe anonymized threat telemetry (no message text)
    const eventId = makeClientId('evt');
    await setDoc(doc(db, 'threat_telemetry', eventId), {
      eventId,
      userId: user.uid,
      scanType,
      riskScore: localRecord.riskScore,
      riskLevel: localRecord.riskLevel,
      threatCategory: localRecord.threatCategory,
      language,
      createdAt: serverTimestamp(),
    });

    await writeAuditLog(user, 'SCAN_SAVED', `SCAN_${scanType}`);

    return { ...localRecord, source: 'cloud' };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, scanPath);
  }
}

export async function fetchUserScanHistory(uid: string): Promise<ScanRecord[]> {
  const path = 'scans';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snapshot = await getDocs(q);
    const items: ScanRecord[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        scanId: String(data.scanId || d.id),
        userId: String(data.userId),
        scanType: data.scanType as ScanType,
        language: (data.language as SupportedLanguage) || 'English',
        inputPreview: String(data.inputPreview || ''),
        riskScore: Number(data.riskScore || 0),
        riskLevel: data.riskLevel,
        confidence: data.confidence,
        threatCategory: String(data.threatCategory || 'UNKNOWN'),
        summary: String(data.summary || ''),
        redFlags: Array.isArray(data.redFlags) ? data.redFlags : [],
        potentialConsequences: Array.isArray(data.potentialConsequences) ? data.potentialConsequences : [],
        recommendedActions: Array.isArray(data.recommendedActions) ? data.recommendedActions : [],
        verificationRequired: Boolean(data.verificationRequired),
        uncertaintyNote: String(data.uncertaintyNote || ''),
        indiaContextFlags: Array.isArray(data.indiaContextFlags) ? data.indiaContextFlags : [],
        urlInspectionSummary: data.urlInspectionSummary ? String(data.urlInspectionSummary) : undefined,
        createdAt: toIsoString(data.createdAt),
        source: 'cloud',
      };
    });
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteCloudScan(user: User, scanId: string): Promise<void> {
  const scanPath = `scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'scans', scanId));
    await writeAuditLog(user, 'SCAN_DELETED', 'SCAN_RECORD');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, scanPath);
  }
}

export async function deleteAllCloudScans(user: User, scanIds: string[]): Promise<void> {
  if (!user.emailVerified || scanIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of scanIds.slice(0, 400)) {
      batch.delete(doc(db, 'scans', id));
    }
    await batch.commit();
    await writeAuditLog(user, 'ALL_SCANS_PURGED', 'SCAN_HISTORY');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'scans');
  }
}

export async function deleteUserFirestoreData(user: User): Promise<void> {
  if (!user.emailVerified) return;
  try {
    const userScans = await fetchUserScanHistory(user.uid);
    if (userScans.length > 0) {
      await deleteAllCloudScans(
        user,
        userScans.map((s) => s.scanId)
      );
    }
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'private', 'info'));
    } catch {
      // Ignore if private doc does not exist
    }
    await deleteDoc(doc(db, 'users', user.uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}`);
  }
}

export async function fetchUserAuditLogs(uid: string): Promise<
  Array<{ logId: string; action: string; resourceType: string; createdAt: string }>
> {
  const path = 'audit_logs';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          logId: String(data.logId || d.id),
          action: String(data.action || ''),
          resourceType: String(data.resourceType || ''),
          createdAt: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export interface AdminTelemetrySummary {
  totalUsers: number;
  usersList: Array<{ uid: string; displayName: string; role: string; preferredLanguage: string; saveHistoryConsent: boolean }>;
  telemetryEvents: Array<{
    eventId: string;
    scanType: ScanType;
    riskScore: number;
    riskLevel: string;
    threatCategory: string;
    language: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    logId: string;
    userId: string;
    action: string;
    resourceType: string;
    createdAt: string;
  }>;
}

export async function fetchAdminAnalytics(): Promise<AdminTelemetrySummary> {
  try {
    const [usersSnap, telemetrySnap, auditSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'threat_telemetry'), limit(200))),
      getDocs(query(collection(db, 'audit_logs'), limit(50))),
    ]);

    const usersList = usersSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'User'),
        role: String(data.role || 'user'),
        preferredLanguage: String(data.preferredLanguage || 'English'),
        saveHistoryConsent: Boolean(data.saveHistoryConsent),
      };
    });

    const telemetryEvents = telemetrySnap.docs
      .map((d) => {
        const data = d.data();
        return {
          eventId: String(data.eventId || d.id),
          scanType: data.scanType as ScanType,
          riskScore: Number(data.riskScore || 0),
          riskLevel: String(data.riskLevel || 'LOW'),
          threatCategory: String(data.threatCategory || 'UNKNOWN'),
          language: String(data.language || 'English'),
          createdAt: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const auditLogs = auditSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          logId: String(data.logId || d.id),
          userId: String(data.userId || ''),
          action: String(data.action || ''),
          resourceType: String(data.resourceType || ''),
          createdAt: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      totalUsers: usersList.length,
      usersList,
      telemetryEvents,
      auditLogs,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'threat_telemetry');
  }
}
