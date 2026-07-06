/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  User, 
  UserRole, 
  PointTransaction, 
  IllegalDumpingReport, 
  MarketplaceProduct, 
  Order, 
  LearningModule, 
  Facility, 
  WasteTruck, 
  AppNotification, 
  Quiz 
} from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini client if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Gemini client:", error);
  }
} else {
  console.log("Gemini API Key missing, running on simulated AI Validation.");
}

// Enable JSON parser and URL encoding
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --- MOCK DATABASE STATE ---
// We initialize a highly structured, stateful in-memory database seeded with realistic values
let users: User[] = [
  {
    id: "user-1",
    fullName: "Karan Johar",
    email: "citizen@ecoclean.gov",
    phone: "9876543210",
    address: "Block C-12, Sector 5, Ward 4",
    wardNumber: "Ward 4",
    role: UserRole.CITIZEN,
    points: 750,
    level: "Silver Elite",
    badges: ["Recycler", "Educator"],
    co2Saved: 34.5
  },
  {
    id: "user-admin",
    fullName: "Commissioner Sharma",
    email: "admin@ecoclean.gov",
    phone: "9999999999",
    address: "Municipal HQ, Ward 1",
    wardNumber: "Ward 1",
    role: UserRole.ADMIN,
    points: 0,
    level: "Eco Champion",
    badges: ["Community Leader", "Green Hero"],
    co2Saved: 0
  }
];

// Plain text passwords (for demo ease/security limits inside sandboxed server)
const passwords: Record<string, string> = {
  "citizen@ecoclean.gov": "password",
  "admin@ecoclean.gov": "password"
};

// Sessions mapping: token -> user. Simple session mechanism.
const activeSessions: Record<string, User> = {};

let pointTransactions: PointTransaction[] = [
  {
    id: "tx-1",
    userId: "user-1",
    type: "segregation",
    points: 150,
    description: "Verified proper Segregation of wet/dry waste",
    date: "2026-06-28T14:30:00Z"
  },
  {
    id: "tx-2",
    userId: "user-1",
    type: "quiz",
    points: 50,
    description: "Completed module quiz: Art of Segregation",
    date: "2026-06-29T10:15:00Z"
  },
  {
    id: "tx-3",
    userId: "user-1",
    type: "deposit",
    points: 100,
    description: "Plastic bottle deposit at Elite Recycling Hub",
    date: "2026-07-01T16:45:00Z"
  },
  {
    id: "tx-4",
    userId: "user-1",
    type: "report",
    points: 250,
    description: "Illegal dumping report approved with verified cleanups",
    date: "2026-07-03T11:00:00Z"
  }
];

let reports: IllegalDumpingReport[] = [
  {
    id: "rep-1",
    userId: "user-1",
    username: "Karan Johar",
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600",
    description: "Large heap of construction debris and mixed plastic bags blocking the sidewalk near Sector 5 Public Park.",
    location: "Sidewalk near Sector 5 Public Park",
    wasteType: "Construction & Plastics",
    severity: "Large",
    status: "Approved",
    aiConfidence: 94,
    aiPriority: "High",
    date: "2026-07-03T09:15:00Z",
    pointsAwarded: 250
  },
  {
    id: "rep-2",
    userId: "user-1",
    username: "Karan Johar",
    imageUrl: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=600",
    description: "Discarded computer monitors and copper wiring dumped behind the community market complex.",
    location: "Behind Community Market Complex",
    wasteType: "E-Waste",
    severity: "Medium",
    status: "Pending",
    aiConfidence: 89,
    aiPriority: "Medium",
    date: "2026-07-05T15:30:00Z",
    pointsAwarded: 0
  }
];

let marketplaceProducts: MarketplaceProduct[] = [
  {
    id: "prod-1",
    name: "Triple Sort Recycling Bin",
    price: 2899,
    pointsCost: 450,
    imageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=500",
    description: "Premium ergonomic triple bin system for segregation of Wet, Dry, and Hazardous wastes, fits perfectly in home kitchens.",
    stock: 24
  },
  {
    id: "prod-2",
    name: "Organic Compost Starter Kit",
    price: 1150,
    pointsCost: 200,
    imageUrl: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=500",
    description: "Includes high-grade composting microbes, breathable soil aerator, and detailed guide to make fertile soil in 30 days.",
    stock: 15
  },
  {
    id: "prod-3",
    name: "Heavy Duty Jute Grocery Bags (Pack of 3)",
    price: 599,
    pointsCost: 100,
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=500",
    description: "100% natural, biodegradable jute bags with padded luxury cotton handles. Each bag supports up to 15 kg.",
    stock: 50
  },
  {
    id: "prod-4",
    name: "Rich Organic Potting Soil (5 kg)",
    price: 350,
    pointsCost: 50,
    imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=500",
    description: "Fortified with natural neem cake, coco peat, and organic vermicompost. Boosts flowering and green health.",
    stock: 40
  },
  {
    id: "prod-5",
    name: "Solar Powered Composting Bin",
    price: 4500,
    pointsCost: 800,
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=500",
    description: "Futuristic solar-heated composter. Accelerates thermal breakdown of organic matter through smart air-vent rotation.",
    stock: 8
  },
  {
    id: "prod-6",
    name: "Eco Copper Water Bottle (1 Litre)",
    price: 850,
    pointsCost: 150,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=500",
    description: "Seamless copper flask with natural antibacterial properties. Keeps drinking water fresh, alkaline, and pure.",
    stock: 32
  }
];

let orders: Order[] = [
  {
    id: "order-1",
    userId: "user-1",
    productId: "prod-3",
    productName: "Heavy Duty Jute Grocery Bags (Pack of 3)",
    pointsSpent: 100,
    cashSpent: 0,
    status: "Delivered",
    date: "2026-07-02T12:00:00Z"
  }
];

