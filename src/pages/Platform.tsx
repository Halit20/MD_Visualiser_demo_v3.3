import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Upload, Activity, Database, Server, Shield, FileJson, FastForward, X, Layers, TrendingDown, Info, ChevronLeft, ChevronRight, Search, Menu, Columns, AlertCircle } from 'lucide-react';
import { SessionData, SessionSummary } from '../types';
import BodyMap from '../components/BodyMap';
import { cn } from '../utils';

// Import mock data directly to avoid fetch issues in dev environment
import mockSessionsList from '../../public/mock/sessions.json';
import mockSession01 from '../../public/mock/session_demo_01.json';
import mockSession02 from '../../public/mock/session_demo_02.json';
import mockSession03 from '../../public/mock/session_demo_03.json';

const mockSessionsMap: Record<string, any> = {
  'sess_001': mockSession01,
  'sess_002': mockSession02,
  'sess_003': mockSession03,
};

const formatRegionName = (region: string) => region.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

export default function Platform() {
  const [apiMode, setApiMode] = useState<boolean>(false);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [activeSession, setActiveSession] = useState<SessionData | null>(null);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [viewMode, setViewMode] = useState<'intensity' | 'relief'>('intensity');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [bodyView, setBodyView] = useState<'front' | 'back'>('front');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [uploadedSessionsData, setUploadedSessionsData] = useState<Record<string, SessionData>>({});
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  // Logout handler
  const handleLogout = () => {
    window.location.href = '/login';
  };

  // Load sessions list
  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      setError(null);
      try {
        if (apiMode) {
          const res = await fetch('/api/sessions');
          if (!res.ok) throw new Error(`Failed to fetch sessions (${res.status})`);
          
          const contentType = res.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            throw new Error("Expected JSON, but received HTML (likely SPA fallback)");
          }
          
          const data = await res.json();
          setSessions(data);
          if (data.length > 0 && !activeSession) {
            loadSession(data[0].id, true);
          }
        } else {
          // Use imported mock data
          setSessions(mockSessionsList as SessionSummary[]);
          if (mockSessionsList.length > 0 && !activeSession) {
            loadSession(mockSessionsList[0].id, false);
          }
        }
      } catch (err) {
        // We intentionally catch this when testing API mode without a backend
        if (apiMode) {
          setError("API endpoints not found. Falling back to Mock Mode.");
          setTimeout(() => setApiMode(false), 2000);
        } else {
          setError("Failed to load mock sessions.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [apiMode]);

  const loadSession = async (id: string, useApi: boolean, directData?: SessionData) => {
    setLoading(true);
    setIsPlaying(false);
    setCurrentFrameIndex(0);
    setCompareMode(false);
    setSelectedRegion(null);
    try {
      if (directData) {
        setActiveSession(directData);
      } else if (useApi) {
        const url = `/api/session/${id}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch session ${id}`);
        
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Expected JSON, but received HTML (likely SPA fallback)");
        }
        
        const data = await res.json();
        setActiveSession(data);
      } else {
        // Use imported mock data or previously uploaded data
        let data = mockSessionsMap[id] || uploadedSessionsData[id];
        
        if (!data) throw new Error(`Mock session ${id} not found`);
        setActiveSession(data as SessionData);
      }
    } catch (err) {
      // Silently handle the error in console to avoid platform warnings, just show in UI
      setError(`Failed to load session ${id}`);
    } finally {
      setLoading(false);
    }
  };

  // Playback logic
  useEffect(() => {
    let interval: number;
    if (isPlaying && activeSession) {
      interval = window.setInterval(() => {
        setCurrentFrameIndex((prev) => {
          if (prev >= activeSession.frames.length - 1) {
            return 0; // Loop back to start
          }
          return prev + 1;
        });
      }, 1500 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeSession, playbackSpeed]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        // Step 2 — Validate required fields
        const timeline = json.timeline || json.frames;
        if (!json.session_id || !timeline || !Array.isArray(timeline)) {
          throw new Error("Invalid session file\nRequired fields missing:\nsession_id\ntimeline\nregions");
        }
        
        for (const frame of timeline) {
          if (!frame.regions) {
            throw new Error("Invalid session file\nRequired fields missing:\nsession_id\ntimeline\nregions");
          }
        }

        // Step 3 — Convert timeline to internal frames
        const frames = timeline.map((frame: any, idx: number) => {
          const timepoint = frame.label || frame.time_key || `Week ${frame.week ?? idx}`;
          
          // Normalize treatments
          let treatment: string[] | undefined;
          if (frame.treatment) {
            treatment = Array.isArray(frame.treatment) ? frame.treatment : [frame.treatment];
          }

          // Normalize symptoms
          let symptoms: string[] | undefined;
          if (frame.symptoms) {
            symptoms = Array.isArray(frame.symptoms) ? frame.symptoms : [frame.symptoms];
          }

          // Normalize functional score
          const functional_score = frame.functional_score ?? frame.mobility_score ?? null;

          return {
            timepoint,
            intensities: frame.regions,
            functional_score,
            symptoms,
            treatment,
            pain_type_override: frame.pain_type_override
          };
        });

        // Extract regions
        const allowedRegions = new Set([
          'head', 'neck', 'chest', 'torso', 'left_arm', 'right_arm', 'left_leg', 'right_leg',
          'cervical', 'thoracic', 'lumbar', 'sacral', 'lumbar_left', 'lumbar_right', 'thoracic_left', 'thoracic_right'
        ]);
        const allRegions = new Set<string>();
        const unknownRegions = new Set<string>();
        const ambiguousRegions = new Set<string>();

        frames.forEach((f: any) => {
          if (f.intensities) {
            Object.keys(f.intensities).forEach(r => {
              if (allowedRegions.has(r)) {
                allRegions.add(r);
              } else if (r === 'leg' || r === 'arm') {
                ambiguousRegions.add(r);
                // Legacy fallback
                allRegions.add(`left_${r}`);
                allRegions.add(`right_${r}`);
                f.intensities[`left_${r}`] = f.intensities[r];
                f.intensities[`right_${r}`] = f.intensities[r];
                delete f.intensities[r];
              } else {
                unknownRegions.add(r);
              }
            });
          }
        });

        if (ambiguousRegions.size > 0) {
          console.warn(`Ambiguous region keys found: ${Array.from(ambiguousRegions).join(', ')}. Use left_*/right_*. Mapped to both sides for legacy support.`);
        }
        if (unknownRegions.size > 0) {
          console.warn(`Unknown regions ignored: ${Array.from(unknownRegions).join(', ')}`);
        }

        const regions = Array.from(allRegions);
        const sessionId = json.session_id;

        const newSessionData: SessionData = {
          schema_version: json.schema_version || "1.1",
          created_at: new Date().toISOString(),
          session_id: sessionId,
          patient_anonymous_id: json.patient_anonymous_id || `anon_${Math.floor(Math.random() * 9000) + 1000}`,
          condition: json.condition || json.condition_label,
          pain_type: json.pain_type || 'unknown',
          body_model: "adult_neutral",
          regions: regions,
          timeline: frames.map((f: any) => f.timepoint),
          metrics: {
            scale: "0-10",
            unit: "intensity"
          },
          frames: frames,
          notes: json.condition || json.condition_label ? `Condition: ${json.condition || json.condition_label}` : undefined,
          derived: {
            overall_trend: "Uploaded Session"
          }
        };

        const newSessionSummary: SessionSummary = {
          id: sessionId,
          patient_id: newSessionData.patient_anonymous_id,
          date: new Date().toISOString().split('T')[0],
          description: newSessionData.condition || `Uploaded: ${file.name}`,
          pain_type: newSessionData.pain_type
        };
        
        setUploadedSessionsData(prev => ({ ...prev, [sessionId]: newSessionData }));
        setSessions(prev => [newSessionSummary, ...prev]);
        
        // Auto-load the newly uploaded session
        loadSession(sessionId, false, newSessionData);
        setError(null);
        
      } catch (err: any) {
        setError(err.message || "Invalid JSON file uploaded.");
      }
    };
    reader.readAsText(file);
  };

  const currentIntensities: Record<string, number> = activeSession?.frames[currentFrameIndex]?.intensities || {};
  const initialIntensities: Record<string, number> = activeSession?.frames[0]?.intensities || {};
  
  const reliefData: Record<string, number> = {};
  if (activeSession) {
    for (const region of activeSession.regions) {
      const currVal = currentIntensities[region] || 0;
      const baseVal = initialIntensities[region] || 0;
      reliefData[region] = currVal - baseVal;
    }
  }

  const displayData = viewMode === 'intensity' ? currentIntensities : reliefData;

  const topRegions = (Object.entries(currentIntensities) as [string, number][])
    .filter(([region, val]) => val > 0 && activeSession?.regions.includes(region))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  let recoveryIndex = 0;
  let recoveryCategory = "No significant change";
  if (activeSession) {
    let baseSum = 0;
    let currSum = 0;
    let baseCount = 0;
    let currCount = 0;
    let newRegions = 0;
    let resolvedRegions = 0;
    let maxBase = 0;
    let maxCurr = 0;

    for (const region of activeSession.regions) {
      const baseVal = initialIntensities[region] || 0;
      const currVal = currentIntensities[region] || 0;
      
      if (baseVal > 0) {
        baseSum += baseVal;
        baseCount++;
        maxBase = Math.max(maxBase, baseVal);
      }
      if (currVal > 0) {
        currSum += currVal;
        currCount++;
        maxCurr = Math.max(maxCurr, currVal);
      }
      
      if (baseVal === 0 && currVal > 0) newRegions++;
      if (baseVal > 0 && currVal === 0) resolvedRegions++;
    }
    
    if (baseSum > 0 || currSum > 0) {
      const improvement = (baseSum - currSum) / Math.max(baseSum, 1);
      recoveryIndex = Math.round(improvement * 100);
      
      if (recoveryIndex >= 50 && newRegions === 0) {
        recoveryCategory = "Significant improvement";
      } else if (recoveryIndex >= 20 && newRegions <= 1) {
        recoveryCategory = "Moderate improvement";
      } else if (recoveryIndex <= -20 || (newRegions > resolvedRegions && currSum > baseSum)) {
        recoveryCategory = "Worsening pattern";
      } else if (newRegions > 0 && resolvedRegions > 0) {
        recoveryCategory = "Mixed progression";
      } else {
        recoveryCategory = "No significant change";
      }
    }
  }

  const filteredSessions = sessions.filter(s => 
    s.patient_id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen w-full bg-[#F6F3F1] text-[#1F1F1F] font-sans flex flex-col overflow-hidden">
      {/* A) Top "Instrument Bar" */}
      <header className="h-auto md:h-16 bg-[#FFFFFF] border-b border-[#ECE7E3] px-4 md:px-6 py-3 md:py-0 flex flex-col md:flex-row items-center justify-between shrink-0 z-20 shadow-sm relative gap-4 md:gap-0">
        <div className="flex items-center justify-between md:justify-start gap-5 w-full md:w-1/3">
          <div className="flex items-center gap-3.5">
            <button onClick={() => setDrawerOpen(!drawerOpen)} className="p-2 -ml-2 text-[#9A9A9A] hover:text-[#1F1F1F] hover:bg-[#F6F3F1] rounded-lg transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <img src="https://www.figma.com/api/mcp/asset/81e5d34f-0552-4253-99b7-28463e56866b" alt="LGS Logo" className="h-6 md:h-7 object-contain" referrerPolicy="no-referrer" />
            <h1 className="text-base md:text-lg font-bold tracking-tight text-[#1F1F1F] hidden sm:block">Medical Pain Visualizer</h1>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#FFF1E5] text-[#EE7B12] rounded-lg border border-[#EE7B12]/20 hidden sm:block">
              v3.0
            </span>
          </div>
          <div className="flex items-center bg-[#F6F3F1] rounded-xl p-1 border border-[#ECE7E3] shadow-inner md:hidden">
            <button
              onClick={() => setApiMode(false)}
              className={cn(
                "px-2 py-1 text-[10px] font-bold rounded-lg transition-all",
                !apiMode ? "bg-[#EE7B12] text-white shadow-md" : "text-[#9A9A9A] hover:text-[#1F1F1F]"
              )}
            >
              Mock
            </button>
            <button
              onClick={() => setApiMode(true)}
              className={cn(
                "px-2 py-1 text-[10px] font-bold rounded-lg transition-all",
                apiMode ? "bg-[#EE7B12] text-white shadow-md" : "text-[#9A9A9A] hover:text-[#1F1F1F]"
              )}
            >
              API
            </button>
          </div>
        </div>
        
        {activeSession && (
          <div className="w-full md:flex-1 flex justify-center items-center order-3 md:order-none overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
            <div className="flex items-center gap-3 md:gap-4 bg-[#F6F3F1] px-4 md:px-6 py-2 md:py-2.5 rounded-full border border-[#ECE7E3] shadow-sm whitespace-nowrap">
              <FileJson className="w-4 h-4 md:w-4.5 md:h-4.5 text-[#EE7B12]" />
              <span className="text-xs md:text-sm font-bold text-[#1F1F1F] tracking-wide">{activeSession.patient_anonymous_id}</span>
              <span className="text-[#ECE7E3] font-light">|</span>
              <span className="text-xs md:text-sm font-bold text-[#EE7B12] font-mono tracking-wide">{activeSession.frames[currentFrameIndex].timepoint}</span>
              
              {activeSession.pain_type && activeSession.pain_type !== 'unknown' && (
                <>
                  <span className="text-[#ECE7E3] font-light">|</span>
                  <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest bg-[#FFFFFF] text-[#666666] px-2 md:px-3 py-1 md:py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">
                    {activeSession.pain_type}
                  </span>
                </>
              )}
              
              <span className="text-[#ECE7E3] font-light">|</span>
              <span className={cn(
                "text-[9px] md:text-[10px] font-bold uppercase tracking-widest px-2 md:px-3 py-1 md:py-1.5 rounded-lg border shadow-sm flex items-center gap-1.5",
                recoveryIndex > 0 ? "bg-[#D1FAE5] text-[#10B981] border-[#10B981]/20" : 
                recoveryIndex < 0 ? "bg-red-50 text-red-600 border-red-500/20" : 
                "bg-[#F0EDE9] text-[#666666] border-[#ECE7E3]"
              )}>
                RI: <span className="font-mono text-[10px] md:text-xs">{recoveryIndex > 0 ? '+' : ''}{recoveryIndex}%</span>
              </span>
            </div>
          </div>
        )}
        
        <div className="hidden md:flex items-center justify-end gap-5 w-1/3">
          <button 
            onClick={() => setMethodologyOpen(true)}
            className="flex items-center gap-2 text-xs font-bold text-[#666666] hover:text-[#EE7B12] transition-colors"
          >
            <Info className="w-4 h-4" />
            <span>Methodology</span>
          </button>
          
          <div className="flex items-center gap-2 text-xs font-bold bg-[#F6F3F1] text-[#10B981] px-3 py-1.5 rounded-full border border-[#10B981]/20 shadow-sm">
            <Shield className="w-3.5 h-3.5" />
            <span>Privacy-first</span>
          </div>
          
          <div className="flex items-center bg-[#F6F3F1] rounded-xl p-1 border border-[#ECE7E3] shadow-inner">
            <button
              onClick={() => setApiMode(false)}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                !apiMode ? "bg-[#EE7B12] text-white shadow-md" : "text-[#9A9A9A] hover:text-[#1F1F1F]"
              )}
            >
              Mock
            </button>
            <button
              onClick={() => setApiMode(true)}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                apiMode ? "bg-[#EE7B12] text-white shadow-md" : "text-[#9A9A9A] hover:text-[#1F1F1F]"
              )}
            >
              API
            </button>
          </div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs font-bold text-[#666666] hover:text-red-500 transition-colors"
          >
            <span>Logout</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-red-900/80 backdrop-blur-md border border-red-500/50 px-4 py-2 rounded-lg z-50 shadow-xl flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <p className="text-red-200 text-sm whitespace-pre-line">{error}</p>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Overlay */}
        {drawerOpen && (
          <div 
            className="absolute inset-0 bg-black/20 z-20 md:hidden backdrop-blur-sm" 
            onClick={() => setDrawerOpen(false)} 
          />
        )}

        {/* B) Left "Session Drawer" */}
        <aside 
          className={cn(
            "bg-[#FFFFFF] border-r border-[#F6F3F1] flex flex-col transition-all duration-300 ease-in-out z-30 shadow-[4px_0_24px_rgba(0,0,0,0.1)] absolute md:relative h-full",
            drawerOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full opacity-0 overflow-hidden"
          )}
        >
          <div className="p-4 border-b border-[#F6F3F1]">
            <label className="flex flex-col items-center justify-center gap-2 w-full py-4 px-4 bg-gradient-to-br from-[#EE7B12] to-[#D66D0E] hover:from-[#F5821F] hover:to-[#EE7B12] text-white rounded-[16px] cursor-pointer transition-all shadow-md group">
              <div className="bg-white/20 p-2 rounded-full group-hover:scale-110 transition-transform">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center">
                <div className="font-semibold text-sm">Upload Patient Data</div>
                <div className="text-[10px] text-white/80 mt-0.5">JSON, CSV, XML</div>
              </div>
              <input type="file" className="hidden" accept=".json,.csv,.xml" onChange={handleFileUpload} />
            </label>
            
            <div className="mt-4 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9A9A]" />
              <input 
                type="text" 
                placeholder="Search sessions..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F6F3F1] border border-[#EE7B12]/20 rounded-[10px] pl-9 pr-3 py-2 text-sm text-[#1F1F1F] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#EE7B12] focus:ring-1 focus:ring-[#EE7B12] transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {loading && sessions.length === 0 ? (
              <div className="text-[#9A9A9A] text-sm animate-pulse p-2">Loading sessions...</div>
            ) : (
              filteredSessions.map(session => {
                const isActive = activeSession?.session_id === session.id;
                
                // Determine status dot color based on trend or description
                const isImproving = session.trend === 'improving' || session.description.toLowerCase().includes('relief') || session.id === 'sess_001';
                const isWorsening = session.trend === 'worsening' || session.description.toLowerCase().includes('acute');
                const statusColor = isImproving ? 'bg-[#10B981]' : isWorsening ? 'bg-red-500' : 'bg-amber-500';

                return (
                  <button
                    key={session.id}
                    onClick={() => loadSession(session.id, apiMode)}
                    className={cn(
                      "w-full text-left p-5 rounded-3xl transition-all border relative overflow-hidden group mb-3",
                      isActive 
                        ? "bg-[#FFF1E5] border-[#EE7B12]/40 shadow-sm" 
                        : "bg-transparent border-transparent hover:bg-[#F6F3F1] hover:border-[#ECE7E3]"
                    )}
                  >
                    {isActive && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#EE7B12]" />}
                    <div className="flex justify-between items-start mb-2 pl-2">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-3 h-3 rounded-full shadow-inner", statusColor)} />
                        <span className={cn("font-mono text-base font-bold tracking-wide", isActive ? "text-[#EE7B12]" : "text-[#1F1F1F]")}>
                          {session.patient_id}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#9A9A9A] tracking-wide mt-0.5">{session.date}</span>
                    </div>
                    <p className={cn("text-sm font-medium truncate pl-2 mb-3", isActive ? "text-[#1F1F1F]" : "text-[#666666]")}>{session.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-2 pl-2">
                      {session.primary_class && (
                        <span className="text-[10px] font-bold uppercase tracking-widest bg-white/80 text-[#666666] px-2.5 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">
                          {session.primary_class}
                        </span>
                      )}
                      {session.severity_level && (
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 rounded-lg border shadow-sm",
                          session.severity_level === 'high' ? "bg-red-50 text-red-600 border-red-100" :
                          session.severity_level === 'moderate' ? "bg-amber-50 text-amber-600 border-amber-100" :
                          "bg-blue-50 text-blue-600 border-blue-100"
                        )}>
                          {session.severity_level}
                        </span>
                      )}
                      {session.active_regions_count !== undefined && (
                        <span className="text-[10px] font-bold uppercase tracking-widest bg-white/80 text-[#666666] px-2.5 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm flex items-center gap-1">
                          <Activity className="w-3 h-3" />
                          {session.active_regions_count} Zones
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* C) Center "Viewer Stage" & D) Right "Control Stack" */}
        <main className="flex-1 flex flex-col relative bg-[#F6F3F1]">
          {activeSession ? (
            <div className="flex-1 flex flex-col md:flex-row relative overflow-y-auto md:overflow-hidden">
              
              {/* Viewer Stage */}
              <div className="w-full md:flex-1 relative flex flex-col items-center justify-center p-4 medical-grid-bg min-h-[500px] md:min-h-0 shrink-0 md:shrink">
                <div className="scan-line pointer-events-none z-0" />
                
                {/* Stage Header */}
                <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-10">
                  <div className="flex bg-white/80 backdrop-blur-md rounded-[10px] p-1 border border-[#ECE7E3] shadow-sm">
                    <button onClick={() => setBodyView('front')} className={cn("px-4 py-1.5 text-xs font-medium rounded-lg transition-all", bodyView === 'front' ? "bg-[#F0EDE9] text-[#1F1F1F] shadow-sm" : "text-[#666666] hover:text-[#1F1F1F]")}>Front</button>
                    <button onClick={() => setBodyView('back')} className={cn("px-4 py-1.5 text-xs font-medium rounded-lg transition-all", bodyView === 'back' ? "bg-[#F0EDE9] text-[#1F1F1F] shadow-sm" : "text-[#666666] hover:text-[#1F1F1F]")}>Back</button>
                  </div>
                  
                  {compareMode && (
                    <button onClick={() => setCompareMode(false)} className="flex items-center gap-2 text-[#666666] hover:text-[#1F1F1F] bg-white/80 backdrop-blur-md border border-[#ECE7E3] hover:bg-[#F0EDE9] px-4 py-2 rounded-[10px] transition-all shadow-sm text-sm font-medium">
                      <X className="w-4 h-4" /> Exit Compare
                    </button>
                  )}
                </div>

                {/* Body Map Area */}
                <div className="w-full h-full flex items-center justify-center relative z-10">
                  {compareMode ? (
                    <div className="flex flex-col xl:flex-row w-full justify-around items-center gap-8 px-4 md:px-8 h-full overflow-y-auto md:overflow-hidden py-8 md:py-0">
                      <div className="w-full xl:flex-1 flex flex-col items-center relative min-h-[500px] xl:h-full justify-center bg-white/80 backdrop-blur-sm rounded-[32px] border border-[#ECE7E3] p-8 shadow-md shrink-0">
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#FFF1E5] border border-[#EE7B12]/30 px-6 py-2 rounded-full text-sm font-bold text-[#EE7B12] backdrop-blur-md shadow-md z-20 whitespace-nowrap flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#EE7B12] shadow-[0_0_8px_rgba(238,123,18,0.5)]" />
                          BASELINE ({activeSession.frames[0].timepoint})
                        </div>
                        <BodyMap 
                          data={initialIntensities} 
                          mode="intensity" 
                          view={bodyView}
                          className="h-[80%] w-auto max-w-full" 
                          onRegionClick={setSelectedRegion}
                          selectedRegion={selectedRegion}
                          painType={activeSession.pain_type}
                        />
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-xl border border-[#ECE7E3] p-5 rounded-3xl shadow-xl z-20 w-80 transition-all hover:shadow-2xl">
                          <div className="flex justify-between items-center mb-4 border-b border-[#ECE7E3] pb-3">
                            <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Avg Intensity</span>
                            <span className="text-base font-mono font-bold text-[#1F1F1F] bg-[#F0EDE9] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">
                              {(Object.values(initialIntensities).reduce((a, b) => a + b, 0) / Math.max(Object.values(initialIntensities).filter(v => v > 0).length, 1)).toFixed(1)}
                            </span>
                          </div>
                          {activeSession.frames[0].functional_score !== undefined && activeSession.frames[0].functional_score !== null && (
                            <div className="flex justify-between items-center mb-4 border-b border-[#ECE7E3] pb-3">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Func. Score</span>
                              <span className="text-base font-mono font-bold text-[#1F1F1F] bg-[#F0EDE9] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{activeSession.frames[0].functional_score}/10</span>
                            </div>
                          )}
                          {activeSession.frames[0].treatment && activeSession.frames[0].treatment.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">Treatments</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[0].treatment.map((trt, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-[#FFF1E5] text-[#EE7B12] px-3 py-1.5 rounded-lg border border-[#EE7B12]/20 shadow-sm">{trt}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {activeSession.frames[0].symptoms && activeSession.frames[0].symptoms.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">Symptoms</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[0].symptoms.map((sym, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-[#F0EDE9] text-[#1F1F1F] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{sym}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="w-full xl:w-px h-px xl:h-2/3 bg-gradient-to-r xl:bg-gradient-to-b from-transparent via-[#ECE7E3] to-transparent relative shrink-0 my-8 xl:my-0">
                        <div className={cn(
                          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-xl border rounded-[32px] p-8 shadow-2xl w-56 text-center transition-all hover:scale-105 z-30",
                          recoveryIndex > 0 ? "border-[#10B981]/30 shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)]" : 
                          recoveryIndex < 0 ? "border-[#EF4444]/30 shadow-[0_20px_40px_-15px_rgba(239,68,68,0.15)]" : 
                          "border-[#ECE7E3] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]"
                        )}>
                          <div className="text-[11px] font-bold text-[#EE7B12] uppercase tracking-widest mb-4">Δ Summary</div>
                          <div className={cn(
                            "text-6xl font-mono font-bold mb-3 tracking-tighter",
                            recoveryIndex > 0 ? "text-[#10B981]" : recoveryIndex < 0 ? "text-[#EF4444]" : "text-[#1F1F1F]"
                          )}>
                            {recoveryIndex > 0 ? '+' : ''}{recoveryIndex}%
                          </div>
                          <div className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Recovery Index</div>
                        </div>
                      </div>
                      
                      <div className="w-full xl:flex-1 flex flex-col items-center relative min-h-[500px] xl:h-full justify-center bg-white/80 backdrop-blur-sm rounded-[32px] border border-[#ECE7E3] p-8 shadow-md shrink-0">
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#D1FAE5] border border-[#10B981]/20 px-6 py-2 rounded-full text-sm font-bold text-[#10B981] backdrop-blur-md shadow-md z-20 whitespace-nowrap flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                          CURRENT ({activeSession.frames[currentFrameIndex].timepoint})
                        </div>
                        <BodyMap 
                          data={currentIntensities} 
                          mode="intensity" 
                          view={bodyView}
                          className="h-[80%] w-auto max-w-full" 
                          onRegionClick={setSelectedRegion}
                          selectedRegion={selectedRegion}
                          painType={activeSession.pain_type}
                        />
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-xl border border-[#ECE7E3] p-5 rounded-3xl shadow-xl z-20 w-80 transition-all hover:shadow-2xl">
                          <div className="flex justify-between items-center mb-4 border-b border-[#ECE7E3] pb-3">
                            <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Avg Intensity</span>
                            <span className="text-base font-mono font-bold text-[#1F1F1F] bg-[#F0EDE9] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">
                              {(Object.values(currentIntensities).reduce((a, b) => a + b, 0) / Math.max(Object.values(currentIntensities).filter(v => v > 0).length, 1)).toFixed(1)}
                            </span>
                          </div>
                          {activeSession.frames[currentFrameIndex].functional_score !== undefined && activeSession.frames[currentFrameIndex].functional_score !== null && (
                            <div className="flex justify-between items-center mb-4 border-b border-[#ECE7E3] pb-3">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Func. Score</span>
                              <span className="text-base font-mono font-bold text-[#1F1F1F] bg-[#F0EDE9] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{activeSession.frames[currentFrameIndex].functional_score}/10</span>
                            </div>
                          )}
                          {activeSession.frames[currentFrameIndex].treatment && activeSession.frames[currentFrameIndex].treatment.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">Treatments</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[currentFrameIndex].treatment.map((trt, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-[#FFF1E5] text-[#EE7B12] px-3 py-1.5 rounded-lg border border-[#EE7B12]/20 shadow-sm">{trt}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {activeSession.frames[currentFrameIndex].symptoms && activeSession.frames[currentFrameIndex].symptoms.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">Symptoms</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[currentFrameIndex].symptoms.map((sym, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-[#F0EDE9] text-[#1F1F1F] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{sym}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {currentFrameIndex > 0 && activeSession.frames[currentFrameIndex].new_symptoms && activeSession.frames[currentFrameIndex].new_symptoms!.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">New Symptoms</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[currentFrameIndex].new_symptoms!.map((sym, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-500/20 shadow-sm">+ {sym}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {currentFrameIndex > 0 && activeSession.frames[currentFrameIndex].resolved_symptoms && activeSession.frames[currentFrameIndex].resolved_symptoms!.length > 0 && (
                            <div className="mt-4">
                              <span className="text-[10px] text-[#666666] font-bold uppercase tracking-widest block mb-3">Resolved</span>
                              <div className="flex flex-wrap gap-2">
                                {activeSession.frames[currentFrameIndex].resolved_symptoms!.map((sym, i) => (
                                  <span key={i} className="text-[11px] font-bold bg-[#D1FAE5] text-[#10B981] px-3 py-1.5 rounded-lg border border-[#10B981]/20 shadow-sm line-through decoration-[#10B981]/50">{sym}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative w-full h-full flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-[32px] border border-[#ECE7E3] shadow-md p-8 m-6">
                      <BodyMap 
                        data={displayData} 
                        mode={viewMode} 
                        view={bodyView}
                        className="h-[95%] w-auto max-w-full" 
                        onRegionClick={setSelectedRegion}
                        selectedRegion={selectedRegion}
                        painType={activeSession.pain_type}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* D) Right "Control Stack" */}
              <div className="w-full md:w-80 bg-white/50 backdrop-blur-xl border-t md:border-t-0 md:border-l border-[#ECE7E3] p-5 flex flex-col gap-5 md:overflow-y-auto z-10 custom-scrollbar shrink-0">
                
                {/* Mode Module */}
                <div className="instrument-panel p-1.5 flex flex-col gap-1.5 shrink-0">
                  <button 
                    onClick={() => setViewMode('intensity')} 
                    className={cn("instrument-button", viewMode === 'intensity' ? "active" : "text-[#666666]")}
                  >
                    <Layers className="w-4 h-4" /> Intensity
                  </button>
                  <button 
                    onClick={() => setViewMode('relief')} 
                    className={cn("instrument-button", viewMode === 'relief' ? "active" : "text-[#666666]")}
                  >
                    <TrendingDown className="w-4 h-4" /> Relief (Δ)
                  </button>
                </div>

                {/* Legend Module */}
                <div className="instrument-panel p-6 shrink-0">
                  <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                    {viewMode === 'intensity' ? 'Pain Intensity Scale' : 'Relief Delta Scale'}
                  </h4>
                  {viewMode === 'intensity' ? (
                    <div className="flex flex-col gap-3">
                      {[10, 8, 6, 4, 2, 0].map(val => (
                        <div key={val} className="flex items-center gap-3">
                          <div 
                            className="w-5 h-5 rounded shadow-inner border border-[#ECE7E3]"
                            style={{ backgroundColor: val === 0 ? '#F6F3F1' : val >= 7 ? 'rgba(239, 68, 68, 0.85)' : val >= 4 ? 'rgba(245, 184, 46, 0.85)' : 'rgba(59, 130, 246, 0.85)' }}
                          />
                          <span className="text-xs font-mono font-bold text-[#666666] w-4 text-right">{val}</span>
                          <span className="text-[10px] font-bold text-[#9A9A9A] uppercase ml-2">
                            {val === 0 ? 'None' : val >= 7 ? 'High' : val >= 4 ? 'Moderate' : 'Low'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3"><div className="w-5 h-5 rounded shadow-inner border border-[#ECE7E3] bg-[rgba(239,68,68,0.85)]" /><span className="text-xs font-mono font-bold text-[#666666]">Worse</span></div>
                      <div className="flex items-center gap-3"><div className="w-5 h-5 rounded shadow-inner border border-[#ECE7E3] bg-[#F6F3F1]" /><span className="text-xs font-mono font-bold text-[#666666]">0</span></div>
                      <div className="flex items-center gap-3"><div className="w-5 h-5 rounded shadow-inner border border-[#ECE7E3] bg-[rgba(59,130,246,0.5)]" /><span className="text-xs font-mono font-bold text-[#666666]">Better</span></div>
                      <div className="flex items-center gap-3"><div className="w-5 h-5 rounded shadow-inner border border-[#ECE7E3] bg-[rgba(59,130,246,0.9)]" /><span className="text-xs font-mono font-bold text-[#666666]">Relief</span></div>
                    </div>
                  )}
                </div>

                {/* Functional Limitation Module */}
                <div className="instrument-panel p-6 shrink-0">
                  <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                    Functional Limitation
                  </h4>
                  <div className="flex items-end gap-3 mb-4">
                    <span className="text-5xl font-mono font-bold text-[#1F1F1F] leading-none tracking-tight">
                      {activeSession.frames[currentFrameIndex].functional_score ?? '-'}
                    </span>
                    <span className="text-sm font-bold text-[#9A9A9A] mb-1">/ 10</span>
                    
                    {activeSession.frames[currentFrameIndex].functional_score !== undefined && 
                     activeSession.frames[0].functional_score !== undefined && 
                     currentFrameIndex > 0 && (
                      <span className={cn(
                        "text-xs font-mono px-3 py-1.5 rounded-lg mb-1 ml-auto font-bold shadow-sm",
                        (activeSession.frames[currentFrameIndex].functional_score! - activeSession.frames[0].functional_score!) < 0 ? "bg-[#D1FAE5] text-[#10B981] border border-[#10B981]/20" : 
                        (activeSession.frames[currentFrameIndex].functional_score! - activeSession.frames[0].functional_score!) > 0 ? "bg-red-50 text-red-600 border border-red-500/20" : "bg-[#F0EDE9] text-[#666666] border border-[#ECE7E3]"
                      )}>
                        Δ {(activeSession.frames[currentFrameIndex].functional_score! - activeSession.frames[0].functional_score!) > 0 ? '+' : ''}
                        {activeSession.frames[currentFrameIndex].functional_score! - activeSession.frames[0].functional_score!}
                      </span>
                    )}
                  </div>
                  {activeSession.frames[currentFrameIndex].functional_score !== undefined && (
                    <div className="text-xs text-[#666666] font-medium leading-relaxed bg-[#F6F3F1] p-4 rounded-xl border border-[#ECE7E3] shadow-inner">
                      {(() => {
                        const score = activeSession.frames[currentFrameIndex].functional_score;
                        if (score === undefined || score === null) return "No functional data available.";
                        if (score === 0) return "No functional limitation reported.";
                        if (score <= 2) return "Minimal functional limitation.";
                        if (score <= 5) return "Mild to moderate limitation.";
                        if (score <= 7) return "Moderate to significant limitation.";
                        return "Severe daily limitation.";
                      })()}
                    </div>
                  )}
                </div>

                {/* Symptoms Module */}
                <div className="instrument-panel p-6 shrink-0">
                  <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                    Symptom Profile
                  </h4>
                  
                  {activeSession.primary_class && (
                    <div className="mb-4">
                      <div className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest mb-2">Primary Class</div>
                      <span className="text-xs font-bold bg-[#F0EDE9] text-[#1F1F1F] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">
                        {activeSession.primary_class}
                      </span>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <div className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest mb-2">Active</div>
                      <div className="flex flex-wrap gap-2.5">
                        {activeSession.frames[currentFrameIndex].symptoms?.length ? (
                          activeSession.frames[currentFrameIndex].symptoms.map((sym, i) => (
                            <span key={i} className="text-[11px] uppercase tracking-wider bg-[#FFF1E5] text-[#EE7B12] px-3 py-1.5 rounded-lg border border-[#EE7B12]/20 font-bold shadow-sm">
                              {sym}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[#9A9A9A] italic font-medium">None reported</span>
                        )}
                      </div>
                    </div>

                    {currentFrameIndex > 0 && activeSession.frames[currentFrameIndex].new_symptoms && activeSession.frames[currentFrameIndex].new_symptoms!.length > 0 && (
                      <div>
                        <div className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest mb-2">New Since Baseline</div>
                        <div className="flex flex-wrap gap-2.5">
                          {activeSession.frames[currentFrameIndex].new_symptoms!.map((sym, i) => (
                            <span key={i} className="text-[11px] uppercase tracking-wider bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-500/20 font-bold shadow-sm">
                              + {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentFrameIndex > 0 && activeSession.frames[currentFrameIndex].resolved_symptoms && activeSession.frames[currentFrameIndex].resolved_symptoms!.length > 0 && (
                      <div>
                        <div className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest mb-2">Resolved</div>
                        <div className="flex flex-wrap gap-2.5">
                          {activeSession.frames[currentFrameIndex].resolved_symptoms!.map((sym, i) => (
                            <span key={i} className="text-[11px] uppercase tracking-wider bg-[#D1FAE5] text-[#10B981] px-3 py-1.5 rounded-lg border border-[#10B981]/20 font-bold shadow-sm line-through decoration-[#10B981]/50">
                              {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Treatments Module */}
                <div className="instrument-panel p-6 shrink-0">
                  <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                    Treatments
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {activeSession.frames[currentFrameIndex].treatment?.length ? (
                      activeSession.frames[currentFrameIndex].treatment.map((trt, i) => (
                        <span key={i} className="text-[11px] uppercase tracking-wider bg-[#FFF1E5] text-[#EE7B12] px-3 py-1.5 rounded-lg border border-[#EE7B12]/20 font-bold shadow-sm">
                          {trt}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#9A9A9A] italic font-medium">No treatments recorded</span>
                    )}
                  </div>
                </div>

                {/* Summary Module */}
                <div className="instrument-panel p-6 shrink-0">
                  <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                    Session Summary
                  </h4>
                  
                  <div className="flex gap-4 mb-5">
                    <div className="flex-1 bg-[#F6F3F1] p-3 rounded-xl border border-[#ECE7E3] flex flex-col items-center justify-center">
                      <span className="text-2xl font-mono font-bold text-[#1F1F1F]">{Object.values(currentIntensities).filter(v => v > 0).length}</span>
                      <span className="text-[9px] font-bold text-[#9A9A9A] uppercase tracking-widest mt-1 text-center">Active Zones</span>
                    </div>
                    <div className="flex-1 bg-[#F6F3F1] p-3 rounded-xl border border-[#ECE7E3] flex flex-col items-center justify-center">
                      <span className="text-sm font-bold text-[#1F1F1F] text-center leading-tight">
                        {topRegions.length > 0 ? formatRegionName(topRegions[0][0]) : 'None'}
                      </span>
                      <span className="text-[9px] font-bold text-[#9A9A9A] uppercase tracking-widest mt-1 text-center">Strongest</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest mb-4">Top Affected Regions</div>
                  <div className="space-y-2.5">
                    {topRegions.length > 0 ? topRegions.map(([region, val]) => {
                      const delta = val - (initialIntensities[region] || 0);
                      const isSelected = selectedRegion === region;
                      return (
                        <div 
                          key={region} 
                          onClick={() => setSelectedRegion(isSelected ? null : region)}
                          className={cn(
                            "flex items-center justify-between text-sm p-3 rounded-xl cursor-pointer transition-all border",
                            isSelected ? "bg-[#FFF1E5] border-[#EE7B12]/30 shadow-sm" : "bg-[#F6F3F1] hover:bg-[#F0EDE9] border-transparent"
                          )}
                        >
                          <span className={cn("font-bold text-xs", isSelected ? "text-[#EE7B12]" : "text-[#1F1F1F]")}>{formatRegionName(region)}</span>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-[#1F1F1F] text-sm">{val}</span>
                            {delta !== 0 && currentFrameIndex > 0 && (
                              <span className={cn("text-[10px] font-mono px-2 py-1 rounded-lg font-bold shadow-sm border", delta < 0 ? "bg-[#D1FAE5] text-[#10B981] border-[#10B981]/20" : "bg-red-50 text-red-600 border-red-500/20")}>
                                {delta > 0 ? '+' : ''}{delta}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }) : (
                      <div className="text-sm text-[#666666] italic font-medium">No pain reported</div>
                    )}
                  </div>
                  
                  {Object.values(currentIntensities).filter(v => v > 0).length > 0 && (
                    <div className="mt-5 pt-4 border-t border-[#ECE7E3]">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Pattern</span>
                        <span className="text-[10px] font-bold text-[#666666] bg-[#F0EDE9] px-2.5 py-1 rounded-lg border border-[#ECE7E3] uppercase tracking-widest shadow-sm">
                          {(() => {
                            const activeCount = Object.values(currentIntensities).filter(v => v > 0).length;
                            if (activeCount === 1) return "Localized";
                            if (activeCount <= 3) return "Multi-zone";
                            return "Diffuse";
                          })()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Trend Module */}
                <div className={cn("instrument-panel p-7 bg-gradient-to-br from-white shrink-0 shadow-sm", recoveryIndex > 0 ? "to-[#D1FAE5]/30 border-[#10B981]/30" : "to-[#FFF1E5]/30 border-[#EE7B12]/30")}>
                  <div className={cn("text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2", recoveryIndex > 0 ? "text-[#10B981]" : "text-[#EE7B12]")}>
                    <div className={cn("w-1 h-3 rounded-full", recoveryIndex > 0 ? "bg-[#10B981]" : "bg-[#EE7B12]")} />
                    Longitudinal Trend
                  </div>
                  <div className="text-xl font-bold text-[#1F1F1F] mb-4 leading-tight">{recoveryCategory}</div>
                  <div className="text-xs text-[#666666] font-bold flex items-center justify-between mb-4">
                    Recovery Index: 
                    <span className={cn("font-mono font-bold px-2.5 py-1.5 rounded-lg shadow-sm border", recoveryIndex > 0 ? "bg-[#D1FAE5] text-[#10B981] border-[#10B981]/20" : "bg-[#FFF1E5] text-[#EE7B12] border-[#EE7B12]/20")}>
                      {recoveryIndex > 0 ? '+' : ''}{recoveryIndex}%
                    </span>
                  </div>

                  {activeSession.derived?.burden_reduction !== undefined && (
                    <div className="space-y-2 pt-4 border-t border-[#ECE7E3]/50">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Burden Reduction</span>
                        <span className="text-xs font-mono font-bold text-[#1F1F1F]">{activeSession.derived.burden_reduction}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Active Zones</span>
                        <span className="text-xs font-mono font-bold text-[#1F1F1F]">-{activeSession.derived.active_zone_reduction}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Peak Severity</span>
                        <span className="text-xs font-mono font-bold text-[#1F1F1F]">-{activeSession.derived.peak_severity_reduction}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Data Quality Module */}
                {activeSession.data_quality && (
                  <div className="instrument-panel p-6 shrink-0 border-l-4 border-l-[#10B981]">
                    <h4 className="text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-5 flex items-center gap-2">
                      <div className="w-1 h-3 bg-[#EE7B12] rounded-full" />
                      Data Quality
                    </h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-[#F6F3F1] p-3 rounded-xl border border-[#ECE7E3]">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Extraction Confidence</span>
                        <span className="text-sm font-mono font-bold text-[#10B981]">{activeSession.data_quality.confidence}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Input Type</span>
                        <span className="text-xs font-bold text-[#1F1F1F] bg-[#F0EDE9] px-2.5 py-1 rounded-lg border border-[#ECE7E3] shadow-sm">{activeSession.data_quality.source}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-[#9A9A9A] font-bold uppercase tracking-widest">Completeness</span>
                        <span className="text-xs font-bold text-[#1F1F1F]">{activeSession.data_quality.completeness}</span>
                      </div>
                      {activeSession.data_quality.completeness !== "100%" && (
                        <div className="mt-2 text-[10px] font-bold text-amber-600 bg-amber-50 p-2.5 rounded-lg border border-amber-500/20 flex items-center gap-2">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Missing some historical data points
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#666666]">
              <Activity className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Select a session to view progression</p>
            </div>
          )}

          {/* Bottom "Timeline Rail" */}
          {activeSession && (
            <div className="h-auto md:h-32 bg-white border-t border-[#ECE7E3] flex flex-col md:flex-row items-center px-4 md:px-10 py-4 md:py-0 shrink-0 z-20 shadow-[0_-4px_24px_rgba(0,0,0,0.03)] overflow-x-auto">
              <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-12">
                
                {/* Playback Controls */}
                <div className="flex items-center gap-4 w-full md:w-auto justify-center md:justify-start">
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center bg-[#EE7B12] hover:bg-[#D66D0E] text-white rounded-full shadow-lg transition-all hover:scale-105 active:scale-95 shrink-0"
                  >
                    {isPlaying ? <Pause className="w-6 h-6 md:w-7 md:h-7" /> : <Play className="w-6 h-6 md:w-7 md:h-7 ml-1.5" />}
                  </button>
                  <div className="flex flex-col gap-2 ml-2 md:ml-4">
                    <div className="flex gap-1 md:gap-2">
                      <button onClick={() => { setIsPlaying(false); setCurrentFrameIndex(Math.max(0, currentFrameIndex - 1)); }} className="p-2 md:p-2.5 text-[#666666] hover:text-[#1F1F1F] hover:bg-[#F0EDE9] rounded-xl transition-colors">
                        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                      </button>
                      <button onClick={() => { setIsPlaying(false); setCurrentFrameIndex(Math.min(activeSession.frames.length - 1, currentFrameIndex + 1)); }} className="p-2 md:p-2.5 text-[#666666] hover:text-[#1F1F1F] hover:bg-[#F0EDE9] rounded-xl transition-colors">
                        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => setPlaybackSpeed(s => s === 1 ? 2 : 1)}
                    className="ml-2 md:ml-4 px-3 py-1.5 md:px-4 md:py-2 bg-[#F0EDE9] border border-[#ECE7E3] rounded-xl text-xs md:text-sm font-mono font-bold text-[#666666] hover:text-[#1F1F1F] hover:bg-[#ECE7E3] transition-colors shadow-sm"
                  >
                    {playbackSpeed}x
                  </button>
                </div>

                {/* Timeline Scrubber */}
                <div className="w-full md:flex-1 relative flex items-center h-full py-6 md:py-8 min-w-[300px] overflow-x-auto custom-scrollbar px-4 md:px-0">
                  {/* Base Rail */}
                  <div className="absolute left-0 right-0 h-3 bg-[#F0EDE9] rounded-full overflow-hidden shadow-inner border border-[#ECE7E3]/50">
                    <div 
                      className="h-full bg-gradient-to-r from-[#EE7B12] to-[#F5821F] transition-all duration-300 ease-out shadow-[0_0_10px_rgba(238,123,18,0.5)]"
                      style={{ width: `${(currentFrameIndex / (activeSession.frames.length - 1)) * 100}%` }}
                    />
                  </div>
                  
                  {/* Nodes */}
                  <div className="relative w-full flex justify-between items-center z-10">
                    {activeSession.frames.map((frame, idx) => {
                      const isActive = idx === currentFrameIndex;
                      const isPast = idx < currentFrameIndex;
                      const hasTreatment = frame.treatment && frame.treatment.length > 0;
                      
                      return (
                        <div key={idx} className="relative group flex flex-col items-center">
                          <button
                            onClick={() => { setIsPlaying(false); setCurrentFrameIndex(idx); }}
                            className="flex flex-col items-center relative outline-none"
                          >
                            <div className={cn(
                              "w-7 h-7 rounded-full transition-all duration-300 border-[6px] relative z-10",
                              isActive 
                                ? "bg-[#EE7B12] border-white scale-125 shadow-[0_4px_12px_rgba(238,123,18,0.4)]" 
                                : isPast 
                                  ? "bg-[#EE7B12] border-[#EE7B12] shadow-sm" 
                                  : "bg-white border-[#ECE7E3] group-hover:border-[#EE7B12]/50 shadow-sm"
                            )}>
                              {hasTreatment && (
                                <div className="absolute -top-3.5 -right-3.5 w-4.5 h-4.5 bg-[#F5821F] rounded-full border-2 border-white shadow-sm flex items-center justify-center">
                                  <span className="text-[9px] text-white font-bold leading-none">+</span>
                                </div>
                              )}
                            </div>
                            
                            <div className={cn(
                              "absolute top-12 whitespace-nowrap flex flex-col items-center transition-colors",
                              isActive ? "text-[#EE7B12]" : "text-[#666666] group-hover:text-[#1F1F1F]"
                            )}>
                              <span className="text-sm font-bold tracking-wide">{frame.timepoint}</span>
                              {idx === 0 && <span className="text-[10px] uppercase tracking-widest opacity-70 mt-1.5 font-bold">Baseline</span>}
                              {idx === activeSession.frames.length - 1 && <span className="text-[10px] uppercase tracking-widest opacity-70 mt-1.5 font-bold">Current</span>}
                            </div>
                          </button>

                          {/* Tooltip */}
                          <div className="absolute bottom-full mb-6 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 w-64 bg-white/95 backdrop-blur-xl border border-[#ECE7E3] shadow-2xl rounded-3xl p-5 text-left left-1/2 -translate-x-1/2">
                            <div className="text-xs font-bold text-[#EE7B12] uppercase tracking-widest mb-4 border-b border-[#ECE7E3] pb-3">
                              {frame.timepoint}
                            </div>
                            
                            {frame.functional_score !== undefined && frame.functional_score !== null && (
                              <div className="flex justify-between items-center mb-4 border-b border-[#ECE7E3] pb-3">
                                <span className="text-[10px] font-bold text-[#666666] uppercase tracking-widest">Func. Score</span>
                                <span className="text-sm font-mono font-bold text-[#1F1F1F] bg-[#F0EDE9] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{frame.functional_score}/10</span>
                              </div>
                            )}
                            
                            {frame.treatment && frame.treatment.length > 0 && (
                              <div className="mb-4">
                                <span className="text-[10px] font-bold text-[#666666] uppercase tracking-widest block mb-3">Treatments</span>
                                <div className="flex flex-wrap gap-2">
                                  {frame.treatment.map((trt, i) => (
                                    <span key={i} className="text-[11px] font-bold bg-[#FFF1E5] text-[#EE7B12] px-3 py-1.5 rounded-lg border border-[#EE7B12]/20 shadow-sm">{trt}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {frame.symptoms && frame.symptoms.length > 0 && (
                              <div>
                                <span className="text-[10px] font-bold text-[#666666] uppercase tracking-widest block mb-3">Symptoms</span>
                                <div className="flex flex-wrap gap-2">
                                  {frame.symptoms.map((sym, i) => (
                                    <span key={i} className="text-[11px] font-bold bg-[#F0EDE9] text-[#666666] px-3 py-1.5 rounded-lg border border-[#ECE7E3] shadow-sm">{sym}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {(!frame.treatment?.length && !frame.symptoms?.length && frame.functional_score === undefined) && (
                              <div className="text-xs text-[#9A9A9A] italic font-medium">No additional data</div>
                            )}
                            
                            {/* Tooltip Arrow */}
                            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-5 h-5 bg-white/95 backdrop-blur-xl border-b border-r border-[#ECE7E3] rotate-45 shadow-sm" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compare Toggle */}
                <div className="flex items-center gap-4 pl-10 border-l border-[#ECE7E3]">
                  <button 
                    onClick={() => setCompareMode(!compareMode)}
                    className={cn(
                      "flex items-center gap-3 px-8 py-4 rounded-2xl font-bold uppercase tracking-widest transition-all duration-300 shadow-md border group relative overflow-hidden",
                      compareMode 
                        ? "bg-[#EE7B12] text-white border-[#EE7B12] shadow-[0_8px_24px_rgba(238,123,18,0.4)] scale-[1.02]" 
                        : "bg-white text-[#1F1F1F] border-[#ECE7E3] hover:border-[#EE7B12]/50 hover:bg-[#FFF1E5] hover:text-[#EE7B12] hover:shadow-[0_4px_16px_rgba(238,123,18,0.15)]"
                    )}
                  >
                    {!compareMode && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />}
                    <Columns className={cn("w-5 h-5 transition-transform duration-300", compareMode ? "rotate-90" : "group-hover:scale-110")} />
                    <span className="relative z-10">{compareMode ? 'Exit Compare' : 'Compare Baseline'}</span>
                  </button>
                </div>
                
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Methodology Modal */}
      {methodologyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh] border border-[#ECE7E3]">
            <div className="flex items-center justify-between p-8 border-b border-[#ECE7E3] bg-[#F6F3F1]">
              <div className="flex items-center gap-5">
                <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-[#ECE7E3]">
                  <Database className="w-7 h-7 text-[#EE7B12]" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#1F1F1F] tracking-tight">Data Processing Methodology</h2>
                  <p className="text-sm text-[#666666] mt-1.5 font-medium">How LGS Medical Pain Visualizer processes and standardizes patient data</p>
                </div>
              </div>
              <button 
                onClick={() => setMethodologyOpen(false)}
                className="p-3 text-[#9A9A9A] hover:text-[#1F1F1F] hover:bg-[#ECE7E3] rounded-full transition-colors"
              >
                <X className="w-7 h-7" />
              </button>
            </div>
            
            <div className="p-12 overflow-y-auto custom-scrollbar flex-1 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 relative">
                {[
                  { step: "01", title: "Patient Input", desc: "Patient submits unstructured text, voice notes, or standard forms describing their pain, symptoms, and functional limitations.", icon: <FileJson className="w-6 h-6" /> },
                  { step: "02", title: "LGS Processing", desc: "The LGS engine extracts anatomical regions, pain intensity (0-10), symptom characteristics, and treatments using advanced NLP.", icon: <Search className="w-6 h-6" /> },
                  { step: "03", title: "Clinical Output", desc: "Data is standardized and mapped to the 3D body model, generating a structured clinical summary and visual heatmap.", icon: <Activity className="w-6 h-6" /> },
                  { step: "04", title: "Longitudinal Tracking", desc: "Sequential sessions are compared to calculate recovery indices, track symptom progression, and evaluate treatment efficacy over time.", icon: <TrendingDown className="w-6 h-6" /> }
                ].map((item, i) => (
                  <div key={i} className="relative z-10 flex flex-col items-start bg-[#F6F3F1] p-8 rounded-3xl border border-[#ECE7E3] shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-2xl bg-white text-[#EE7B12] flex items-center justify-center mb-6 border border-[#ECE7E3] shadow-sm">
                      {item.icon}
                    </div>
                    <div className="text-[10px] font-bold text-[#EE7B12] uppercase tracking-widest mb-3">Step {item.step}</div>
                    <h3 className="text-xl font-serif font-bold text-[#1F1F1F] mb-3">{item.title}</h3>
                    <p className="text-sm text-[#666666] leading-relaxed font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="bg-[#F6F3F1] p-8 rounded-3xl border border-[#ECE7E3]">
                  <h3 className="text-base font-bold text-[#1F1F1F] mb-6 flex items-center gap-3">
                    <div className="w-2 h-5 bg-[#EE7B12] rounded-full" />
                    Pain Intensity Mapping
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ECE7E3] bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-[#F6F3F1] shadow-inner border border-[#ECE7E3]" />
                        <span className="text-sm font-bold text-[#1F1F1F]">None</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#666666]">0</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ECE7E3] bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-[rgba(59,130,246,0.85)] shadow-inner" />
                        <span className="text-sm font-bold text-[#1F1F1F]">Low</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#666666]">1 - 3</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ECE7E3] bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-[rgba(245,184,46,0.85)] shadow-inner" />
                        <span className="text-sm font-bold text-[#1F1F1F]">Moderate</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#666666]">4 - 6</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ECE7E3] bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-[rgba(239,68,68,0.85)] shadow-inner" />
                        <span className="text-sm font-bold text-[#1F1F1F]">High</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#666666]">7 - 9</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ECE7E3] bg-white shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full bg-[rgba(185,28,28,0.95)] shadow-inner" />
                        <span className="text-sm font-bold text-[#1F1F1F]">Extreme</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-[#666666]">10</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-[#F6F3F1] p-8 rounded-3xl border border-[#ECE7E3] flex flex-col">
                  <h3 className="text-base font-bold text-[#1F1F1F] mb-6 flex items-center gap-3">
                    <div className="w-2 h-5 bg-[#EE7B12] rounded-full" />
                    Clinical Disclaimer & Security
                  </h3>
                  <div className="bg-white border border-[#ECE7E3] rounded-2xl p-6 space-y-6 shadow-sm flex-1">
                    <div className="flex gap-5">
                      <Shield className="w-7 h-7 text-[#10B981] shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-[#1F1F1F] mb-1.5">Privacy-First Handling</div>
                        <div className="text-xs text-[#666666] leading-relaxed font-medium">All patient identifiers are stripped during the extraction phase. Only anonymized IDs are stored. System is GDPR and HIPAA-ready.</div>
                      </div>
                    </div>
                    <div className="h-px bg-[#ECE7E3] w-full" />
                    <div className="flex gap-5">
                      <Server className="w-7 h-7 text-[#EE7B12] shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-[#1F1F1F] mb-1.5">Secure Processing</div>
                        <div className="text-xs text-[#666666] leading-relaxed font-medium">Data is processed in memory and transmitted via TLS 1.3. At-rest data is encrypted using AES-256.</div>
                      </div>
                    </div>
                    <div className="h-px bg-[#ECE7E3] w-full" />
                    <div className="flex gap-5">
                      <Activity className="w-7 h-7 text-[#3B82F6] shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-[#1F1F1F] mb-1.5">Non-Diagnostic Tool</div>
                        <div className="text-xs text-[#666666] leading-relaxed font-medium">This platform is a visualization and monitoring system. It does not provide medical diagnosis. It assists researchers and clinicians in interpretation of symptom progression.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-8 border-t border-[#ECE7E3] bg-[#F6F3F1] flex justify-end">
              <button 
                onClick={() => setMethodologyOpen(false)}
                className="px-10 py-4 bg-[#EE7B12] hover:bg-[#D66D0E] text-white text-base font-bold rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
