import { initializeApp, getApps, FirebaseApp } from "firebase/app"
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Firestore,
  Timestamp,
  writeBatch,
  getDocs,
} from "firebase/firestore"
import { Player, GameScore } from "./types"

// ─────────────────────────────────────────────
// Firebase config — pulled from env vars
// Copy .env.local.example → .env.local and fill in your values
// ─────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const FIREBASE_REQUIRED_KEYS: Array<keyof typeof firebaseConfig> = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId",
]

export const isFirebaseConfigured = () =>
  FIREBASE_REQUIRED_KEYS.every((key) => !!firebaseConfig[key])

function missingFirebaseKeys(): string[] {
  return FIREBASE_REQUIRED_KEYS.filter((key) => !firebaseConfig[key])
}

async function withTimeout<T>(promise: Promise<T>, ms: number, operation: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`${operation} timed out after ${ms / 1000}s. Check Firebase connectivity and Firestore rules.`))
      }, ms)
    })
    return await Promise.race([promise, timeoutPromise])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

let app: FirebaseApp | null   = null
let db: Firestore | null      = null

function getDb(): Firestore {
  if (!isFirebaseConfigured()) {
    const missing = missingFirebaseKeys().join(", ")
    throw new Error(`Firebase not fully configured. Missing: ${missing}`)
  }
  if (!app) app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  if (!db) db = getFirestore(app)
  return db
}

const COLLECTION = "players"

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
export function calcTotal(scores: GameScore): number {
  return scores.gcpMatch + scores.notARobot + scores.passwordGame
}

// ─────────────────────────────────────────────
// CRUD
// ─────────────────────────────────────────────
export async function upsertPlayer(player: Player): Promise<void> {
  const firestore = getDb()
  await withTimeout(
    setDoc(doc(firestore, COLLECTION, player.id), {
      ...player,
      updatedAt: Timestamp.now().toMillis(),
    }),
    15000,
    "Saving player"
  )
}

export async function removePlayer(id: string): Promise<void> {
  const firestore = getDb()
  await withTimeout(deleteDoc(doc(firestore, COLLECTION, id)), 15000, "Deleting player")
}

export async function resetAllPlayers(): Promise<void> {
  const firestore = getDb()
  const snap      = await withTimeout(getDocs(collection(firestore, COLLECTION)), 15000, "Loading players for reset")
  const batch     = writeBatch(firestore)
  snap.docs.forEach((d) => batch.delete(d.ref))
  await withTimeout(batch.commit(), 15000, "Resetting players")
}

// ─────────────────────────────────────────────
// Real-time listener
// ─────────────────────────────────────────────
export function subscribeToPlayers(
  cb: (players: Player[]) => void
): () => void {
  const firestore = getDb()
  const q         = query(collection(firestore, COLLECTION), orderBy("total", "desc"))
  return onSnapshot(q, (snap) => {
    const players: Player[] = snap.docs.map((d) => d.data() as Player)
    cb(players)
  }, (err) => {
    console.error("Realtime listener failed:", err)
  })
}