let learningModules: LearningModule[] = [
  {
    id: "mod-1",
    title: "Art of Segregation",
    difficulty: "Beginner",
    duration: "10 mins",
    description: "Learn the core guidelines of separating everyday garbage into Wet, Dry, and Domestic Hazardous categories to prevent landfill pileup.",
    thumbnailUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 50
  },
  {
    id: "mod-2",
    title: "Waste to Water Lifecycle",
    difficulty: "Intermediate",
    duration: "15 mins",
    description: "Discover how greywater and organic municipal runoff is filtered, treated, and recycled into park irrigation and civic reuse channels.",
    thumbnailUrl: "https://images.unsplash.com/photo-1548824226-f50f926ff5ba?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 100
  },
  {
    id: "mod-3",
    title: "E-Waste Safety Protocols",
    difficulty: "Advanced",
    duration: "20 mins",
    description: "Understand the heavy metals inside consumer electronics (lead, mercury, cadmium) and the safest municipal dropping channels.",
    thumbnailUrl: "https://images.unsplash.com/photo-1550009158-9ebf6d2d216c?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 200
  },
  {
    id: "mod-4",
    title: "Composting Basics at Home",
    difficulty: "Beginner",
    duration: "12 mins",
    description: "An easy starter guide to managing raw kitchen scraps, maintaining moisture, adding carbon browns, and creating fertile community loam.",
    thumbnailUrl: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 50
  },
  {
    id: "mod-5",
    title: "Understanding Circular Economy",
    difficulty: "Intermediate",
    duration: "18 mins",
    description: "Explore the global concepts of zero-waste product lifecycles, material repurposing, clean manufacturing, and citizen-led loops.",
    thumbnailUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 100
  },
  {
    id: "mod-6",
    title: "Plastic Recycling Systems",
    difficulty: "Beginner",
    duration: "8 mins",
    description: "Unravel plastic codes 1 to 7 (PETE, HDPE, PVC, LDPE, PP, PS) and which specific plastics are safely recycled by city systems.",
    thumbnailUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=500",
    rewardPoints: 50
  }
];

