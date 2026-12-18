const OpenAI = require("openai");
const ChatSession = require("../models/ChatSession");
const asyncHandler = require("../utils/asyncHandler");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = "gpt-4o-mini";
const MAX_MESSAGES = 20;

// Haversine formula for distance
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// ===== ITINERARY =====
exports.generateItinerary = asyncHandler(async (req, res) => {
  const { destination, duration, budget } = req.body;
  const estimatedBudget = budget || 15000;

  try {
    const prompt = `You are a smart AI travel planner that generates REAL and PRACTICAL travel recommendations.
    
    User Input:
    - Destination: ${destination}
    - Duration: ${duration || 1} days
    - Budget: ${estimatedBudget} INR

    Instructions:
    1. STRICT CONTEXT INJECTION: Generate the plan ONLY for the destination provided: ${destination}.
    2. ZERO-HARDCODING RULE: Do NOT use default examples like Paris or the Eiffel Tower. DO NOT hallucinate locations from other cities.
    3. DO NOT generate generic titles like "Morning Landmark Visit". ALWAYS provide REAL place names specific to ${destination}.
    4. Suggest REAL and POPULAR places such as: Tourist attractions, Restaurants (real names with good ratings), Cafes, parks, shopping areas.
    5. For each place, provide: Name of the place, Short description (1 line), Exact location, and an accurate Google Maps link.
    6. Personalize suggestions based on the budget provided.

    Respond ONLY in valid JSON format matching this exact structure. YOU MUST INCLUDE unique 'id' fields for every day and every activity:
    {
      "id": "trip-generated",
      "title": "Trip to ${destination}",
      "destination": "${destination}",
      "duration": ${duration || 1},
      "budgetLevel": "moderate",
      "estimatedBudget": ${estimatedBudget},
      "days": [
        {
          "id": "day-1",
          "dayNumber": 1,
          "theme": "Arrival and Exploration",
          "location": "${destination}",
          "activities": [
            {
              "id": "act-1",
              "title": "[Real Place Name/Restaurant Name]",
              "description": "Short description (1 line)",
              "time": "Morning",
              "icon": "explore",
              "location": "[Exact Location Name]",
              "mapsLink": "https://maps.google.com/?q=lat,lng",
              "estimatedCost": 500
            }
          ]
        }
      ]
    }`;

    let isValid = false;
    let retries = 0;
    let finalData = null;

    while (!isValid && retries < 2) {
      const completion = await openai.chat.completions.create({
        model: MODEL,
        temperature: 0.7,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const data = JSON.parse(completion.choices[0].message.content);
      const aiDestination = data.destination || "";
      const destLower = destination.toLowerCase();
      const aiDestLower = aiDestination.toLowerCase();

      // Validation Check: Verify if AI's output location matches/contains user requested destination
      if (aiDestLower.includes(destLower) || destLower.includes(aiDestLower)) {
        isValid = true;
        finalData = data;
      } else {
        retries++;
        console.warn(`Validation failed. AI generated '${aiDestination}' instead of '${destination}'. Retrying...`);
      }
    }

    if (!isValid) {
      throw new Error(`AI repeatedly hallucinated unrelated destinations instead of ${destination}.`);
    }

    return res.json({ success: true, data: finalData });
  } catch (error) {
    console.error("AI Generation Error:", error.message);
    
    // Fallback to mock data so the frontend doesn't break if API key is invalid
    
    // Hardcoded real places for testing popular destinations
    const dLower = destination.toLowerCase();
    const destLibrary = {
      manali: [
        { title: "Solang Valley Adventure", desc: "Enjoy breathtaking views and adventure sports.", loc: "Solang Valley, Manali", q: "Solang+Valley" },
        { title: "Hadimba Devi Temple", desc: "Ancient cave temple surrounded by cedar forest.", loc: "Hadimba Temple, Manali", q: "Hadimba+Temple" },
        { title: "Rohtang Pass Excursion", desc: "High mountain pass with spectacular snow views.", loc: "Rohtang Pass, Manali", q: "Rohtang+Pass" },
        { title: "Mall Road Stroll", desc: "Shopping and dining in the heart of the town.", loc: "Mall Road, Manali", q: "Mall+Road,+Manali" }
      ],
      goa: [
        { title: "Baga Beach", desc: "Popular beach known for water sports and nightlife.", loc: "Baga Beach, Goa", q: "Baga+Beach" },
        { title: "Basilica of Bom Jesus", desc: "Historic church and UNESCO World Heritage site.", loc: "Old Goa", q: "Basilica+of+Bom+Jesus" },
        { title: "Fort Aguada", desc: "17th-century Portuguese fort overlooking the ocean.", loc: "Fort Aguada, Goa", q: "Fort+Aguada" },
        { title: "Anjuna Flea Market", desc: "Famous market for souvenirs and local crafts.", loc: "Anjuna, Goa", q: "Anjuna+Flea+Market" }
      ],
      delhi: [
        { title: "India Gate", desc: "Iconic war memorial arch.", loc: "Rajpath, New Delhi", q: "India+Gate" },
        { title: "Red Fort", desc: "Historic fort complex from the Mughal era.", loc: "Chandni Chowk, Delhi", q: "Red+Fort" },
        { title: "Qutub Minar", desc: "Tallest brick minaret in the world.", loc: "Mehrauli, New Delhi", q: "Qutub+Minar" },
        { title: "Humayun's Tomb", desc: "Stunning garden tomb of the Mughal Emperor.", loc: "Nizamuddin, New Delhi", q: "Humayun+Tomb" }
      ]
    };
    
    let knownPlaces = null;
    if (dLower.includes('manali')) knownPlaces = destLibrary.manali;
    else if (dLower.includes('goa')) knownPlaces = destLibrary.goa;
    else if (dLower.includes('delhi')) knownPlaces = destLibrary.delhi;

    const mockData = {
      id: `trip-${Date.now()}`,
      title: `Trip to ${destination}`,
      destination: destination,
      duration: duration || 1,
      budgetLevel: "moderate",
      estimatedBudget: estimatedBudget,
      days: Array.from({ length: duration || 1 }).map((_, i) => ({
        id: `day-${i + 1}-${Date.now()}`,
        dayNumber: i + 1,
        theme: `Day ${i + 1} in ${destination}`,
        location: destination,
        activities: [
          {
            id: `act-1-${i}-${Date.now()}`,
            title: knownPlaces ? knownPlaces[i % knownPlaces.length].title : `Explore Central ${destination}`,
            description: knownPlaces ? knownPlaces[i % knownPlaces.length].desc : `Visit the main attractions and historical landmarks in ${destination}.`,
            time: "Morning",
            icon: "explore",
            location: knownPlaces ? knownPlaces[i % knownPlaces.length].loc : `Central ${destination}`,
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${knownPlaces ? knownPlaces[i % knownPlaces.length].q : encodeURIComponent(destination + ' central area')}`,
            estimatedCost: Math.floor(estimatedBudget / (duration || 1) * 0.3)
          },
          {
            id: `act-2-${i}-${Date.now()}`,
            title: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].title : `Local Cuisine Dining`,
            description: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].desc : `Experience the authentic local flavors of ${destination}.`,
            time: "Afternoon",
            icon: "restaurant",
            location: knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].loc : `Downtown ${destination}`,
            mapsLink: `https://www.google.com/maps/search/?api=1&query=${knownPlaces ? knownPlaces[(i + 1) % knownPlaces.length].q : encodeURIComponent(destination + ' restaurants')}`,
            estimatedCost: Math.floor(estimatedBudget / (duration || 1) * 0.4)
          }
        ]
      }))
    };

    return res.json({ 
      success: true, 
      data: mockData, 
      message: "Generated using fallback mock data due to AI service unavailability." 
    });
  }
});

// ===== CHAT =====
exports.chat = asyncHandler(async (req, res) => {
  const { message, sessionId } = req.body;
  const userId = req.user._id;

  let session = sessionId
    ? await ChatSession.findOne({ _id: sessionId, userId })
    : await ChatSession.create({ userId, title: "Chat", messages: [] });

  if (!session) return res.status(404).json({ success: false });

  if (session.messages.length >= MAX_MESSAGES) {
    return res.status(429).json({ success: false });
  }

  session.messages.push({ role: "user", content: message });

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: session.messages.slice(-10),
    });

    const reply = completion.choices[0].message.content;

    session.messages.push({ role: "assistant", content: reply });
    await session.save();

    res.json({ success: true, data: { reply } });
  } catch (error) {
    console.error("AI Chat Error:", error.message);
    
    // Fallback if API key is invalid or request fails
    const reply = "I am a mock travel assistant! I'm currently running offline because a valid OpenAI API key isn't configured, but I can't wait to help you plan your real trips soon!";
    
    session.messages.push({ role: "assistant", content: reply });
    await session.save();

    res.json({ success: true, data: { reply } });
  }
});

