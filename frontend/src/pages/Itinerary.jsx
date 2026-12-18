import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const mockItinerary = {
  id: '123',
  title: 'New Delhi & Mumbai',
  estimatedBudget: 50000,
  days: [
    {
      id: 'day-1',
      dayNumber: 1,
      theme: 'Old Delhi Heritage',
      activities: [
        { id: 'act-1', title: 'Breakfast at Chandni Chowk', description: 'Iconic Parathas and Jalebis', icon: 'restaurant', location: 'Chandni Chowk, New Delhi', estimatedCost: 500 },
        { id: 'act-2', title: 'Visit to Red Fort', description: 'Mughal architectural marvel', icon: 'fort', location: 'Red Fort, New Delhi', estimatedCost: 800 },
        { id: 'act-3', title: 'Evening at India Gate', description: 'Stroll along the Rajpath', icon: 'explore', location: 'India Gate, New Delhi', estimatedCost: 0 },
      ]
    }
  ]
};

const Itinerary = () => {
  const location = useLocation();
  const [itinerary, setItinerary] = useState(location.state?.itinerary || mockItinerary);
  const [isExporting, setIsExporting] = useState(false);

  // Calculate total cost
  const totalCost = itinerary.days.reduce((total, day) => {
    return total + day.activities.reduce((sum, act) => sum + (act.estimatedCost || 0), 0);
  }, 0);

  const budgetPercentage = Math.min((totalCost / itinerary.estimatedBudget) * 100, 100);

  const onDragEnd = (result) => {
    const { source, destination } = result;

    // Dropped outside the list
    if (!destination) return;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const sourceDayIndex = itinerary.days.findIndex(d => d.id === source.droppableId);
    const destDayIndex = itinerary.days.findIndex(d => d.id === destination.droppableId);

    const sourceDay = itinerary.days[sourceDayIndex];
    const destDay = itinerary.days[destDayIndex];

    const sourceActivities = Array.from(sourceDay.activities);
    const [removed] = sourceActivities.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceActivities.splice(destination.index, 0, removed);
      const newDays = [...itinerary.days];
      newDays[sourceDayIndex] = { ...sourceDay, activities: sourceActivities };
      setItinerary({ ...itinerary, days: newDays });
    } else {
      const destActivities = Array.from(destDay.activities);
      destActivities.splice(destination.index, 0, removed);
      
      const newDays = [...itinerary.days];
      newDays[sourceDayIndex] = { ...sourceDay, activities: sourceActivities };
      newDays[destDayIndex] = { ...destDay, activities: destActivities };
      
      setItinerary({ ...itinerary, days: newDays });
    }
    
    // In a real app, trigger a PUT request here to update the backend
  };

  const exportPDF = async () => {
    setIsExporting(true);
    try {
      const element = document.getElementById('itinerary-content');
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#10131a' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('StellarVoyage_Itinerary.pdf');
    } catch (error) {
      console.error("Failed to export PDF", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-container-max mx-auto px-8 py-12 w-full">
      {location.state?.isGuest && (
        <div className="mb-8 bg-cyan-500/10 border border-cyan-400/30 rounded-2xl p-4 flex items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-cyan-400 text-3xl">info</span>
            <div>
              <h3 className="text-white font-bold text-lg">You're exploring as a guest!</h3>
              <p className="text-white/70 text-sm">Log in to save your itineraries, get verified homestay bookings, and unlock specific pricing.</p>
            </div>
          </div>
          <Link to="/login" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-2 rounded-xl font-bold transition-colors whitespace-nowrap">
            Log In Now
          </Link>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="font-h1 text-h2 mb-2">Your Itinerary: {itinerary.title}</h1>
          
          {/* Budget Progress Bar */}
          <div className="mt-4 max-w-md">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white/60">Estimated Cost: <span className="text-cyan-400 font-bold">₹{totalCost.toLocaleString()}</span></span>
              <span className="text-white/60">Budget: ₹{itinerary.estimatedBudget.toLocaleString()}</span>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${budgetPercentage > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-cyan-400 to-purple-500'}`} 
                style={{ width: `${budgetPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button className="px-4 py-2 rounded-xl glass-card text-white/70 hover:text-white flex items-center gap-2 transition-colors">
            <span className="material-symbols-outlined">share</span>
            Share
          </button>
          <button 
            onClick={exportPDF}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/50 flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined">{isExporting ? 'hourglass_empty' : 'download'}</span>
            {isExporting ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div id="itinerary-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
        <DragDropContext onDragEnd={onDragEnd}>
          {itinerary.days.map((day) => (
            <div key={day.id} className="flex flex-col gap-6 relative">
              {/* Timeline Line */}
              <div className="absolute left-[39px] top-20 bottom-0 w-0.5 bg-white/10 z-0 hidden lg:block"></div>
              
              <div className="glass-card glass-card-accent p-6 rounded-2xl border-l-4 border-l-cyan-400 relative z-10 bg-[#10131a]/80 backdrop-blur-xl">
                <div className="flex justify-between items-center mb-6">
                  <span className="font-h3 text-h3 text-cyan-400">Day {day.dayNumber}</span>
                  <span className="text-label-sm uppercase tracking-widest text-white/40">{day.theme}</span>
                </div>

                <Droppable droppableId={day.id}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps} 
                      ref={provided.innerRef}
                      className={`space-y-4 min-h-[100px] transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-white/5' : ''}`}
                    >
                      {day.activities.map((activity, index) => (
                        <Draggable key={activity.id} draggableId={activity.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`p-4 rounded-xl border group relative transition-transform ${snapshot.isDragging ? 'bg-slate-800 border-cyan-400 shadow-2xl scale-105 z-50' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                            >
                              <div className="flex gap-4 items-start">
                                {/* Drag Handle */}
                                <div 
                                  {...provided.dragHandleProps}
                                  className="mt-1 cursor-grab text-white/20 hover:text-white/60 transition-colors"
                                >
                                  <span className="material-symbols-outlined text-xl">drag_indicator</span>
                                </div>
                                
                                <span className="material-symbols-outlined text-purple-400 mt-1">{activity.icon}</span>
                                <div className="flex-1">
                                  <h4 className="font-h3 text-[18px] mb-1">{activity.title}</h4>
                                  <p className="text-sm text-on-surface-variant mb-3">{activity.description}</p>
                                  
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-cyan-400">₹{activity.estimatedCost}</span>
                                    {/* Map Integration Snippet */}
                                    {(activity.mapsLink || activity.location) && (
                                      <a 
                                        href={activity.mapsLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="text-[10px] uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded flex items-center gap-1 transition-colors"
                                      >
                                        <span className="material-symbols-outlined text-[12px]">map</span>
                                        View on Map
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
                
                <button className="w-full mt-6 py-3 rounded-xl border border-dashed border-white/20 text-white/40 hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-400/5 transition-all flex justify-center items-center gap-2 font-bold text-sm">
                  <span className="material-symbols-outlined text-lg">add_circle</span> Add Activity
                </button>
              </div>
            </div>
          ))}
        </DragDropContext>
      </div>
    </div>
  );
};

export default Itinerary;