let quizzes: Quiz[] = [
  {
    id: "q-1",
    moduleId: "mod-1",
    questions: [
      {
        id: "q1_1",
        text: "Which of the following belongs strictly to the Wet/Organic waste bin?",
        options: ["Polystyrene meal tray", "Banana peels & vegetable scraps", "Used AA dry-cell battery", "Aluminum soda can"],
        correctAnswer: 1
      },
      {
        id: "q1_2",
        text: "What happens when dry recyclables are heavily contaminated with food oils?",
        options: ["They are cleaned automatically by wind", "They are rejected from sorting and sent to landfill", "They yield higher-quality recycled plastic", "They are converted directly into fertilizer"],
        correctAnswer: 1
      },
      {
        id: "q1_3",
        text: "Domestic Hazardous Waste includes which of the following?",
        options: ["Newspaper & cardboard", "Rotten apples", "Expired medicines and paint cans", "Cotton fabrics"],
        correctAnswer: 2
      },
      {
        id: "q1_4",
        text: "Why is segregation at source (in citizen homes) highly critical?",
        options: ["It reduces government vehicle fuel usage", "It prevents cross-contamination and enables clean recycling", "It increases garbage collector wages", "It completely eliminates the need for landfills"],
        correctAnswer: 1
      },
      {
        id: "q1_5",
        text: "What is the primary color code often used for Organic Wet waste in municipal models?",
        options: ["Blue", "Red", "Green", "Yellow"],
        correctAnswer: 2
      }
    ]
  },
  {
    id: "q-2",
    moduleId: "mod-2",
    questions: [
      {
        id: "q2_1",
        text: "What is categorized as 'Greywater' in municipal systems?",
        options: ["Water containing heavy chemical dyes", "Relatively clean waste water from showers, sinks, and washing machines", "Sewer water containing industrial chemical solvents", "Rainwater runoff from city roofs"],
        correctAnswer: 1
      },
      {
        id: "q2_2",
        text: "Which of these is NOT a stage in typical municipal sewage reclamation?",
        options: ["Sedimentation of solids", "Biological aeration and nitrification", "Chlorination or UV sterilization", "Thermonuclear fission"],
        correctAnswer: 3
      },
      {
        id: "q2_3",
        text: "How does proper organic waste segregation help protect local rivers and water tables?",
        options: ["It prevents toxic heavy metal leachates from seeping into soil and aquifers", "It prevents fish from eating dry paper", "It increases local seasonal rainfall", "It clears sand from rivers"],
        correctAnswer: 0
      },
      {
        id: "q2_4",
        text: "Reclaimed municipal greywater is typically used for:",
        options: ["Direct bottling for infant formula", "Park lawns, public landscaping, and fire hydrants", "High-pressure boiler water in electronic plants", "Surgical sanitation in city hospitals"],
        correctAnswer: 1
      },
      {
        id: "q2_5",
        text: "What does the term 'BOD' represent in water filtration quality metrics?",
        options: ["Battery Output Density", "Biological Oxygen Demand", "Bacterial Oxidation Division", "Basal Organism Deposit"],
        correctAnswer: 1
      }
    ]
  },
  {
    id: "q-3",
    moduleId: "mod-3",
    questions: [
      {
        id: "q3_1",
        text: "Why is dumping old smartphone lithium-ion batteries in standard garbage dangerous?",
        options: ["They attract wild rodents", "They pose high fire and explosion risks under truck compaction pressure", "They completely dissolve under rainwater", "They turn into solid sulfur"],
        correctAnswer: 1
      },
      {
        id: "q3_2",
        text: "Which toxic heavy metal is common in legacy computer CRT cathode tubes?",
        options: ["Titanium", "Barium", "Lead", "Magnesium"],
        correctAnswer: 2
      },
      {
        id: "q3_3",
        text: "What does 'E-Waste' stand for?",
        options: ["Efficient Waste", "Environmental Waste", "Electronic Waste", "External Waste"],
        correctAnswer: 2
      },
      {
        id: "q3_4",
        text: "What is the recommended method to dispose of broken televisions or laptops?",
        options: ["Dumping them in local compost yards", "Handing them to standard curbside organic sweepers", "Dropping them off at authorized regional E-Waste collection facilities", "Burying them in the household garden"],
        correctAnswer: 2
      },
      {
        id: "q3_5",
        text: "What precious metal is recovered in high concentration from recycled computer circuit boards?",
        options: ["Gold", "Uranium", "Zinc", "Iron"],
        correctAnswer: 0
      }
    ]
  },
  {
    id: "q-4",
    moduleId: "mod-4",
    questions: [
      {
        id: "q4_1",
        text: "In home composting, 'Browns' primarily supply which essential element?",
        options: ["Nitrogen", "Carbon", "Phosphorus", "Calcium"],
        correctAnswer: 1
      },
      {
        id: "q4_2",
        text: "Which of these is considered a 'Green' (Nitrogen-rich) material?",
        options: ["Dry maple leaves", "Shredded cardboard box margins", "Fresh vegetable trimmings and coffee grounds", "Pine needles"],
        correctAnswer: 2
      },
      {
        id: "q4_3",
        text: "Which food item should NOT go into a basic back-garden compost bin?",
        options: ["Potato peels", "Apple stems", "Meat scraps, dairy, and bones", "Loose tea leaves"],
        correctAnswer: 2
      },
      {
        id: "q4_4",
        text: "What is a common sign that a compost pile lacks adequate oxygen?",
        options: ["It smells like sweet rain", "It develops a strong, putrid foul odor and turns anaerobic", "It cools down to freezing temperatures", "It glows in the dark"],
        correctAnswer: 1
      },
      {
        id: "q4_5",
        text: "How long does it typically take for standard home composting systems to yield rich soil compost?",
        options: ["24 to 48 hours", "1 to 3 months depending on care & heat", "3 to 5 years", "Exactly 10 days"],
        correctAnswer: 1
      }
    ]
  },
  {
    id: "q-5",
    moduleId: "mod-5",
    questions: [
      {
        id: "q5_1",
        text: "What is the core philosophy of a 'Circular Economy' model?",
        options: ["Transporting trash in circular trucks", "Designing out waste and keeping materials in productive use", "Selling recycled plastic in ring-shaped molds", "Exporting waste to circle-shaped island nations"],
        correctAnswer: 1
      },
      {
        id: "q5_2",
        text: "The traditional industrial economy is often described as:",
        options: ["Spherical", "Linear (Take-Make-Waste)", "Triangular", "Biocentric"],
        correctAnswer: 1
      },
      {
        id: "q5_3",
        text: "Which tier is highest on the waste management hierarchy?",
        options: ["Incineration for thermal power", "Landfill disposal", "Resource Recycling", "Reduction and Source Prevention"],
        correctAnswer: 3
      },
      {
        id: "q5_4",
        text: "What is 'Upcycling'?",
        options: ["Throwing waste upwards into chutes", "Riding a bicycle to compost centers", "Converting waste material into products of higher quality or utility value", "Melting plastic at sub-zero temperatures"],
        correctAnswer: 2
      },
      {
        id: "q5_5",
        text: "Extended Producer Responsibility (EPR) mandates that:",
        options: ["Citizens must pay double for plastic wrap", "Manufacturers are financially & physically liable for their products' post-use life", "Governments must build all factories", "Schools must teach composting"],
        correctAnswer: 1
      }
    ]
  },
  {
    id: "q-6",
    moduleId: "mod-6",
    questions: [
      {
        id: "q6_1",
        text: "Which resin identification code represents PET/PETE (common water bottles)?",
        options: ["Code 1", "Code 3", "Code 5", "Code 7"],
        correctAnswer: 0
      },
      {
        id: "q6_2",
        text: "Why is PVC (Code 3) highly problematic to recycle with standard household lines?",
        options: ["It melts at 5000 degrees Celsius", "It contains chlorine and generates hazardous dioxins when heated", "It is extremely soft like jelly", "It is transparent"],
        correctAnswer: 1
      },
      {
        id: "q6_3",
        text: "What does 'HDPE' represent?",
        options: ["Highly Dissolved Plastic Ether", "High-Density Polyethylene", "Heavy Dry Polystyrene Ester", "Halogenated Diethyl Plastic Polymer"],
        correctAnswer: 1
      },
      {
        id: "q6_4",
        text: "Are multi-layer plastic snack packets (chip packets) easily recyclable by basic local depots?",
        options: ["Yes, they yield premium gold filament", "No, because separating laminated plastic from aluminum film is highly difficult", "Yes, they melt into simple candle wax", "Only if washed with vinegar"],
        correctAnswer: 1
      },
      {
        id: "q6_5",
        text: "What is the primary environmental impact of microplastics?",
        options: ["They block radio waves", "They bioaccumulate in marine life and contaminate soil/food systems", "They increase water salinity", "They turn lakes into plastic gels"],
        correctAnswer: 1
      }
    ]
  }
];

let facilities: Facility[] = [
  {
    id: "fac-1",
    name: "Elite Recycling Hub",
    type: "Recycling",
    distance: "1.2 km",
    status: "Open",
    description: "Fully automated dry waste sorting facility. Accepts clean plastic, cardboard, metals, glass, and paper packs.",
    coordinates: { x: 35, y: 40 },
    address: "Plot 18-A, Industrial Estate Phase I, Sector 4"
  },
  {
    id: "fac-2",
    name: "Greencompost Ward 4 Yard",
    type: "Compost",
    distance: "2.4 km",
    status: "Open",
    description: "Decentralized aerobic composting yard turning organic wet waste into highly nutrient rich gardening fertilizer.",
    coordinates: { x: 65, y: 30 },
    address: "Opposite Sector 5 Public Nursery, Canal Road"
  },
  {
    id: "fac-3",
    name: "Spark E-Waste Center",
    type: "E-Waste",
    distance: "3.8 km",
    status: "Open",
    description: "Authorized hazardous electronic scrap drop-off. Safely recycles phones, screens, boards, and dry batteries.",
    coordinates: { x: 22, y: 72 },
    address: "Municipal Civic Complex, B-Block Basement, Ward 1"
  },
  {
    id: "fac-4",
    name: "EcoRecycle Ward Depot",
    type: "Recycling",
    distance: "4.1 km",
    status: "Closed",
    description: "Local community drop-off container for corrugated cardboard and clear glass container bottles.",
    coordinates: { x: 78, y: 65 },
    address: "Civic Subcenter, Ward 5 Main Road"
  },
  {
    id: "fac-5",
    name: "Organic Earth Composting Station",
    type: "Compost",
    distance: "0.8 km",
    status: "Open",
    description: "Citizen run wet compost cluster producing black gold potting loam. Bring fruit & kitchen waste.",
    coordinates: { x: 48, y: 58 },
    address: "Community Green Lawn Park Entrance, Sector 3"
  }
];

