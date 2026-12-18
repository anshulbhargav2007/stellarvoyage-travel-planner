import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../context/AuthContext';

// Fix for default Leaflet markers in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to dynamically update map view
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 13);
  }, [center, map]);
  return null;
};

const ExploreNearby = ({ userLat, userLon }) => {
  const { token, user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('restaurants');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState(new Set((user?.savedPlaces || []).map(p => p.id)));

  const categories = [
    { id: 'restaurants', label: 'Restaurants', icon: 'restaurant' },
    { id: 'cafes', label: 'Cafes', icon: 'local_cafe' },
    { id: 'parks', label: 'Parks', icon: 'park' },
    { id: 'attractions', label: 'Attractions', icon: 'attractions' },
    { id: 'shopping', label: 'Shopping', icon: 'shopping_bag' }
  ];

  useEffect(() => {
    const fetchPlaces = async () => {
      if (!userLat || !userLon) return;
      setLoading(true);
      
      const hour = new Date().getHours();
      let timeOfDay = 'day';
      if (hour < 11) timeOfDay = 'morning';
      else if (hour > 18) timeOfDay = 'evening';

      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/ai/nearby?lat=${userLat}&lon=${userLon}&category=${activeCategory}&timeOfDay=${timeOfDay}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setPlaces(data.data);
        }
      } catch (e) {
        console.error("Failed to fetch nearby places", e);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, [userLat, userLon, activeCategory, token]);

  const handleSave = async (place) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/saved-places`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ place })
      });
      const data = await res.json();
      if (data.success) {
        setSavedIds(prev => {
          const newSet = new Set(prev);
          if (newSet.has(place.id)) newSet.delete(place.id);
          else newSet.add(place.id);
          return newSet;
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openDirections = (lat, lon) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`, '_blank');
  };

  if (!userLat || !userLon) return null;

  return (
    <div className="mb-16 glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden border border-white/10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-6">
        <div>
          <h2 className="text-2xl font-h2 text-white flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-cyan-400">radar</span>
            Discover Nearby Places
          </h2>
          <p className="text-white/60 text-sm">AI-powered recommendations based on your real-time location.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all ${
                activeCategory === cat.id 
                  ? 'bg-cyan-500 text-slate-900 shadow-[0_0_15px_rgba(34,211,238,0.4)]' 
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Map View */}
        <div className="w-full lg:w-1/2 h-[400px] rounded-2xl overflow-hidden border border-white/10 relative z-10">
          <MapContainer center={[userLat, userLon]} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            {/* Using a dark themed tile layer */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap contributors &copy; CARTO'
            />
            <MapUpdater center={[userLat, userLon]} />
            
            {/* User Location Marker */}
            <Marker position={[userLat, userLon]}>
              <Popup className="text-slate-900 font-bold">You are here</Popup>
            </Marker>

            {/* Place Markers */}
            {places.map(place => (
              <Marker key={place.id} position={[place.lat, place.lon]}>
                <Popup>
                  <div className="p-1">
                    <strong className="text-slate-900 block mb-1">{place.name}</strong>
                    <button onClick={() => openDirections(place.lat, place.lon)} className="text-xs text-blue-600 hover:underline">Get Directions</button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Results List */}
        <div className="w-full lg:w-1/2 flex flex-col gap-4 max-h-[400px] overflow-y-auto hide-scrollbar pr-2 relative z-10">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-cyan-400 animate-spin">refresh</span>
            </div>
          ) : places.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-black/20 rounded-2xl border border-white/5">
              <span className="material-symbols-outlined text-4xl text-white/20 mb-2">location_off</span>
              <p className="text-white/50">No {activeCategory} found nearby.</p>
            </div>
          ) : (
            places.map(place => (
              <div key={place.id} className="bg-black/40 border border-white/5 p-5 rounded-2xl hover:border-cyan-400/30 transition-colors group">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-white font-bold text-lg">{place.name}</h4>
                  <div className="flex items-center gap-1 bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded text-xs font-bold">
                    <span className="material-symbols-outlined text-[14px]">star</span>
                    {place.rating}
                  </div>
                </div>
                <p className="text-white/60 text-sm mb-4 leading-relaxed italic border-l-2 border-cyan-400/30 pl-3">
                  "{place.description}"
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-white/40 text-xs flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">directions_walk</span>
                    {place.distance} away
                  </span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleSave(place)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                        savedIds.has(place.id) ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-white/5 text-white/50 hover:text-rose-400 border-white/10 hover:border-rose-400/30'
                      }`}
                      title="Save Place"
                    >
                      <span className="material-symbols-outlined text-[18px]">favorite</span>
                    </button>
                    <button 
                      onClick={() => openDirections(place.lat, place.lon)}
                      className="bg-white/5 hover:bg-cyan-500 hover:text-slate-900 border border-white/10 text-white/70 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Directions
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ExploreNearby;
