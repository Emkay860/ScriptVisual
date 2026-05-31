import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { 
  Film, 
  Sparkles, 
  Image as ImageIcon, 
  RefreshCw, 
  Download, 
  Upload, 
  Sliders, 
  Palette, 
  FileText, 
  X, 
  Check, 
  AlertCircle, 
  Eye, 
  Printer, 
  Edit3,
  BookOpen,
  User,
  Settings,
  HelpCircle,
  Video,
  Database
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Storyboard, StoryboardPanel, VisualStyle } from "./types";

// Setup preset scripts for easy testing
const PRESET_SCRIPTS = [
  {
    id: "neon-runners",
    title: "Neon Runners (Cyberpunk Action)",
    subtitle: "Ext. Road - Night",
    icon: "🚀",
    text: `SCENE 1: EXT. NEO-TOKYO STREETS - NIGHT
The rain slices down, bouncing off neon billboards and reflecting on the wet, asphalt street. A young woman with electric blue hair and a glowing leather jacket runs frantically down a narrow alley. 

SCENE 2: EXT. COALITION BUILDING - CLOSE UP
A swarm of miniature, insect-like surveillance drones buzz past, scanning the dark corners with crimson searchlights. Their sensors beep aggressively.

SCENE 3: EXT. ROOFTOP CORNER - WIDE SHOT
She reaches the end of the alleyway, finding herself trapped at the edge of a sheer corporate rooftop. She looks down into the dizzying abyss of the city, clutching a silver memory core to her chest.

SCENE 4: EXT. CLOUDS ABOVE THE CITY - MEDIUM SHOT
The headlights of a hovering tactical transport vehicle break through the fog, blinding her. A stern-faced corporate officer demands surrender through a high-frequency megaphone.`
  },
  {
    id: "last-alchemist",
    title: "The Alchemist's Study (Fantasy Cozy)",
    subtitle: "Int. Study - Sunlight",
    icon: "🔮",
    text: `SCENE 1: INT. DUSTY CHAMBER - ESTABLISHING SHOT
Morning sunbeams pierce through high gothic windows, illuminating millions of floating dust motes and rows of ancient leather-bound books.

SCENE 2: INT. ALCHEMY TABLE - MEDIUM CLOSE UP
An old wizened alchemist with silver hair and a crimson felt cloak carefully drips a single drop of glowing, cyan elixir into a bubbling emerald vial.

SCENE 3: INT. DUSTY CHAMBER - CLOSE UP
The vial reacts instantly, emitting a soft puff of violet smoke shaped like a miniature dragon that briefly dances above the bubbling glass.

SCENE 4: INT. WINDOWSILL - EYE LEVEL
A cozy ginger tabby cat curled on dry herb bottles nearby yawns lazily, completely unfazed by the magic light, blinking in the warm morning sun.`
  },
  {
    id: "brew-joy",
    title: "Commercial: Brewed Joy (Cozy Home)",
    subtitle: "Int. Bedroom / Kitchen",
    icon: "☕",
    text: `SCENE 1: INT. COZY BEDROOM - CLOSE UP
An alarm clock reads 6:30 AM in a soft amber glow. A young father sleepy-smiles and gently stretches under deep linen sheets.

SCENE 2: INT. SUNLIT KITCHEN - WIDE SHOT
A sleek matte-black espresso machine is boiling. The first gold-brown drop of espresso drips slowly into a white ceramic mug, steam rising in the golden shafts of morning light.

SCENE 3: INT. KITCHEN TABLE - MEDIUM SHOT
He holds the steaming mug in both hands, taking a warm, comforting sip. Outside the bay window, cherry blossom leaves sway in a gentle spring wind.

SCENE 4: EXT. COZY FRONT PORCH - POINT OF VIEW
A dog sits happily next to the morning newspaper, tail wagging in anticipation of their morning walk.`
  }
];