// Truck database state with changing locations
let trucks: WasteTruck[] = [
  {
    id: "truck-1",
    code: "EC-TRUCK-01",
    driverName: "Rajesh Kumar",
    phone: "9812345678",
    currentZone: "Ward 4 East",
    nextZone: "Ward 4 West",
    status: "En Route",
    eta: "8 mins",
    completedStops: 14,
    totalStops: 20,
    coordinates: { x: 38, y: 42 }
  },
  {
    id: "truck-2",
    code: "EC-TRUCK-02",
    driverName: "Sanjay Sharma",
    phone: "9834567812",
    currentZone: "Ward 5 North",
    nextZone: "Ward 5 Central",
    status: "Collecting",
    eta: "15 mins",
    completedStops: 8,
    totalStops: 25,
    coordinates: { x: 58, y: 32 }
  },
  {
    id: "truck-3",
    code: "EC-TRUCK-03",
    driverName: "Anil Patel",
    phone: "9811223344",
    currentZone: "Ward 1 South",
    nextZone: "Ward 1 Main Depot",
    status: "Completed",
    eta: "Stops Finished",
    completedStops: 18,
    totalStops: 18,
    coordinates: { x: 23, y: 68 }
  }
];

let notifications: AppNotification[] = [
  {
    id: "notif-1",
    userId: "user-1",
    title: "Collection Reminder",
    text: "Wet waste collection truck EC-TRUCK-01 is scheduled to enter Sector 5 tomorrow morning at 07:30 AM.",
    type: "info",
    date: "2026-07-05T18:00:00Z",
    read: false
  },
  {
    id: "notif-2",
    userId: "user-1",
    title: "Points Awarded!",
    text: "Congratulations! You earned 250 points for your report on Sidewalk near Sector 5 Public Park which has been marked Resolved.",
    type: "success",
    date: "2026-07-03T11:00:00Z",
    read: true
  }
];

// --- LIVE TRUCK COORDINATE SIMULATION ---
// We simulate active GPS tracking by incrementally updating truck coordinates every 4 seconds
setInterval(() => {
  trucks = trucks.map(truck => {
    if (truck.status === "Completed") return truck;
    
    let dx = (Math.random() - 0.5) * 1.5;
    let dy = (Math.random() - 0.5) * 1.5;
    
    let newX = Math.min(Math.max(truck.coordinates.x + dx, 10), 90);
    let newY = Math.min(Math.max(truck.coordinates.y + dy, 10), 90);
    
    // Simulate progressing stops
    let newStops = truck.completedStops;
    if (Math.random() > 0.85 && truck.completedStops < truck.totalStops) {
      newStops += 1;
    }
    
    return {
      ...truck,
      completedStops: newStops,
      status: newStops === truck.totalStops ? "Completed" : truck.status,
      eta: newStops === truck.totalStops ? "Stops Finished" : truck.eta,
      coordinates: { x: parseFloat(newX.toFixed(2)), y: parseFloat(newY.toFixed(2)) }
    };
  });
}, 4000);


// --- CORE SYSTEM HELPERS ---

/**
 * Simulates AI Waste Classification when Gemini API is inactive or for educational purposes
 */
function simulateAIClassification(description: string = "", severity: string = "Medium") {
  const desc = description.toLowerCase();
  let wasteType = "Mixed General Waste";
  let priority: "Low" | "Medium" | "High" | "Critical" = "Medium";
  let confidence = Math.floor(Math.random() * 10) + 88; // 88 to 97%
  let instructions = "Dispose of this in standard dry/wet compartments as scheduled.";

  if (desc.includes("battery") || desc.includes("cell") || desc.includes("e-waste") || desc.includes("electronic") || desc.includes("phone") || desc.includes("laptop") || desc.includes("computer") || desc.includes("wire") || desc.includes("charger") || desc.includes("tv")) {
    wasteType = "Electronic Waste (E-Waste)";
    priority = "Critical";
    instructions = "Do NOT put in daily garbage. Drop off at an authorized E-Waste recycling facility (e.g., Spark E-Waste Center) to avoid toxic soil leaching.";
  } else if (desc.includes("plastic") || desc.includes("bottle") || desc.includes("bag") || desc.includes("wrapper") || desc.includes("polystyrene") || desc.includes("cup") || desc.includes("packaging")) {
    wasteType = "Recyclable Plastics (Dry)";
    priority = "Medium";
    instructions = "Rinse food residues, flatten containers, and sort into the blue dry recyclables bin or Elite Recycling Hub.";
  } else if (desc.includes("food") || desc.includes("vegetable") || desc.includes("fruit") || desc.includes("rotting") || desc.includes("compost") || desc.includes("peel") || desc.includes("organic") || desc.includes("kitchen") || desc.includes("scrap")) {
    wasteType = "Organic Biodegradable (Wet)";
    priority = "High";
    instructions = "Perfect for home composting! Or discard in the green wet waste collection truck to yield high-quality organic fertilizers.";
  } else if (desc.includes("construction") || desc.includes("brick") || desc.includes("debris") || desc.includes("concrete") || desc.includes("cement") || desc.includes("wood") || desc.includes("tile") || desc.includes("mud")) {
    wasteType = "Construction & Demolition Debris";
    priority = "High";
    instructions = "Requires specialized municipal bulky lift services. Keep separate from domestic waste so it can be crushed and reused in civil works.";
  } else if (desc.includes("paper") || desc.includes("cardboard") || desc.includes("box") || desc.includes("newspaper") || desc.includes("magazine")) {
    wasteType = "Paper & Pulp Recyclables";
    priority = "Low";
    instructions = "Keep dry! Cardboard boxes should be flattened and bundled. Wet paper cannot be recycled cleanly.";
  } else if (desc.includes("metal") || desc.includes("iron") || desc.includes("steel") || desc.includes("can") || desc.includes("aluminum") || desc.includes("copper") || desc.includes("foil")) {
    wasteType = "Recyclable Metals";
    priority = "Medium";
    instructions = "Rinse any remaining food from tins or cans. Metals have high circular economy value and are sorted at the Elite Recycling Hub.";
  } else if (desc.includes("glass") || desc.includes("bottle") || desc.includes("jar") || desc.includes("shard")) {
    wasteType = "Glass Containers (Dry)";
    priority = "Low";
    instructions = "Handle broken glass with safety. Store in thick bags and drop at EcoRecycle Ward Depot.";
  } else {
    // If no keyword match, use severity to drive priority
    if (severity === "Small") priority = "Low";
    else if (severity === "Medium") priority = "Medium";
    else if (severity === "Large") priority = "High";
    else if (severity === "Hazardous") priority = "Critical";
  }

  return { wasteType, priority, confidence, instructions };
}

