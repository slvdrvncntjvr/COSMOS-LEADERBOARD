import { GameKey } from "./types"

export const GAMES: { key: GameKey; label: string; tag: string; color: string; icon: string; description: string }[] = [
  {
    key:         "gcpMatch",
    label:       "GCP Memory Match",
    tag:         "CLOUD",
    color:       "#4285F4",
    icon:        "☁️",
    description: "Match GCP service icons with their descriptions",
  },
  {
    key:         "notARobot",
    label:       "Not a Robot",
    tag:         "CYBERSEC",
    color:       "#EA4335",
    icon:        "🤖",
    description: "Complete CAPTCHA challenges before time runs out",
  },
  {
    key:         "passwordGame",
    label:       "Password Power-Up",
    tag:         "CYBERSEC",
    color:       "#34A853",
    icon:        "🔐",
    description: "Build the most unhackable password you can",
  },
]

export const GDG_COLORS = {
  blue:   "#4285F4",
  red:    "#EA4335",
  yellow: "#FBBC04",
  green:  "#34A853",
}

export const SCORING = {
  complete:   5,
  incomplete: 1,
}

export const MAX_SCORE_PER_GAME = 15 // e.g. 3 complete = 15 pts
export const TIMER_SECONDS      = 60