// Stylized visual styles to match the bento design instructions
const VISUAL_STYLES: VisualStyle[] = [
  {
    id: "cinematic",
    name: "Cinematic Film",
    description: "Detailed film stills with warm, dramatic lighting & film grain.",
    previewUrl: "https://picsum.photos/seed/storyboards_cine/400/225"
  },
  {
    id: "comic-book",
    name: "Graphic Novel",
    description: "Bold hand-drawn illustrated look with clean ink lines.",
    previewUrl: "https://picsum.photos/seed/storyboards_comic/400/225"
  },
  {
    id: "watercolor",
    name: "Storybook Watercolor",
    description: "Artistic storybook feel with soft textures & washes.",
    previewUrl: "https://picsum.photos/seed/storyboards_water/400/225"
  },
  {
    id: "cyberpunk-concept",
    name: "Cyberpunk Art",
    description: "Concept art with glowing neon accents & moody shadows.",
    previewUrl: "https://picsum.photos/seed/storyboards_cyber/400/225"
  },
  {
    id: "pencil-sketch",
    name: "Graphite Sketch",
    description: "Detailed monochrome pencil drawing with fine hatching.",
    previewUrl: "https://picsum.photos/seed/storyboards_sketch/400/225"
  },
  {
    id: "modern-flat",
    name: "Minimalist Vector",
    description: "Modern flat graphic illustration with pastel backgrounds.",
    previewUrl: "https://picsum.photos/seed/storyboards_flat/400/225"
  }
];

