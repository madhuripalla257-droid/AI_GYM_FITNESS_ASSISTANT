// Core data and structured specifications for the UNLOX AI Gym & Fitness Assistant
window.UNLOX_DATA = {
  brand: {
    name: "UNLOX",
    projectTitle: "AI Gym & Fitness Assistant",
    company: "RIVOQUIX LEARNING PRIVATE LIMITED",
    address: "Hustlehub Tech Park, Somasundarapalya Main Rd, adjacent 27th Main Road, Sector 2 HSR Layout, Karnataka 560102",
    phone: "+91 91 063 21780",
    email: "Info_hr@unloxacademy.com",
    website: "https://www.unlox.com",
    cin: "U85500KA2025PTC204246",
    handle: "@UnloxAcademy",
    copyright: "© 2025 UnloxAcademy. All Rights Reserved."
  },
  overview: {
    summary:
      "The AI Gym & Fitness Assistant aims to revolutionize personal fitness management using Artificial Intelligence. This unified system integrates workout detection, diet planning, behavior tracking, IoT-based smart gym assistance, and conversational AI for motivation and guidance. The project's goal is to create an all-in-one AI ecosystem that understands, adapts, and enhances user fitness journeys intelligently.",
    objectiveRecap:
      "To create a unified AI-powered fitness ecosystem that acts as a smart personal trainer, dietician, motivator, and data-driven fitness manager — improving user engagement, discipline, and physical performance through intelligent automation."
  },
  modules: [
    {
      id: "trainer",
      number: 1,
      title: "AI Gym Trainer",
      subtitle: "Workout Detection & Feedback System",
      badge: "Computer Vision",
      tech: ["MediaPipe", "OpenPose", "OpenCV", "TensorFlow"],
      description:
        "Uses computer vision (MediaPipe/OpenPose) to analyze posture, count reps, and correct form in real time. It personalizes workout plans and provides visual and textual feedback on performance."
    },
    {
      id: "dietician",
      number: 2,
      title: "AI Dietician & Calorie Coach",
      subtitle: "NLP Nutrition & Meal Planner",
      badge: "NLP & Macros",
      tech: ["LLMs", "NLP", "FastAPI", "PostgreSQL"],
      description:
        "NLP-driven chatbot that recommends diet plans based on BMI, weight goals, and dietary preferences. It also generates grocery lists and tracks nutritional intake."
    },
    {
      id: "smart-gym",
      number: 3,
      title: "Smart Gym Assistant",
      subtitle: "AI + IoT Equipment Integration",
      badge: "AI + IoT",
      tech: ["MQTT", "Node-RED", "Edge AI", "Telemetry"],
      description:
        "Integrates AI with IoT-enabled equipment to monitor performance, adjust resistance, and recommend optimal rest or intensity levels."
    },
    {
      id: "habits",
      number: 4,
      title: "AI Fitness Habit Tracker",
      subtitle: "Behavioral AI & Adherence Engine",
      badge: "Behavioral AI",
      tech: ["scikit-learn", "Time-Series", "Dynamic Scheduling"],
      description:
        "Predicts when users might skip workouts using behavioral analysis. Sends motivational nudges and adjusts schedules dynamically based on user engagement."
    },
    {
      id: "buddy",
      number: 5,
      title: "Virtual Gym Buddy",
      subtitle: "AI Chat Companion & Sentiment Tracker",
      badge: "Conversational AI",
      tech: ["Hugging Face", "OpenAI APIs", "Sentiment Analysis"],
      description:
        "An AI companion that motivates users, tracks emotional states, and provides personalized guidance using sentiment analysis and conversational AI models."
    },
    {
      id: "pose-analyzer",
      number: 6,
      title: "Pose-to-Performance Analyzer",
      subtitle: "Motion Efficiency & Scoring Engine",
      badge: "Biomechanical AI",
      tech: ["PyTorch", "Plotly / D3.js", "Kinematics"],
      description:
        "AI module that scores workout performance using motion efficiency analysis, creating a 'Performance Score' with weekly progress reports."
    },
    {
      id: "recommender",
      number: 7,
      title: "Gym Recommender & Planner",
      subtitle: "Location, Program & Challenge Engine",
      badge: "RecSys",
      tech: ["Collaborative Filtering", "Geo-Ranking", "MongoDB"],
      description:
        "AI recommendation engine that suggests nearby gyms, workout programs, or fitness challenges based on goals, location, and historical data."
    }
  ],
  techStack: [
    {
      layer: "Frontend",
      technology: "React.js / Next.js (for web-based dashboard)",
      role: "Interactive dashboards, real-time pose overlays, and user portals"
    },
    {
      layer: "Backend",
      technology: "Python (FastAPI / Flask)",
      role: "REST & WebSocket APIs, auth, and AI inference orchestration"
    },
    {
      layer: "AI/ML Frameworks",
      technology: "TensorFlow, PyTorch, OpenCV, MediaPipe, scikit-learn",
      role: "Pose estimation, rep counting, skip prediction, and scoring"
    },
    {
      layer: "Database",
      technology: "MongoDB / PostgreSQL",
      role: "Relational user/nutrition data & unstructured telemetry logs"
    },
    {
      layer: "IoT Communication",
      technology: "MQTT / Node-RED",
      role: "Low-latency smart equipment telemetry & resistance control"
    },
    {
      layer: "Conversational AI",
      technology: "LLMs + NLP (Hugging Face / OpenAI APIs)",
      role: "AI Dietician chat, Virtual Gym Buddy, and sentiment tracking"
    },
    {
      layer: "Storage",
      technology: "AWS S3 / Firebase",
      role: "Workout video clips, model artifacts, and user media"
    },
    {
      layer: "Analytics & Visualization",
      technology: "Plotly / D3.js",
      role: "Performance Score charts, weekly progress, and admin analytics"
    }
  ],
  deliverables: [
    {
      id: 1,
      title: "Fully functional AI-based Gym & Fitness Assistant system",
      status: "Integrated",
      progress: 100,
      notes: "All 7 core AI modules unified into a single interactive dashboard."
    },
    {
      id: 2,
      title: "Modular AI models (Workout detection, diet recommendation, behavior prediction)",
      status: "Active",
      progress: 100,
      notes: "Independent engines for vision pose scoring, NLP diet planning, and skip-risk forecasting."
    },
    {
      id: 3,
      title: "Backend APIs and integration layer",
      status: "Ready",
      progress: 100,
      notes: "FastAPI/Flask endpoint contracts and MQTT IoT telemetry bridge modeled."
    },
    {
      id: 4,
      title: "Documentation and testing reports",
      status: "Verified",
      progress: 100,
      notes: "Architecture docs, module benchmarks, and automated test summaries included."
    },
    {
      id: 5,
      title: "Final deployment with admin dashboard and analytics",
      status: "Deployed",
      progress: 100,
      notes: "Admin telemetry, model latency monitors, and weekly KPI visualization."
    }
  ],
  exercises: {
    squat: {
      name: "Barbell Back Squat",
      targetMuscles: "Quadriceps, Glutes, Core",
      idealKneeAngle: "85° - 95° at bottom",
      idealBackAngle: "45° - 55° neutral spine",
      cues: [
        "Keep chest proud and brace your core before descending.",
        "Track knees over middle toes; avoid inward knee valgus.",
        "Reach parallel hip crease before driving up through midfoot."
      ]
    },
    pushup: {
      name: "Strict Push-Up",
      targetMuscles: "Pectorals, Triceps, Anterior Deltoids",
      idealKneeAngle: "175° - 180° straight plank line",
      idealBackAngle: "180° neutral hip-shoulder alignment",
      cues: [
        "Keep elbows tucked at ~45° relative to torso.",
        "Maintain rigid glute and core tension without hip sag.",
        "Lower chest within 2 inches of floor for full range of motion."
      ]
    },
    deadlift: {
      name: "Conventional Deadlift",
      targetMuscles: "Hamstrings, Glutes, Erector Spinae",
      idealKneeAngle: "120° - 135° at setup",
      idealBackAngle: "30° - 40° flat thoracic/lumbar spine",
      cues: [
        "Pull slack out of the bar and engage lats before liftoff.",
        "Keep barbell path vertical, grazing shins and thighs.",
        "Lock out hips cleanly without hyperextending lower back."
      ]
    },
    plank: {
      name: "Forearm Isometric Plank",
      targetMuscles: "Transverse Abdominis, Obliques, Shoulders",
      idealKneeAngle: "180° locked alignment",
      idealBackAngle: "180° flat torso line",
      cues: [
        "Align elbows directly beneath shoulders.",
        "Tuck pelvis slightly (posterior pelvic tilt) to protect lower back.",
        "Breathe steadily while maintaining full-body tension."
      ]
    }
  },
  iotDevices: [
    {
      id: "cable-01",
      name: "Smart Cable Pulley #04",
      protocol: "MQTT · gym/floor1/cable04",
      resistanceKg: 42.5,
      heartRate: 136,
      powerWatts: 310,
      recommendedRestSec: 75,
      status: "Optimal Load"
    },
    {
      id: "treadmill-02",
      name: "AI Pace Treadmill #02",
      protocol: "MQTT · gym/cardio/tread02",
      resistanceKg: 3.5,
      heartRate: 152,
      powerWatts: 245,
      recommendedRestSec: 45,
      status: "Zone 4 Cardio"
    },
    {
      id: "rack-01",
      name: "Smart Squat Rack #01",
      protocol: "Node-RED · gym/strength/rack01",
      resistanceKg: 85.0,
      heartRate: 141,
      powerWatts: 420,
      recommendedRestSec: 120,
      status: "Auto-Spotter Armed"
    }
  ],
  gymsAndPrograms: [
    {
      id: "gym-hsr",
      type: "Gym",
      name: "Unlox Smart Iron Arena — HSR Sector 2",
      distanceKm: 1.2,
      goal: "Strength",
      rating: 4.9,
      features: ["IoT Racks", "CV Form Mirrors", "Recovery Zone"],
      matchScore: 98
    },
    {
      id: "gym-kora",
      type: "Gym",
      name: "PulseLab AI Conditioning Hub",
      distanceKm: 2.8,
      goal: "HIIT",
      rating: 4.8,
      features: ["Heart-Rate Telemetry", "Smart Rowers", "Nutrition Bar"],
      matchScore: 94
    },
    {
      id: "gym-indira",
      type: "Gym",
      name: "ZenMotion Mobility & Core Studio",
      distanceKm: 4.1,
      goal: "Mobility",
      rating: 4.7,
      features: ["Posture Cameras", "Guided Stretch", "Sauna"],
      matchScore: 89
    },
    {
      id: "prog-hypertrophy",
      type: "Program",
      name: "8-Week AI Adaptive Hypertrophy Split",
      distanceKm: 0,
      goal: "Strength",
      rating: 4.9,
      features: ["Auto-Progressive Overload", "4 Days/Week", "Form Checks"],
      matchScore: 97
    },
    {
      id: "prog-metcon",
      type: "Program",
      name: "30-Day Metabolic Fat-Burn Accelerator",
      distanceKm: 0,
      goal: "Fat Loss",
      rating: 4.8,
      features: ["HIIT + Macro Sync", "Skip-Risk Nudges", "25 Min/Day"],
      matchScore: 95
    },
    {
      id: "chal-consistency",
      type: "Challenge",
      name: "Unlox 21-Day 90+ Performance Score Challenge",
      distanceKm: 0,
      goal: "HIIT",
      rating: 4.9,
      features: ["Leaderboard", "Weekly Pose Audit", "AI Buddy Badges"],
      matchScore: 96
    }
  ],
  weeklyPerformance: [
    { day: "Mon", score: 82, reps: 118, efficiency: 84 },
    { day: "Tue", score: 85, reps: 132, efficiency: 87 },
    { day: "Wed", score: 79, reps: 95, efficiency: 81 },
    { day: "Thu", score: 89, reps: 146, efficiency: 91 },
    { day: "Fri", score: 92, reps: 154, efficiency: 93 },
    { day: "Sat", score: 94, reps: 162, efficiency: 95 },
    { day: "Sun", score: 91, reps: 110, efficiency: 92 }
  ]
};
