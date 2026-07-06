/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  CITIZEN = "CITIZEN",
  ADMIN = "ADMIN"
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  wardNumber: string;
  role: UserRole;
  points: number;
  level: string; // Bronze, Silver, Gold, Platinum, Eco Champion
  badges: string[]; // Recycler, Educator, Reporter, Green Hero, Community Leader
  co2Saved: number; // in kg
}

export interface PointTransaction {
  id: string;
  userId: string;
  type: string; // "segregation" | "quiz" | "deposit" | "report" | "marketplace" | "bonus"
  points: number; // positive or negative
  description: string;
  date: string;
}

export interface IllegalDumpingReport {
  id: string;
  userId: string;
  username: string;
  imageUrl: string;
  description: string;
  location: string;
  wasteType: string;
  severity: "Small" | "Medium" | "Large" | "Hazardous";
  status: "Pending" | "Approved" | "Rejected";
  aiConfidence: number; // 0-100
  aiPriority: "Low" | "Medium" | "High" | "Critical";
  date: string;
  pointsAwarded: number;
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  price: number; // in Rupees
  pointsCost: number;
  imageUrl: string;
  description: string;
  stock: number;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  pointsSpent: number;
  cashSpent: number;
  status: "Pending" | "Delivered";
  date: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number; // index of the correct option (0-3)
}

export interface Quiz {
  id: string;
  moduleId: string;
  questions: QuizQuestion[];
}

export interface LearningModule {
  id: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string; // e.g., "10 mins"
  description: string;
  thumbnailUrl: string;
  rewardPoints: number;
  completed?: boolean;
}

export interface Facility {
  id: string;
  name: string;
  type: "Recycling" | "E-Waste" | "Compost";
  distance: string; // e.g., "1.2 km"
  status: "Open" | "Closed";
  description: string;
  coordinates: { x: number; y: number }; // Relative coordinates on our premium vector map (0-100)
  address: string;
}

export interface WasteTruck {
  id: string;
  code: string;
  driverName: string;
  phone: string;
  currentZone: string;
  nextZone: string;
  status: "En Route" | "Collecting" | "Completed" | "Delayed";
  eta: string;
  completedStops: number;
  totalStops: number;
  coordinates: { x: number; y: number }; // Relative coordinates on our premium vector map (0-100)
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  text: string;
  type: "success" | "info" | "warning";
  date: string;
  read: boolean;
}
