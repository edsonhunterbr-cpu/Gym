import { UserProfile, BodyMeasurement } from '../types/gym';
import { WhatsAppConfig } from '../utils/whatsapp';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  whatsapp?: string;
  weightKg: number;
  targetWeightKg: number;
  heightCm: number;
  goal: string;
  createdAt: string;
}

interface StoredUserRecord extends AuthUser {
  passwordHash: string;
}

const USERS_STORAGE_KEY = 'gym_auth_users_v1';
const SESSION_STORAGE_KEY = 'gym_auth_session_v1';

/**
 * Gera chave de armazenamento isolada por usuário no localStorage
 */
export function getUserStorageKey(userId: string, baseKey: string): string {
  return `gym_u_${userId}_${baseKey}`;
}

/**
 * Gera hash SHA-256 da senha usando Web Crypto API
 */
export async function hashPassword(password: string): Promise<string> {
  const normalized = password.trim();
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`gym_salt_v1_${normalized}`);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash << 5) - hash + normalized.charCodeAt(i);
    hash |= 0;
  }
  return `fallback_${Math.abs(hash)}`;
}

function getStoredUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users: StoredUserRecord[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

/**
 * Retorna o usuário logado na sessão atual (ou null se deslogado)
 */
export function getCurrentSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/**
 * Salva o usuário na sessão ativa e sincroniza com a lista de contas
 */
export function setCurrentSessionUser(user: AuthUser | null): void {
  if (!user) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));

  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.id === user.id);
  if (idx !== -1) {
    users[idx] = {
      ...users[idx],
      name: user.name,
      weightKg: user.weightKg,
      targetWeightKg: user.targetWeightKg,
      heightCm: user.heightCm,
      goal: user.goal,
      whatsapp: user.whatsapp,
    };
    saveStoredUsers(users);
  }
}

/**
 * Cadastra um novo usuário, grava os dados iniciais no namespace dele e inicia a sessão
 */
export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  whatsapp?: string;
  weightKg?: number;
  targetWeightKg?: number;
  heightCm?: number;
  goal?: string;
}): Promise<AuthUser> {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();

  if (!cleanName) {
    throw new Error('Informe seu nome.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Informe um e-mail válido.');
  }
  if (!input.password || input.password.trim().length < 4) {
    throw new Error('A senha deve ter pelo menos 4 caracteres.');
  }

  const users = getStoredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('Já existe uma conta cadastrada com este e-mail.');
  }

  const passwordHash = await hashPassword(input.password);
  const weight =
    typeof input.weightKg === 'number' && !Number.isNaN(input.weightKg) && input.weightKg > 0
      ? input.weightKg
      : 75;
  const targetWeight =
    typeof input.targetWeightKg === 'number' &&
    !Number.isNaN(input.targetWeightKg) &&
    input.targetWeightKg > 0
      ? input.targetWeightKg
      : weight + 4;
  const height =
    typeof input.heightCm === 'number' && !Number.isNaN(input.heightCm) && input.heightCm > 0
      ? input.heightCm
      : 175;
  const userGoal = input.goal || 'Hipertrofia';
  const cleanWhatsapp = input.whatsapp?.trim() || '';

  const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const newUserRecord: StoredUserRecord = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    whatsapp: cleanWhatsapp,
    weightKg: weight,
    targetWeightKg: targetWeight,
    heightCm: height,
    goal: userGoal,
    createdAt: new Date().toISOString(),
    passwordHash,
  };

  // Inicializa imediatamente os dados de perfil, medidas e WhatsApp no localStorage deste usuário
  const initialProfile: UserProfile = {
    name: cleanName,
    weightKg: weight,
    targetWeightKg: targetWeight,
    heightCm: height,
    goal: userGoal,
  };
  localStorage.setItem(
    getUserStorageKey(userId, 'profile'),
    JSON.stringify(initialProfile)
  );

  const initialWaConfig: WhatsAppConfig = {
    phoneNumber: cleanWhatsapp,
    scheduledHour: 7,
    scheduledMinute: 0,
    autoSendEnabled: true,
  };
  localStorage.setItem(
    getUserStorageKey(userId, 'whatsapp'),
    JSON.stringify(initialWaConfig)
  );

  const initialMeasurements: BodyMeasurement[] = [
    {
      id: `m-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      weightKg: weight,
    },
  ];
  localStorage.setItem(
    getUserStorageKey(userId, 'measurements'),
    JSON.stringify(initialMeasurements)
  );

  users.push(newUserRecord);
  saveStoredUsers(users);

  const { passwordHash: _, ...sessionUser } = newUserRecord;
  setCurrentSessionUser(sessionUser);
  return sessionUser;
}

/**
 * Autentica um usuário existente com e-mail e senha
 */
export async function loginUser(
  email: string,
  password: string
): Promise<AuthUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Informe seu e-mail.');
  }
  if (!password) {
    throw new Error('Informe sua senha.');
  }

  const users = getStoredUsers();
  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found) {
    throw new Error('Conta não encontrada. Verifique o e-mail ou crie uma conta.');
  }

  const inputHash = await hashPassword(password);
  if (found.passwordHash !== inputHash) {
    throw new Error('Senha incorreta.');
  }

  const { passwordHash: _, ...sessionUser } = found;
  setCurrentSessionUser(sessionUser);
  return sessionUser;
}

/**
 * Permite entrar rapidamente como visitante
 */
export function loginAsGuest(customName = 'Visitante'): AuthUser {
  const guestUser: AuthUser = {
    id: 'guest_local',
    name: customName,
    email: 'visitante@local',
    weightKg: 75,
    targetWeightKg: 80,
    heightCm: 175,
    goal: 'Hipertrofia',
    createdAt: new Date().toISOString(),
  };
  setCurrentSessionUser(guestUser);
  return guestUser;
}

/**
 * Encerra a sessão atual
 */
export function logoutUser(): void {
  setCurrentSessionUser(null);
}