/**
 * Recalculates user points, level, and unlocks badges based on recent system activities
 */
function updateUserGamification(userId: string) {
  const user = users.find(u => u.id === userId);
  if (!user) return null;

  // 1. Level thresholds
  if (user.points >= 3000) {
    user.level = "Eco Champion";
  } else if (user.points >= 1500) {
    user.level = "Platinum Hero";
  } else if (user.points >= 800) {
    user.level = "Gold Innovator";
  } else if (user.points >= 400) {
    user.level = "Silver Elite";
  } else {
    user.level = "Bronze Beginner";
  }

  // Ensure badges array exists
  if (!user.badges) {
    user.badges = [];
  }

  // 2. Count user actions
  const quizCount = pointTransactions.filter(t => t.userId === userId && t.type === "quiz" && t.points > 0).length;
  const approvedReportsCount = reports.filter(r => r.userId === userId && r.status === "Approved").length;
  const purchaseCount = orders.filter(o => o.userId === userId).length;

  // Badge: Recycler -> Earned on purchasing sorting/compost equipment or depositing dry wastes
  if (purchaseCount > 0 || pointTransactions.some(t => t.userId === userId && t.type === "deposit")) {
    if (!user.badges.includes("Recycler")) user.badges.push("Recycler");
  }

  // Badge: Educator -> Earned on passing 2 or more quizzes
  if (quizCount >= 2) {
    if (!user.badges.includes("Educator")) user.badges.push("Educator");
  }

  // Badge: Reporter -> Earned on 1 or more approved reports
  if (approvedReportsCount >= 1) {
    if (!user.badges.includes("Reporter")) user.badges.push("Reporter");
  }

  // Badge: Green Hero -> Earned on points >= 1500 (Platinum Hero)
  if (user.points >= 1500) {
    if (!user.badges.includes("Green Hero")) user.badges.push("Green Hero");
  }

  // Badge: Community Leader -> Earned when points >= 3000 (Eco Champion) OR completing 4 modules and 2 reports
  if (user.points >= 3000 || (quizCount >= 4 && approvedReportsCount >= 2)) {
    if (!user.badges.includes("Community Leader")) user.badges.push("Community Leader");
  }

  return user;
}


// --- API ENDPOINTS ---

// AUTH: Register Citizen
app.post("/api/auth/register", (req, res) => {
  const { fullName, email, phone, address, wardNumber, password } = req.body;
  
  if (!fullName || !email || !phone || !address || !wardNumber || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }
  
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "Email already registered" });
  }
  
  const newUser: User = {
    id: `user-${Date.now()}`,
    fullName,
    email: email.toLowerCase(),
    phone,
    address,
    wardNumber,
    role: UserRole.CITIZEN,
    points: 100, // Welcome gift points!
    level: "Bronze Beginner",
    badges: [],
    co2Saved: 0
  };
  
  users.push(newUser);
  passwords[email.toLowerCase()] = password;
  
  // Add registration gift transaction
  pointTransactions.unshift({
    id: `tx-${Date.now()}`,
    userId: newUser.id,
    type: "bonus",
    points: 100,
    description: "Welcome to EcoClean! Registration Reward Points",
    date: new Date().toISOString()
  });
  
  // Add initial notification
  notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: newUser.id,
    title: "Welcome to EcoClean",
    text: "Your account is activated! As a citizen, you can earn Eco Points for composting, recycling, and reporting trash dumping.",
    type: "success",
    date: new Date().toISOString(),
    read: false
  });
  
  // Generate user session token
  const token = `token-${newUser.id}-${Date.now()}`;
  activeSessions[token] = newUser;
  
  res.status(201).json({ user: newUser, token });
});

// AUTH: Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  
  const userEmail = email.toLowerCase();
  const matchedUser = users.find(u => u.email.toLowerCase() === userEmail);
  
  if (!matchedUser || passwords[userEmail] !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  
  const token = `token-${matchedUser.id}-${Date.now()}`;
  activeSessions[token] = matchedUser;
  
  res.json({ user: matchedUser, token });
});

// AUTH: Retrieve Session
app.get("/api/auth/session", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No authorization header found" });
  }
  const token = authHeader.replace("Bearer ", "");
  const sessionUser = activeSessions[token];
  
  if (!sessionUser) {
    return res.status(401).json({ error: "Invalid session or logged out" });
  }
  
  // Return freshest user data
  const freshUser = users.find(u => u.id === sessionUser.id);
  res.json({ user: freshUser || sessionUser });
});

// AUTH: Logout
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace("Bearer ", "");
    delete activeSessions[token];
  }
  res.json({ success: true });
});

// POINTS: List history
app.get("/api/points/history", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "UserId is required" });
  }
  const history = pointTransactions.filter(t => t.userId === userId);
  res.json({ transactions: history });
});

// QUIZ: List all quizzes
app.get("/api/quizzes", (req, res) => {
  res.json({ quizzes });
});