export default function App() {
  const [scriptText, setScriptText] = useState<string>("");
  const [selectedStyle, setSelectedStyle] = useState<string>("cinematic");
  const [numPanels, setNumPanels] = useState<number>(4);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  
  // File drag & drop references
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef<number>(0);

  // Active modal or picture zoom state
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  // Quick preset loader
  const handleLoadPreset = (text: string) => {
    setScriptText(text.trim());
    setGlobalError(null);
  };

  // Drag and Drop File Handlers
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDraggingFile(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
    dragCounterRef.current = 0;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        readFile(file);
      } else {
        setGlobalError("Only plain text (.txt) script files are supported.");
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      readFile(files[0]);
    }
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && typeof event.target.result === "string") {
        setScriptText(event.target.result.trim());
        setGlobalError(null);
      }
    };
    reader.readAsText(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Generate the main storyboard frame sequence structure from the script using server API
  const handleAnalyzeScript = async () => {
    if (!scriptText.trim()) {
      setGlobalError("Please type, paste, or upload a script before analyzing.");
      return;
    }

    setIsAnalyzing(true);
    setGlobalError(null);
    setStoryboard(null);

    try {
      const response = await fetch("/api/parse-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText,
          style: selectedStyle,
          numPanels
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data: Storyboard = await response.json();
      
      // Enforce unique, reactive structure inside panels
      const activePanels = data.panels.map(panel => ({
        ...panel,
        imageUrl: undefined,
        isGenerating: false,
        error: undefined
      }));

      setStoryboard({
        title: data.title || "Storyboard Frame Sequence",
        panels: activePanels
      });
    } catch (err: any) {
      console.error(err);
      setGlobalError(err.message || "Something went wrong while analyzing the script.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate an individual panel image
  const handleGeneratePanelImage = async (panelIndex: number) => {
    if (!storyboard) return;

    setStoryboard(prev => {
      if (!prev) return null;
      const updatedPanels = [...prev.panels];
      updatedPanels[panelIndex] = {
        ...updatedPanels[panelIndex],
        isGenerating: true,
        error: undefined
      };
      return { ...prev, panels: updatedPanels };
    });

    const targetPanel = storyboard.panels[panelIndex];

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: targetPanel.imagePrompt,
          aspectRatio: "16:9"
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed image server call: ${response.status}`);
      }

      const result = await response.json();

      setStoryboard(prev => {
        if (!prev) return null;
        const updatedPanels = [...prev.panels];
        updatedPanels[panelIndex] = {
          ...updatedPanels[panelIndex],
          imageUrl: result.imageUrl,
          isGenerating: false
        };
        return { ...prev, panels: updatedPanels };
      });
    } catch (err: any) {
      console.error(err);
      setStoryboard(prev => {
        if (!prev) return null;
        const updatedPanels = [...prev.panels];
        updatedPanels[panelIndex] = {
          ...updatedPanels[panelIndex],
          isGenerating: false,
          error: err.message || "Failed to generate image panel."
        };
        return { ...prev, panels: updatedPanels };
      });
    }
  };

  // Run sequential generation of all panel images that are currently blank
  const handleGenerateAllImages = async () => {
    if (!storyboard) return;

    for (let i = 0; i < storyboard.panels.length; i++) {
      const panel = storyboard.panels[i];
      if (!panel.imageUrl && !panel.isGenerating) {
        await handleGeneratePanelImage(i);
      }
    }
  };

  // Manual local text editing of prompts for finer refinement
  const handlePromptUpdate = (panelIndex: number, newPrompt: string) => {
    setStoryboard(prev => {
      if (!prev) return null;
      const updatedPanels = [...prev.panels];
      updatedPanels[panelIndex] = {
        ...updatedPanels[panelIndex],
        imagePrompt: newPrompt
      };
      return { ...prev, panels: updatedPanels };
    });
  };

  // Download individual frame helper
  const handleDownloadImage = (base64Data: string, filename: string) => {
    const link = document.createElement("a");
    link.href = base64Data;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* 1. LEFT SIDEBAR PANEL */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950/40 p-5 flex flex-col shrink-0">
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-indigo-600/30">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white leading-tight">ScriptVisual</h1>
            <span className="text-[10px] text-slate-500 font-mono">Bento Director Suite</span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 space-y-6">
          
          {/* Preset Scripts Block */}
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-2">Preset Screenplays</p>
            <div className="space-y-1.5">
              {PRESET_SCRIPTS.map(preset => {
                const isActive = scriptText.trim().startsWith(preset.text.substring(0, 40).trim());
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleLoadPreset(preset.text)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all group cursor-pointer ${
                      isActive 
                        ? "bg-slate-900 border-slate-700 text-slate-100 ring-1 ring-indigo-500/30" 
                        : "border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{preset.icon}</span>
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold truncate leading-tight">{preset.title.split(" (")[0]}</p>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{preset.subtitle}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Workspace State */}
          <div className="space-y-2.5 pt-2">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold ml-2">Active Spec</p>
            <div className="p-3.5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Resolution
                </span>
                <span className="font-mono text-slate-200 font-bold">16:9 HD</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                  Design Style
                </span>
                <span className="text-indigo-400 font-semibold text-xs uppercase font-mono bg-indigo-500/10 px-1.5 py-0.5 rounded">
                  {selectedStyle}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Model Engine
                </span>
                <span className="font-mono text-slate-300">Imagen 3.0</span>
              </div>
            </div>
          </div>

        </div>

        {/* User Block Profile Panel at Bottom (personalized for the user) */}
        <div className="mt-8 pt-4 border-t border-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-800 border border-slate-800 flex items-center justify-center text-white/90 font-bold shadow-md shadow-indigo-600/15">
            KM
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-slate-200 truncate" title="kareemmajid86@gmail.com">Kareem Majid</p>
            <p className="text-[10px] text-slate-500">Director Plan</p>
          </div>
        </div>

      </aside>

      {/* 2. MAIN BENTO GRID WORKSPACE */}
      <main className="flex-1 flex flex-col p-4 md:p-6 overflow-x-hidden space-y-6">
        
        {/* Dynamic Studio Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Creative Draft
              </span>
              <span className="text-slate-500 text-xs font-mono">• Active Session</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5">
              {storyboard ? storyboard.title : "Workspace Board Canvas"}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {storyboard 
                ? `Draft v3.0 • ${storyboard.panels.length} sequential storyboard scenes ready for rendering.` 
                : "A custom bento utility to turn screenplays and commercial scripts into cinematic storyboard drafts."}
            </p>
          </div>

          {/* Top Actions Pane */}
          {storyboard && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleGenerateAllImages}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-500/10 cursor-pointer flex items-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate All Empty Frames</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-800 transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Storyboard</span>
              </button>
            </div>
          )}
        </header>

        {/* Outer Bento Container Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          
          {/* COLUMN 1: CONTROLS & SETTINGS (4 Cols on desktop) */}
          <div className="md:col-span-4 space-y-5">
            
            {/* Bento Block 1: SCRIPT SOURCE INPUT CARD */}
            <div className="bg-slate-900/40 rounded-2xl border border-slate-800/80 p-5 flex flex-col space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Script Source</h3>
                </div>
                <button
                  onClick={triggerFileInput}
                  className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer border border-indigo-500/20"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload .txt</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".txt"
                  className="hidden"
                />
              </div>

              {/* Text Area & Drag Box */}
              <div
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border border-slate-800 rounded-xl p-1 bg-slate-950/40 transition-all ${
                  isDraggingFile ? "ring-2 ring-indigo-500 border-indigo-500/50" : ""
                }`}
              >
                <textarea
                  value={scriptText}
                  onChange={(e) => setScriptText(e.target.value)}
                  placeholder="Paste your movie script, video outline, or ad copy here. You can also drag-and-drop a .txt script file directly onto this canvas."
                  className="w-full h-56 p-3 bg-transparent text-slate-200 text-xs placeholder:text-slate-600 focus:outline-none focus:ring-0 resize-y font-mono leading-relaxed scrollbar-thin"
                />

                {isDraggingFile && (
                  <div className="absolute inset-0 bg-indigo-650/15 backdrop-blur-xs flex flex-col items-center justify-center pointer-events-none rounded-xl">
                    <div className="bg-indigo-600 p-2 rounded-full text-white mb-2 shadow-lg animate-bounce">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-indigo-200 bg-slate-900 px-2.5 py-1 rounded-full border border-indigo-500/30">
                      Import Script File
                    </span>
                  </div>
                )}
              </div>

              {/* Status footer tag inside block */}
              <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-center space-x-2.5">
                <Database className="w-4 h-4 text-indigo-400 shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-[11px] font-bold text-indigo-300 leading-none">Inference Pipeline Active</p>
                  <p className="text-[10px] text-indigo-300/60 truncate mt-0.5">Dual-agents ready for screenplay analysis</p>
                </div>
              </div>
            </div>

            {/* Bento Block 2: GENERATION PREFERENCES */}
            <div className="bg-slate-900/40 rounded-2xl border border-slate-800/80 p-5 space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Storyboard Settings</h3>
              </div>

              {/* Sequence Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>Panels Sequence Length</span>
                  <span className="font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded text-[11px]">
                    {numPanels} Frames
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="8"
                  step="1"
                  value={numPanels}
                  onChange={(e) => setNumPanels(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <p className="text-[10px] text-slate-500 leading-snug">
                  Choose how many continuous frames your director parses from the script.
                </p>
              </div>

              {/* Style Grid Gallery */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Artistic Rendering Style</span>
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto scrollbar-thin pr-1">
                  {VISUAL_STYLES.map(style => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`relative overflow-hidden text-left p-2.5 rounded-xl border transition-all text-xs flex flex-col justify-between h-[76px] group cursor-pointer ${
                        selectedStyle === style.id
                          ? "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/30"
                          : "border-slate-800 bg-slate-950/45 hover:bg-slate-900/60"
                      }`}
                    >
                      <div className="w-full">
                        <div className="flex items-center justify-between">
                          <span className={`font-semibold text-[11px] ${selectedStyle === style.id ? 'text-indigo-300' : 'text-slate-300'}`}>
                            {style.name}
                          </span>
                          {selectedStyle === style.id && (
                            <div className="bg-indigo-600 text-white p-0.5 rounded-full scale-75">
                              <Check className="w-2.5 h-2.5" />
                            </div>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-500 group-hover:text-slate-400 leading-tight mt-1 line-clamp-2">
                          {style.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Draw Action Button */}
              <button
                type="button"
                onClick={handleAnalyzeScript}
                disabled={isAnalyzing || !scriptText.trim()}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs tracking-wide uppercase transition-all text-center flex items-center justify-center space-x-2 ${
                  isAnalyzing || !scriptText.trim()
                    ? "bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 cursor-pointer"
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Screenplay...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-indigo-200" />
                    <span>Draw Storyboard Canvas</span>
                  </>
                )}
              </button>
            </div>

            {/* Error Panel Container */}
            {globalError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 p-4 rounded-2xl flex items-start space-x-3 text-xs leading-relaxed animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block text-rose-300 uppercase tracking-wide text-[10px]">Processing Fail</span>
                  <p className="text-slate-300 leading-normal">{globalError}</p>
                </div>
              </div>
            )}
          </div>

          {/* COLUMN 2: WORKING RESULTS CANVAS (8 Cols on desktop) */}
          <div className="md:col-span-8">
            
            {/* A. TEXT ANALYSIS ACTIVE STATE */}
            {isAnalyzing && (
              <div className="bg-slate-900/30 rounded-2xl border border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
                    <Sparkles className="w-8 h-8 text-indigo-400 animate-spin" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-slate-900 border border-slate-800 p-1.5 rounded-full">
                    <Video className="w-4 h-4 text-indigo-400" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-slate-100 mb-1.5 uppercase tracking-wide">Segmenting Act Structures</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Our director agent is reading timestamps, planning sequence angles, calculating audio effects, and drafting high-fidelity prompts for Imagen rendering.
                </p>
                <div className="mt-8 w-44 bg-slate-800 rounded-full h-1 overflow-hidden">
                  <div className="bg-indigo-500 h-full w-2/3 rounded-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-500" style={{ backgroundSize: '200% 100%' }}></div>
                </div>
              </div>
            )}

            {/* B. INITIAL STATE AT FIRST LOAD */}
            {!storyboard && !isAnalyzing && (
              <div className="bg-slate-900/30 rounded-2xl border border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
                <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-6">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-slate-100 mb-1.5 uppercase tracking-wide">Empty Canvas</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mb-8">
                  No script outline loaded. Pick a sample screenplay in the sidebar or paste custom copy on the left pane to initialize.
                </p>
                
                {/* Visual Bento Helper representation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md w-full">
                  <div className="border border-slate-800 bg-slate-900/40 p-4 rounded-xl text-left">
                    <div className="text-indigo-400 font-bold text-xs mb-1 uppercase tracking-wide">1. Outline Breakdown</div>
                    <span className="text-[11px] text-slate-500 leading-relaxed block">
                      Script split into structured timelines detailing camera framing, dialogue scripts, and music cues.
                    </span>
                  </div>
                  <div className="border border-slate-800 bg-slate-900/40 p-4 rounded-xl text-left">
                    <div className="text-indigo-400 font-bold text-xs mb-1 uppercase tracking-wide">2. Imagen 3.0 Rendering</div>
                    <span className="text-[11px] text-slate-500 leading-relaxed block">
                      Individual high-fidelity visuals drafted in tandem. Tweak prompt texts freely for refined outputs.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* C. ACTIVE STORYBOARD TIMELINE SEQUENCE */}
            {storyboard && !isAnalyzing && (
              <div className="space-y-5">
                
                {/* Main chronological outline stack */}
                <div className="space-y-5 print:space-y-8">
                  {storyboard.panels.map((panel, index) => (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.08 }}
                      key={panel.panelNumber}
                      className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-0 group print:break-inside-avoid print:border-slate-800"
                    >
                      
                      {/* Left Pane - Visual Drawing View (Span 5) */}
                      <div className="md:col-span-5 bg-slate-950/60 border-b md:border-b-0 md:border-r border-slate-800/80 p-5 flex flex-col items-center justify-center min-h-[220px] relative">
                        
                        {/* Frame Tag Badge */}
                        <div className="absolute top-4 left-4 z-10">
                          <span className="text-[9px] font-mono font-bold tracking-widest bg-slate-950 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded bg-slate-900/90 text-[10px]">
                            FRAME {String(panel.panelNumber).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Image Output State */}
                        {panel.imageUrl ? (
                          <div className="w-full h-full flex flex-col items-center justify-between space-y-3">
                            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-slate-800 shadow-sm transition-all">
                              <img
                                src={panel.imageUrl}
                                alt={`Storyboard card frame ${panel.panelNumber}`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.01]"
                              />
                              <div className="absolute inset-0 bg-slate-950/0 hover:bg-slate-950/20 transition-all flex items-center justify-center opacity-0 hover:opacity-100 backdrop-blur-xs">
                                <button
                                  type="button"
                                  onClick={() => setZoomedImageUrl(panel.imageUrl || null)}
                                  className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 rounded-lg shadow-md transition-all text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Preview Frame</span>
                                </button>
                              </div>
                            </div>
                            
                            {/* Action overlay tools */}
                            <div className="w-full flex items-center justify-between text-[10px] font-medium text-slate-500 px-1 print:hidden pt-1">
                              <button
                                type="button"
                                onClick={() => handleGeneratePanelImage(index)}
                                className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center space-x-1 cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>Re-generate</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadImage(panel.imageUrl || "", `${storyboard.title.replace(/\s+/g, '_')}_Frame_${panel.panelNumber}.jpg`)}
                                className="text-slate-400 hover:text-slate-200 hover:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-800/80 transition-all inline-flex items-center space-x-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>Save Frame</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center p-4 py-8 flex flex-col items-center max-w-[260px] w-full">
                            {panel.isGenerating ? (
                              <div className="py-4 space-y-4">
                                <div className="relative">
                                  <div className="w-10 h-10 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin"></div>
                                </div>
                                <div className="text-xs font-semibold text-slate-400 animate-pulse">Rendering art panel...</div>
                              </div>
                            ) : (
                              <>
                                <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mb-3.5">
                                  <ImageIcon className="w-4.5 h-4.5" />
                                </div>
                                <h4 className="text-[11px] font-bold text-slate-400 mb-1 leading-snug">Visual Image Pending</h4>
                                <p className="text-[10px] text-slate-500 mb-4 leading-normal">
                                  Trigger the generation engine to illustrate scene notes.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleGeneratePanelImage(index)}
                                  className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm hover:shadow-indigo-500/10 flex items-center justify-center space-x-1.5 cursor-pointer print:hidden"
                                >
                                  <Sparkles className="w-3 h-3 text-indigo-200" />
                                  <span>Generate Frame</span>
                                </button>
                              </>
                            )}

                            {panel.error && (
                              <div className="mt-3 text-[10px] text-rose-400 bg-rose-500/5 border border-rose-500/20 p-2 rounded-lg leading-snug">
                                {panel.error}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right Pane - Metadata specifications (Span 7) */}
                      <div className="md:col-span-7 p-5 md:p-6 space-y-4 flex flex-col justify-between">
                        
                        {/* Camera details */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-mono font-bold">
                            <span className="uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                              {panel.shotType}
                            </span>
                            <span className="uppercase bg-slate-800 text-slate-400 border border-slate-700/50 px-2 py-0.5 rounded">
                              {panel.cameraAngle}
                            </span>
                          </div>

                          <div className="pt-0.5">
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                              Action & Stage Notes
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed font-sans">
                              {panel.visualDescription}
                            </p>
                          </div>
                        </div>

                        {/* Audio & scripts cues */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800">
                          {panel.dialogue ? (
                            <div className="space-y-1">
                              <span className="text-[9px] font-bold text-slate-550 uppercase tracking-widest block text-slate-500">Overlay Voiceover</span>
                              <div className="relative pl-2.5 border-l border-indigo-500/40">
                                <p className="text-[10px] text-slate-400 italic leading-snug">
                                  "{panel.dialogue}"
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest block">Voiceover</span>
                              <span className="text-[10px] text-slate-600 italic">No narration script</span>
                            </div>
                          )}

                          {panel.soundEffects ? (
                            <div className="space-y-1">
                              <span className="text-[9px] font-bold text-slate-550 uppercase tracking-widest block text-slate-500">Music Cues SFX</span>
                              <p className="text-[10px] text-slate-400 font-medium font-mono leading-tight">
                                🎵 {panel.soundEffects}
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest block text-slate-500">Sound FX</span>
                              <span className="text-[10px] text-slate-600 italic">Silent scene</span>
                            </div>
                          )}
                        </div>

                        {/* Interactive prompt editor */}
                        <div className="pt-2.5 border-t border-slate-800 print:hidden">
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 focus-within:text-indigo-400">
                            <span className="flex items-center space-x-1">
                              <Edit3 className="w-3 h-3 text-slate-500" />
                              <span>Custom Rendering Prompt</span>
                            </span>
                          </div>
                          <textarea
                            value={panel.imagePrompt}
                            onChange={(e) => handlePromptUpdate(index, e.target.value)}
                            rows={2}
                            className="w-full p-2 bg-slate-950/50 text-[10px] text-slate-500 font-mono border border-slate-800 focus:border-indigo-500 focus:text-slate-300 rounded-lg focus:outline-none transition-all resize-none leading-relaxed"
                          />
                        </div>
                      </div>

                    </motion.div>
                  ))}
                </div>

                {/* Reset board action */}
                <div className="flex justify-center pt-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setStoryboard(null);
                      setScriptText("");
                    }}
                    className="px-4.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-slate-100 font-bold text-xs rounded-xl border border-slate-800 transition-all cursor-pointer inline-flex items-center space-x-1.5"
                  >
                    <span>Clear Workspace</span>
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      {/* FULL-SCREEN IMAGE LIGHTBOX MODAL */}
      <AnimatePresence>
        {zoomedImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImageUrl(null)}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl relative border border-slate-800"
            >
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="absolute top-4 right-4 bg-slate-950/60 p-2 text-white/80 hover:text-white rounded-full border border-white/10 hover:bg-slate-950 transition-all cursor-pointer z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="aspect-[16/9] w-full">
                <img
                  src={zoomedImageUrl}
                  alt="Zoomed storyboard master sequence"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-slate-300">
                <span className="text-xs font-semibold flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                  <span>Cinematic wide 16:9</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleDownloadImage(zoomedImageUrl, "storyboard_master_frame.jpg")}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Original</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
