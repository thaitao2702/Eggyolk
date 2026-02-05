export enum Problem {
  Accident = "0",
  Damaged = "1",
  LostItem = "2",
  Other = "3",
}

export enum Priority {
  Low = "1",
  Medium = "2",
  High = "3",
  Extreme = "4",
}

export enum ProblemStatus {
  waiting = 0,
  processing = 1,
  done = 2,
  cancel = 3,
  all = -1,
}