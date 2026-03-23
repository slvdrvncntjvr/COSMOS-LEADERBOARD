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

export const isFirebaseConfigured = () =>
  !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

let app: FirebaseApp | null   = null
let db: Firestore | null      = null

function getDb(): Firestore {
  if (!isFirebaseConfigured()) throw new Error("Firebase not configured")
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
  await setDoc(doc(firestore, COLLECTION, player.id), {
    ...player,
    updatedAt: Timestamp.now().toMillis(),
  })
}

export async function removePlayer(id: string): Promise<void> {
  const firestore = getDb()
  await deleteDoc(doc(firestore, COLLECTION, id))
}

export async function resetAllPlayers(): Promise<void> {
  const firestore = getDb()
  const snap      = await getDocs(collection(firestore, COLLECTION))
  const batch     = writeBatch(firestore)
  snap.docs.forEach((d) => batch.delete(d.ref))
  await batch.commit()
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
  })
}