// QUIZ: Submit results
app.post("/api/quizzes/submit", (req, res) => {
  const { userId, moduleId, score, answersCount } = req.body;
  
  if (!userId || !moduleId || score === undefined) {
    return res.status(400).json({ error: "Missing required parameters" });
  }
  
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  
  const moduleItem = learningModules.find(m => m.id === moduleId);
  if (!moduleItem) return res.status(404).json({ error: "Module not found" });
  
  // Award points if score >= 80% (e.g. 4 or 5 correct out of 5)
  const isPassed = score >= 4;
  let pointsEarned = 0;
  
  if (isPassed) {
    pointsEarned = moduleItem.rewardPoints;
    user.points += pointsEarned;
    
    // Increment level status and badges using system-wide helper
    updateUserGamification(user.id);
    
    // Add point transaction
    pointTransactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      type: "quiz",
      points: pointsEarned,
      description: `Passed Quiz: ${moduleItem.title} (${score}/5 correct)`,
      date: new Date().toISOString()
    });
    
    // Send Notification
    notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: "Module Completed! 🎉",
      text: `You successfully passed the '${moduleItem.title}' quiz with ${score}/5 and earned ${pointsEarned} Eco Points!`,
      type: "success",
      date: new Date().toISOString(),
      read: false
    });
  }
  
  res.json({ 
    passed: isPassed, 
    pointsEarned, 
    userPoints: user.points,
    userLevel: user.level,
    userBadges: user.badges
  });
});

// MARKETPLACE: Products
app.get("/api/marketplace/products", (req, res) => {
  res.json({ products: marketplaceProducts });
});

// MARKETPLACE: Purchase / Points Redemption
app.post("/api/marketplace/purchase", (req, res) => {
  const { userId, productId, paymentMethod } = req.body; // paymentMethod: 'points' | 'cash' | 'mixed'
  
  if (!userId || !productId || !paymentMethod) {
    return res.status(400).json({ error: "Missing purchase parameters" });
  }
  
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  
  const product = marketplaceProducts.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });
  
  if (product.stock <= 0) {
    return res.status(400).json({ error: "Item is out of stock" });
  }
  
  let pointsSpent = 0;
  let cashSpent = 0;
  
  if (paymentMethod === "points") {
    if (user.points < product.pointsCost) {
      return res.status(400).json({ error: "Insufficient Eco Points to redeem this item." });
    }
    pointsSpent = product.pointsCost;
    user.points -= pointsSpent;
  } else if (paymentMethod === "cash") {
    cashSpent = product.price;
  } else if (paymentMethod === "mixed") {
    // Mixed payment: spend up to half points, rest cash
    const pointsAvail = Math.min(Math.floor(product.pointsCost / 2), user.points);
    pointsSpent = pointsAvail;
    user.points -= pointsSpent;
    
    // Calculate remaining cash cost relative to points fraction saved
    const pointFraction = pointsSpent / product.pointsCost;
    cashSpent = Math.round(product.price * (1 - pointFraction));
  }
  
  // Deduct stock
  product.stock -= 1;
  
  // Create order
  const newOrder: Order = {
    id: `order-${Date.now()}`,
    userId: user.id,
    productId: product.id,
    productName: product.name,
    pointsSpent,
    cashSpent,
    status: "Delivered", // Instant delivery mock for community rewards
    date: new Date().toISOString()
  };
  orders.unshift(newOrder);
  
  // Point subtraction transaction
  if (pointsSpent > 0) {
    pointTransactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      type: "marketplace",
      points: -pointsSpent,
      description: `Redeemed product: ${product.name}`,
      date: new Date().toISOString()
    });
  }
  
  // Send notifications
  notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    title: "Order Confirmed!",
    text: `You ordered '${product.name}' using ${paymentMethod} payment. It has been shipped to: ${user.address}.`,
    type: "success",
    date: new Date().toISOString(),
    read: false
  });

  // Re-evaluate user level and badges after purchase
  updateUserGamification(user.id);
  
  res.json({ success: true, order: newOrder, userPoints: user.points, productStock: product.stock });
});

// FACILITIES: List
app.get("/api/facilities", (req, res) => {
  res.json({ facilities });
});

// TRUCKS: Smart Live tracking coords
app.get("/api/trucks", (req, res) => {
  res.json({ trucks });
});

// REPORT: Submit with Gemini Validation
app.post("/api/reports/submit", async (req, res) => {
  const { userId, location, severity, description, imageUrl, base64Image } = req.body;
  
  if (!userId || !location || !severity || !description) {
    return res.status(400).json({ error: "Missing required details: location, severity, description are required." });
  }
  
  const user = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: "Citizen account not found" });
  
  // Use our smart simulated AI classifier in case Gemini client is not initialized
  const sim = simulateAIClassification(description, severity);
  let aiConfidence = sim.confidence;
  let aiPriority: "Low" | "Medium" | "High" | "Critical" = sim.priority;
  let detectedWasteType = sim.wasteType;
  
  // Real Gemini analysis if base64Image or description is provided & client is active!
  if (ai) {
    try {
      console.log("Calling Gemini API to analyze dump report...");
      let prompt = `You are EcoClean's Smart Civic Waste Classifier. A citizen has filed an illegal waste dumping report.
      User report location: "${location}"
      User severity rating: "${severity}"
      Citizen description: "${description}"
      
      Analyze this civic report carefully. Determine:
      1. What specific category of waste this represents (e.g. "Construction & Debris", "Single-use Plastics", "Hazardous Chemical/E-Waste", "Organic rotting waste"). Keep it brief, under 4 words.
      2. Set a strict urgency priority class matching civic models: "Low", "Medium", "High", or "Critical".
      3. Set an AI classifier confidence percentage score (integer between 50 and 99).
      
      Return the output strictly in the following JSON format:
      {
        "wasteType": "Category of detected waste",
        "priority": "Low/Medium/High/Critical",
        "confidence": 88
      }`;
      
      let contents: any[] = [prompt];
      
      // If there is an image, append it to the parts
      if (base64Image) {
        // Extract plain base64 without prefix if exists
        const cleanedBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
        contents.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: cleanedBase64
          }
        });
      }
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents.length === 1 ? contents[0] : { parts: contents },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              wasteType: { type: Type.STRING },
              priority: { type: Type.STRING },
              confidence: { type: Type.INTEGER }
            },
            required: ["wasteType", "priority", "confidence"]
          }
        }
      });
      
      const parsed = JSON.parse(response.text.trim());
      if (parsed) {
        detectedWasteType = parsed.wasteType || detectedWasteType;
        aiConfidence = parsed.confidence || aiConfidence;
        const mappedPriority = parsed.priority;
        if (["Low", "Medium", "High", "Critical"].includes(mappedPriority)) {
          aiPriority = mappedPriority;
        }
        console.log("Gemini API successfully validated report:", parsed);
      }
    } catch (err) {
      console.error("Gemini classification failed, falling back to civic estimator model:", err);
    }
  }
  
  const newReport: IllegalDumpingReport = {
    id: `rep-${Date.now()}`,
    userId: user.id,
    username: user.fullName,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600",
    description,
    location,
    wasteType: detectedWasteType,
    severity,
    status: "Pending", // Starts as pending for manual admin review, but gets points once approved!
    aiConfidence,
    aiPriority,
    date: new Date().toISOString(),
    pointsAwarded: 0
  };
  
  reports.unshift(newReport);
  
  // Notification to user about receipt and smart validation
  notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    title: "Report Registered!",
    text: `Your report of '${detectedWasteType}' was processed by EcoClean AI with ${aiConfidence}% confidence and set as ${aiPriority} priority. Points will be awarded upon Admin verification.`,
    type: "info",
    date: new Date().toISOString(),
    read: false
  });
  
  res.status(201).json({ success: true, report: newReport });
});