// ===== HISTORY =====
exports.getChatHistory = asyncHandler(async (req, res) => {
  const sessions = await ChatSession.find({ userId: req.user._id });
  res.json({ success: true, data: sessions });
});

// ===== SESSION =====
exports.getChatSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.findById(req.params.sessionId);
  if (!session) return res.status(404).json({ success: false });

  res.json({ success: true, data: session });
});

// ===== DELETE =====
exports.deleteChatSession = asyncHandler(async (req, res) => {
  await ChatSession.findByIdAndDelete(req.params.sessionId);
  res.json({ success: true });
});

// ===== NEARBY =====
exports.getNearbyPlaces = asyncHandler(async (req, res) => {
  const { lat, lon, category, timeOfDay } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ success: false });
  }

  // Map categories to Overpass tags
  const tagMap = {
    restaurants: "amenity=restaurant",
    cafes: "amenity=cafe",
    parks: "leisure=park",
    attractions: "tourism=attraction",
    shopping: "shop"
  };
  
  const selectedTag = tagMap[category] || "amenity=restaurant";
  const query = `[out:json];node(around:3000,${lat},${lon})[${selectedTag}];out;`;

  try {
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();

    let places = (data.elements || [])
      .filter(p => p.tags && p.tags.name)
      .slice(0, 5)
      .map((p) => {
        const dist = calculateDistance(parseFloat(lat), parseFloat(lon), p.lat, p.lon);
        return {
          id: p.id.toString(),
          name: p.tags.name,
          lat: p.lat,
          lon: p.lon,
          distance: dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`,
          rating: (Math.random() * (5 - 3.5) + 3.5).toFixed(1),
          description: `A great ${category ? category.slice(0,-1) : 'place'} to visit ${timeOfDay ? "in the " + timeOfDay : "today"}.`
        };
      });

    // Attempt to enhance with AI
    try {
      if (places.length > 0) {
        const prompt = `Here are some ${category} near the user: ${JSON.stringify(places.map(p => p.name))}. 
        The time of day is ${timeOfDay}. 
        Write a very short, catchy 1-sentence personalized recommendation description for each place, and estimate a realistic rating out of 5.
        Respond ONLY in JSON format like this:
        { "enhanced": [ { "name": "Place Name", "description": "Short description.", "rating": 4.5 } ] }`;

        const completion = await openai.chat.completions.create({
          model: MODEL,
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        });

        const aiData = JSON.parse(completion.choices[0].message.content);
        if (aiData.enhanced && Array.isArray(aiData.enhanced)) {
          places = places.map(p => {
            const match = aiData.enhanced.find(e => e.name === p.name);
            if (match) {
              return { ...p, description: match.description, rating: match.rating || p.rating };
            }
            return p;
          });
        }
      }
    } catch (aiError) {
      console.log("AI Enhancement failed, using fallback descriptions.");
    }

    return res.json({ success: true, data: places });

  } catch (error) {
    console.error("Nearby Places Error:", error);
    return res.status(500).json({ success: false });
  }
});

// ===== RECOMMENDATIONS =====
exports.getRecommendations = asyncHandler(async (req, res) => {
  const { location } = req.query;
  
  if (!location) {
    return res.status(400).json({ success: false, message: "Location is required" });
  }

  try {
    const prompt = `Based on the user's home location of '${location}', suggest 5 great weekend getaway destinations.
    Respond ONLY in valid JSON format matching this exact structure:
    {
      "recommendations": [
        {
          "id": "rec-1",
          "title": "Mountain Retreat",
          "destination": "Shimla",
          "theme": "mountain"
        }
      ]
    }`;

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const data = JSON.parse(completion.choices[0].message.content);
    return res.json({ success: true, data: data.recommendations });
  } catch (error) {
    console.error("AI Recommendations Error:", error.message);
    
    // Fallback Mock Data
    const mockData = [
      { id: "rec-1", title: "Cultural Heritage Tour", destination: "Jaipur, India", theme: "heritage" },
      { id: "rec-2", title: "Weekend Beach Escape", destination: "Goa, India", theme: "beach" },
      { id: "rec-3", title: "Alpine Trekking", destination: "Manali, India", theme: "mountain" },
      { id: "rec-4", title: "Urban Exploration", destination: "Mumbai, India", theme: "city" },
      { id: "rec-5", title: "Serene Backwaters", destination: "Kerala, India", theme: "forest" }
    ];
    return res.json({ success: true, data: mockData });
  }
});