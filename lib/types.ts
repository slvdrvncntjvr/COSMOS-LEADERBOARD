export interface GameScore {
  gcpMatch:     number
  notARobot:    number
  passwordGame: number
}

export interface Player {
  id:        string
  name:      string
  scores:    GameScore
  total:     number
  createdAt: number
  updatedAt: number
}

export type GameKey = keyof GameScore

export type Tab = "overall" | GameKey

export interface RankedPlayer extends Player {
  rank: number
}