// REPORTS: List
app.get("/api/reports", (req, res) => {
  res.json({ reports });
});

// REPORTS: Review (Admin Action)
app.post("/api/reports/review", (req, res) => {
  const { reportId, status } = req.body; // status: 'Approved' | 'Rejected'
  
  if (!reportId || !status) {
    return res.status(400).json({ error: "Missing reportId or review status" });
  }
  
  const report = reports.find(r => r.id === reportId);
  if (!report) return res.status(404).json({ error: "Report not found" });
  
  if (report.status !== "Pending") {
    return res.status(400).json({ error: "This report has already been reviewed." });
  }
  
  report.status = status;
  
  if (status === "Approved") {
    // Award 200 standard points + extra severity points
    let bonusPoints = 150;
    if (report.severity === "Medium") bonusPoints = 200;
    else if (report.severity === "Large") bonusPoints = 250;
    else if (report.severity === "Hazardous") bonusPoints = 350;
    
    report.pointsAwarded = bonusPoints;
    
    const user = users.find(u => u.id === report.userId);
    if (user) {
      user.points += bonusPoints;
      user.co2Saved += report.severity === "Small" ? 5 : report.severity === "Medium" ? 12 : report.severity === "Large" ? 25 : 35;
      
      // Add transaction history
      pointTransactions.unshift({
        id: `tx-${Date.now()}`,
        userId: user.id,
        type: "report",
        points: bonusPoints,
        description: `Approved report: Trash dump at ${report.location}`,
        date: new Date().toISOString()
      });
      
      // Notify citizen
      notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: user.id,
        title: "Report Approved! 🌟",
        text: `Your illegal dumping report at ${report.location} was approved by the municipal supervisor. You've been awarded ${bonusPoints} Eco Points!`,
        type: "success",
        date: new Date().toISOString(),
        read: false
      });

      // Recalculate user levels and badges after report approval
      updateUserGamification(user.id);
    }
  } else {
    // Notify citizen of rejection
    notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: report.userId,
      title: "Report Audited",
      text: `Your dump report at ${report.location} was audited. Regrettably, it was rejected due to lack of visual verification or incorrect location details.`,
      type: "warning",
      date: new Date().toISOString(),
      read: false
    });
  }
  
  res.json({ success: true, report });
});

// NOTIFICATIONS: List
app.get("/api/notifications", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "UserId is required" });
  }
  res.json({ notifications: notifications.filter(n => n.userId === userId) });
});

// NOTIFICATIONS: Mark read
app.post("/api/notifications/read", (req, res) => {
  const { notificationId } = req.body;
  const notif = notifications.find(n => n.id === notificationId);
  if (notif) {
    notif.read = true;
  }
  res.json({ success: true });
});

// ADMIN: Users management
app.get("/api/admin/users", (req, res) => {
  res.json({ users });
});

// AI: Waste Classification Sandbox (Educational / Reporting Simulator)
app.post("/api/ai/classify", (req, res) => {
  const { description, severity } = req.body;
  const analysis = simulateAIClassification(description || "", severity || "Medium");
  res.json(analysis);
});

// ADMIN: Edit User Details
app.put("/api/admin/users/:id", (req, res) => {
  const { id } = req.params;
  const { fullName, email, phone, address, wardNumber, points, role } = req.body;
  const targetUser = users.find(u => u.id === id);
  if (!targetUser) {
    return res.status(404).json({ error: "User not found" });
  }

  if (fullName) targetUser.fullName = fullName;
  if (email) targetUser.email = email;
  if (phone) targetUser.phone = phone;
  if (address) targetUser.address = address;
  if (wardNumber) targetUser.wardNumber = wardNumber;
  if (points !== undefined) {
    const diff = Number(points) - targetUser.points;
    targetUser.points = Number(points);
    if (diff !== 0) {
      pointTransactions.unshift({
        id: `tx-${Date.now()}`,
        userId: targetUser.id,
        type: "bonus",
        points: diff,
        description: `Manual administrator adjustment by Supervisor`,
        date: new Date().toISOString()
      });
    }
  }
  if (role) targetUser.role = role;

  updateUserGamification(targetUser.id);
  res.json({ success: true, user: targetUser });
});

// ADMIN: Deactivate/Activate User
app.post("/api/admin/users/:id/deactivate", (req, res) => {
  const { id } = req.params;
  const { deactivate } = req.body; // boolean
  const targetUser = users.find(u => u.id === id);
  if (!targetUser) {
    return res.status(404).json({ error: "User not found" });
  }

  (targetUser as any).deactivated = !!deactivate;
  res.json({ success: true, user: targetUser });
});

// ADMIN: Create Recycling Facility
app.post("/api/admin/facilities", (req, res) => {
  const { name, type, distance, status, description, address, coordinates } = req.body;
  if (!name || !type || !description || !address) {
    return res.status(400).json({ error: "Missing required facility details" });
  }

  const newFacility: Facility = {
    id: `fac-${Date.now()}`,
    name,
    type,
    distance: distance || "0.5 km",
    status: status || "Open",
    description,
    address,
    coordinates: coordinates || { x: Math.floor(Math.random() * 80) + 10, y: Math.floor(Math.random() * 80) + 10 }
  };

  facilities.push(newFacility);
  res.status(201).json({ success: true, facility: newFacility });
});

// ADMIN: Edit Recycling Facility
app.put("/api/admin/facilities/:id", (req, res) => {
  const { id } = req.params;
  const { name, type, distance, status, description, address, coordinates } = req.body;
  const targetFacility = facilities.find(f => f.id === id);
  if (!targetFacility) {
    return res.status(404).json({ error: "Facility not found" });
  }

  if (name) targetFacility.name = name;
  if (type) targetFacility.type = type;
  if (distance) targetFacility.distance = distance;
  if (status) targetFacility.status = status;
  if (description) targetFacility.description = description;
  if (address) targetFacility.address = address;
  if (coordinates) targetFacility.coordinates = coordinates;

  res.json({ success: true, facility: targetFacility });
});

// ADMIN: Delete/Deactivate Recycling Facility
app.delete("/api/admin/facilities/:id", (req, res) => {
  const { id } = req.params;
  const index = facilities.findIndex(f => f.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Facility not found" });
  }
  
  facilities.splice(index, 1);
  res.json({ success: true });
});

// ADMIN: Edit Waste Truck / Fleet Route and Status
app.put("/api/admin/trucks/:id", (req, res) => {
  const { id } = req.params;
  const { driverName, phone, currentZone, nextZone, status, eta, completedStops, totalStops } = req.body;
  const targetTruck = trucks.find(t => t.id === id);
  if (!targetTruck) {
    return res.status(404).json({ error: "Truck not found" });
  }

  if (driverName) targetTruck.driverName = driverName;
  if (phone) targetTruck.phone = phone;
  if (currentZone) targetTruck.currentZone = currentZone;
  if (nextZone) targetTruck.nextZone = nextZone;
  if (status) targetTruck.status = status;
  if (eta) targetTruck.eta = eta;
  if (completedStops !== undefined) targetTruck.completedStops = Number(completedStops);
  if (totalStops !== undefined) targetTruck.totalStops = Number(totalStops);

  res.json({ success: true, truck: targetTruck });
});

// ADMIN: Create Marketplace Product
app.post("/api/admin/products", (req, res) => {
  const { name, price, pointsCost, imageUrl, description, stock } = req.body;
  if (!name || !price || !pointsCost || !description) {
    return res.status(400).json({ error: "Missing required product details" });
  }

  const newProduct: MarketplaceProduct = {
    id: `prod-${Date.now()}`,
    name,
    price: Number(price),
    pointsCost: Number(pointsCost),
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=500",
    description,
    stock: stock !== undefined ? Number(stock) : 10
  };

  marketplaceProducts.push(newProduct);
  res.status(201).json({ success: true, product: newProduct });
});

// ADMIN: Edit Marketplace Product / Update Stock
app.put("/api/admin/products/:id", (req, res) => {
  const { id } = req.params;
  const { name, price, pointsCost, imageUrl, description, stock } = req.body;
  const targetProduct = marketplaceProducts.find(p => p.id === id);
  if (!targetProduct) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (name) targetProduct.name = name;
  if (price !== undefined) targetProduct.price = Number(price);
  if (pointsCost !== undefined) targetProduct.pointsCost = Number(pointsCost);
  if (imageUrl) targetProduct.imageUrl = imageUrl;
  if (description) targetProduct.description = description;
  if (stock !== undefined) targetProduct.stock = Number(stock);

  res.json({ success: true, product: targetProduct });
});

// ADMIN: Get All Marketplace Orders
app.get("/api/admin/orders", (req, res) => {
  res.json({ orders });
});

// ADMIN: Update Order Fulfillment Status
app.put("/api/admin/orders/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // "Pending" | "Delivered"
  const targetOrder = orders.find(o => o.id === id);
  if (!targetOrder) {
    return res.status(404).json({ error: "Order not found" });
  }

  if (status) targetOrder.status = status;
  res.json({ success: true, order: targetOrder });
});

// ADMIN: Dashboard analytics stats
app.get("/api/admin/stats", (req, res) => {
  // Aggregate stats dynamically
  const totalPointsAwarded = pointTransactions.filter(t => t.points > 0).reduce((sum, t) => sum + t.points, 0);
  const totalCarbonSaved = users.reduce((sum, u) => sum + u.co2Saved, 0);
  const pendingReportsCount = reports.filter(r => r.status === "Pending").length;
  const approvedReportsCount = reports.filter(r => r.status === "Approved").length;
  const totalProductsSold = orders.length;
  const citizenCount = users.filter(u => u.role === UserRole.CITIZEN).length;
  
  // Ward points ranking
  const wardLeaderboard = [
    { name: "Ward 4 East", recycling: 85, compost: 120, reporting: 42, activeCount: 540 },
    { name: "Ward 5 North", recycling: 65, compost: 95, reporting: 28, activeCount: 320 },
    { name: "Ward 1 South", recycling: 90, compost: 110, reporting: 19, activeCount: 410 },
    { name: "Ward 3 Central", recycling: 50, compost: 70, reporting: 35, activeCount: 210 }
  ];
  
  res.json({
    totalPointsAwarded,
    totalCarbonSaved: parseFloat(totalCarbonSaved.toFixed(1)),
    pendingReportsCount,
    approvedReportsCount,
    totalProductsSold,
    citizenCount,
    wardLeaderboard
  });
});

// --- PLATFORM DEV/PROD MIDDLEWARES ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EcoClean platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
