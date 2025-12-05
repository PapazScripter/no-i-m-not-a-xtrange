import React, { useState, useEffect, useRef } from 'react';
import { CharacterId, CharacterData, GameState, CurrentVisitor, InspectionTool } from './types';
import { CHARACTERS, ASSETS, DAILY_RULES, TOTAL_DAYS, VISITORS_PER_DAY, PLAYER_QUESTIONS, ENERGY_COSTS } from './constants';
import { generateCharacterResponse, generateInspectionResult } from './services/geminiService';
import { playAmbience, stopAmbience, initAudio, playSFX } from './services/audioService';
import { DialogueBox } from './components/DialogueBox';
import { CharacterView } from './components/CharacterView';

// Helper to get random character
const getRandomCharacter = (excludeIds: string[] = []): CharacterData => {
  const available = Object.values(CHARACTERS).filter(c => !excludeIds.includes(c.id));
  if (available.length === 0) return Object.values(CHARACTERS)[0];
  return available[Math.floor(Math.random() * available.length)];
};

// Helper to get random questions
const getRandomQuestions = (count: number): string[] => {
  const shuffled = [...PLAYER_QUESTIONS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const App: React.FC = () => {
  // --- STATE ---
  const [gameState, setGameState] = useState<GameState>({
    screen: 'start',
    day: 1,
    playerAlive: true,
    visitorsHandled: 0,
    visitorsToday: 0,
    score: 0,
    dailyRule: DAILY_RULES[0],
    residents: [],
    familyCount: 5,
    energy: 100,
    maxEnergy: 100
  });

  const [currentVisitor, setCurrentVisitor] = useState<CurrentVisitor | null>(null);
  const [currentOptions, setCurrentOptions] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [scanMode, setScanMode] = useState(false);
  const [view, setView] = useState<'door' | 'living_room' | 'bedroom' | 'kitchen'>('door');
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);
  const [roomMessage, setRoomMessage] = useState<string | null>(null);
  const [energyFlash, setEnergyFlash] = useState(false);
  const [isKnocking, setIsKnocking] = useState(false);
  
  // --- EFFECTS ---
  
  // Audio Ambience Management
  useEffect(() => {
    if (gameState.screen === 'gameplay') {
       // Map view to audio type
       playAmbience(view);
    } else {
       stopAmbience();
    }
  }, [view, gameState.screen]);

  // --- HELPERS ---
  const consumeEnergy = (amount: number): boolean => {
    if (gameState.energy >= amount) {
      setGameState(prev => ({ ...prev, energy: prev.energy - amount }));
      return true;
    } else {
      setEnergyFlash(true);
      setTimeout(() => setEnergyFlash(false), 500);
      playSFX('error');
      return false;
    }
  };

  const handleDrinkDoubleCup = () => {
     if (gameState.energy >= gameState.maxEnergy) {
         setRoomMessage("ENERGIA JÁ ESTÁ CHEIA!");
         playSFX('error');
         return;
     }

     setGameState(prev => ({
         ...prev,
         energy: Math.min(prev.maxEnergy, prev.energy + 50)
     }));
     playSFX('drink');
     setRoomMessage("GLUG GLUG... ENERGIA RESTAURADA.");
     setTimeout(() => setRoomMessage(null), 2000);
  };

  // --- GAME LOOP LOGIC ---

  const startGame = () => {
    initAudio(); // Initialize audio context on first user interaction
    playSFX('click');
    setGameState({
      screen: 'newspaper',
      day: 1,
      playerAlive: true,
      visitorsHandled: 0,
      visitorsToday: 0,
      score: 0,
      dailyRule: DAILY_RULES[0],
      residents: [],
      familyCount: 5,
      energy: 100,
      maxEnergy: 100
    });
  };

  const processNightPhase = () => {
    playSFX('click');
    // Calculate damage from Xtranges in the house
    let damage = 0;
    let report = [];

    gameState.residents.forEach(r => {
      if (r.isXtrange) {
        damage++;
        report.push(`${r.character.name} was an Xtrange.`);
      }
    });

    const newFamilyCount = gameState.familyCount - damage;

    if (newFamilyCount <= 0) {
       setGameState(prev => ({
         ...prev,
         screen: 'gameover',
         gameOverReason: "Todos os seus familiares foram mortos pelos Estranhos que você deixou entrar."
       }));
    } else {
       setGameState(prev => ({
         ...prev,
         screen: 'night_report',
         familyCount: newFamilyCount,
         // We might want to remove discovered Xtranges or keep them? 
         // For gameplay difficulty, let's say they disappear after killing, or you have to find them.
         // Let's keep them but give a hint in the report.
         gameOverReason: damage > 0 ? `Você perdeu ${damage} membro(s) da família esta noite.` : "Noite segura. Sem baixas."
       }));
    }
  };

  const startNextDay = () => {
    playSFX('click');
    if (gameState.day >= TOTAL_DAYS) {
      setGameState(prev => ({ ...prev, screen: 'victory' }));
      return;
    }
    const nextDay = gameState.day + 1;
    setGameState(prev => ({
      ...prev,
      screen: 'newspaper',
      day: nextDay,
      visitorsToday: 0,
      dailyRule: DAILY_RULES.find(r => r.day === nextDay) || DAILY_RULES[0],
      energy: 100 // Refill Energy
    }));
    
    // Clear door for next day
    setCurrentVisitor(null);
    setView('door');
    setRoomMessage(null);
  };

  const spawnVisitor = () => {
    const char = getRandomCharacter();
    
    // Configured Logic: Specific characters are ALWAYS Xtrange
    const alwaysXtrangeList = [CharacterId.MATHEUS, CharacterId.CASHLEY, CharacterId.VINICIUS];
    
    let isXtrange = false;
    if (alwaysXtrangeList.includes(char.id)) {
      isXtrange = true;
    } else {
      isXtrange = Math.random() > 0.5; // 50% chance for others
    }
    
    // Pick a starting quote
    const quote = char.baseQuotes[Math.floor(Math.random() * char.baseQuotes.length)];
    
    setCurrentVisitor({
      id: Date.now().toString(),
      character: char,
      isXtrange: isXtrange,
      anomalyType: isXtrange ? gameState.dailyRule?.mechanic || 'unknown' : null,
      status: 'waiting',
      location: 'door',
      chatHistory: [{ sender: 'visitor', text: quote }]
    });

    // TRIGGER VISUAL SHAKE AND AUDIO
    setIsKnocking(true);
    playSFX('knock');
    setTimeout(() => setIsKnocking(false), 500);

    setCurrentOptions(getRandomQuestions(3));
    // Do not change screen, assume we are in gameplay
  };

  const handleNextVisitor = () => {
    // Check if day is over (Shift complete)
    if (gameState.visitorsToday + 1 >= VISITORS_PER_DAY) {
       // Stop spawning. Shift is done.
       setGameState(prev => ({ ...prev, visitorsToday: prev.visitorsToday + 1 }));
       setCurrentVisitor(null);
       // We do NOT trigger Night Phase automatically anymore. 
       // User sees "SHIFT ENDED" on door view.
    } else {
      setGameState(prev => ({ ...prev, visitorsToday: prev.visitorsToday + 1 }));
      spawnVisitor();
    }
  };

  const handleDoorDecision = (allowed: boolean) => {
    if (!currentVisitor) return;

    if (allowed) {
      playSFX('success');
      // UNLOCK: Move to Living Room (Residents list)
      const resident = { 
        ...currentVisitor, 
        location: 'living_room' as const,
        chatHistory: [...currentVisitor.chatHistory, { sender: 'visitor' as const, text: "Obrigado... é bom estar dentro." }] 
      };

      setGameState(prev => ({
        ...prev,
        residents: [...prev.residents, resident]
      }));

      // Immediately clear door and move to next
      setCurrentVisitor(null);
      handleNextVisitor();
      
    } else {
      // DENY: Kick out immediately
      playSFX('error');
      if (currentVisitor.isXtrange) {
        setGameState(prev => ({ ...prev, score: prev.score + 100 }));
      } else {
        // Denied a human
        setGameState(prev => ({ ...prev, score: prev.score + 50 })); 
      }
      setCurrentVisitor(null);
      handleNextVisitor();
    }
  };

  const handleExpelResident = (residentId: string) => {
    const resident = gameState.residents.find(r => r.id === residentId);
    if (!resident) return;

    playSFX('error'); // Harsh sound for expulsion

    // Remove from residents
    setGameState(prev => ({
        ...prev,
        residents: prev.residents.filter(r => r.id !== residentId),
        score: resident.isXtrange ? prev.score + 150 : prev.score - 50 // Bonus for cleaning house, penalty for evicting human
    }));
    
    setSelectedResidentId(null);
    setRoomMessage("RESIDENTE EXPULSO. A CASA ESTÁ MAIS SEGURA... TALVEZ.");
  };

  const handleInspection = async (tool: InspectionTool) => {
      // Logic modified: Only works in Living Room on selected resident
      if (view === 'living_room') {
           if (!selectedResidentId || isTyping) return;
           
           if (!consumeEnergy(ENERGY_COSTS.INSPECT)) {
             setRoomMessage("SEM ENERGIA SUFICIENTE (DOUBLE CUP)!");
             return;
           }

           playSFX('scan');
           const resident = gameState.residents.find(r => r.id === selectedResidentId);
           if (!resident) return;

           setIsTyping(true);
           setRoomMessage("ANALISANDO SUJEITO..."); // Immediate feedback

           const resultText = await generateInspectionResult(resident.character, tool, resident.isXtrange);
           
           setRoomMessage(resultText);
           setIsTyping(false);
      }
  }
  
  const handleScan = () => {
    if (!selectedResidentId) return;
    if (!consumeEnergy(ENERGY_COSTS.SCAN)) {
        setRoomMessage("PRECISA DE MAIS DOUBLE CUP PARA SCAN!");
        setScanMode(false);
        return;
    }
    playSFX('scan');
    setScanMode(true);
  }

  const handleOptionClick = async (optionText: string) => {
    if (!currentVisitor || isTyping) return;

    // Energy Check for chatting
    if (!consumeEnergy(ENERGY_COSTS.CHAT)) return;
    playSFX('click');
    
    // 1. Update history locally
    const updatedHistory = [...currentVisitor.chatHistory, { sender: 'player' as const, text: optionText }];
    
    setCurrentVisitor(prev => prev ? ({ ...prev, chatHistory: updatedHistory }) : null);
    setIsTyping(true);
    setCurrentOptions([]); 

    try {
      // 2. Request AI Response (now includes logic to fetch predefined answer and fallback)
      const aiResponse = await generateCharacterResponse({
        character: currentVisitor.character,
        isXtrange: currentVisitor.isXtrange,
        dailyRule: gameState.dailyRule!,
        userMessage: optionText,
        history: updatedHistory
      });

      setIsTyping(false);

      // 3. Update state with AI response
      setCurrentVisitor(prev => {
        if (!prev) return null;
        return {
          ...prev,
          chatHistory: [...prev.chatHistory, { sender: 'visitor' as const, text: aiResponse }]
        };
      });
      
      // 4. New questions
      setCurrentOptions(getRandomQuestions(3));

    } catch (e) {
      console.error("Critical error in dialogue flow:", e);
      setIsTyping(false);
      // Even in total failure, try to show something to prevent soft-lock
      setCurrentVisitor(prev => {
         if (!prev) return null;
         return {
           ...prev,
           chatHistory: [...prev.chatHistory, { sender: 'visitor' as const, text: "..." }]
         };
      });
      setCurrentOptions(getRandomQuestions(3));
    }
  };

  // --- RENDER HUD ---
  const renderHUD = () => (
    <div className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-black/80 border border-purple-500 p-2 rounded-lg">
      <div className={`w-10 h-10 ${energyFlash ? 'animate-bounce' : ''}`}>
        <img 
            src={ASSETS.ENERGY_ICON} 
            alt="Energy" 
            className="w-full h-full object-contain drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]" 
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://i.imgur.com/3QZ3Z.png'; // Fallback if user link breaks
              (e.target as HTMLImageElement).style.filter = 'hue-rotate(270deg)'; // Make it purple-ish
            }}
        />
      </div>
      <div className="flex flex-col">
          <span className="text-purple-400 font-bold font-mono text-xs leading-none mb-1">DOUBLE CUP</span>
          <div className="w-24 h-3 bg-gray-900 border border-gray-700 relative">
             <div 
               className="h-full bg-purple-600 transition-all duration-300"
               style={{ width: `${(gameState.energy / gameState.maxEnergy) * 100}%` }}
             ></div>
          </div>
          <span className="text-xs text-white font-mono leading-none mt-1">{gameState.energy}%</span>
      </div>
    </div>
  );

  // --- RENDER SCREENS ---

  const renderStartScreen = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white relative overflow-hidden">
      <div className="crt absolute inset-0 z-10 pointer-events-none"></div>
      <div className="z-20 text-center space-y-8 p-4">
        <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-red-600 glitch-anim" style={{ fontFamily: 'VT323, monospace' }}>
          NO, I'M NOT<br/>A XTRANGE
        </h1>
        <p className="text-xl md:text-2xl font-mono text-gray-400 max-w-2xl mx-auto">
          Identifique os impostores. Proteja sua casa.
        </p>
        <button 
          onClick={startGame}
          className="px-8 py-4 bg-gray-900 border-2 border-red-800 text-red-500 hover:bg-red-900 hover:text-black hover:border-red-500 transition-all text-2xl font-bold uppercase tracking-widest cursor-pointer"
        >
          INICIAR TURNO
        </button>
      </div>
    </div>
  );

  const renderTVBroadcast = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-[#111] text-white relative overflow-hidden">
      {/* TV Bezel */}
      <div className="relative aspect-video w-full max-w-4xl bg-gray-900 rounded-lg shadow-2xl border-[16px] border-gray-800 p-2 overflow-hidden">
         {/* Screen Content */}
         <div className="absolute inset-0 bg-[#0000aa] flex flex-col items-center justify-center text-center p-8 crt">
             {/* Static Noise Overlay */}
             <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] opacity-5 pointer-events-none bg-cover"></div>
             
             {/* Breaking News Header */}
             <div className="bg-red-600 text-white font-bold text-3xl md:text-5xl px-8 py-2 mb-8 animate-pulse shadow-lg">
                 NOTÍCIA URGENTE
             </div>

             <div className="space-y-6 max-w-2xl z-10">
                 <h3 className="text-2xl md:text-4xl font-mono text-yellow-400 font-bold uppercase tracking-widest border-b-2 border-white pb-4">
                     {gameState.dailyRule?.headline}
                 </h3>
                 
                 <div className="bg-blue-900/50 p-6 border border-blue-500">
                    <p className="text-xl md:text-2xl font-mono leading-relaxed typewriter-text">
                        {gameState.dailyRule?.clue}
                    </p>
                 </div>

                 {gameState.dailyRule?.unlockedTool && (
                     <div className="bg-green-900/80 p-4 border border-green-500 animate-bounce">
                         <p className="font-bold text-green-300 uppercase text-lg">
                             NOVA PERMISSÃO DE SEGURANÇA: <br/>
                             <span className="text-2xl text-white">[{
                                 gameState.dailyRule.unlockedTool === 'eyes' ? 'OLHOS' : 
                                 gameState.dailyRule.unlockedTool === 'teeth' ? 'DENTES' : 'BOLSOS'
                             }]</span>
                         </p>
                     </div>
                 )}
             </div>

             {/* Scrolling Ticker */}
             <div className="absolute bottom-0 left-0 right-0 bg-yellow-400 text-black font-bold font-mono py-1 overflow-hidden">
                 <div className="whitespace-nowrap animate-marquee">
                     AVISO: ESTRANHOS DETECTADOS NA ÁREA. NÃO CONFIE EM NINGUÉM. NÃO ABRA A PORTA PARA ESTRANHOS. REPORTE ANOMALIAS. FAMÍLIA: {gameState.familyCount} VIVOS.
                 </div>
             </div>
         </div>
      </div>

      <button 
        onClick={() => {
          setGameState(prev => ({...prev, screen: 'gameplay'}));
          playSFX('click');
          setView('door');
          spawnVisitor();
        }}
        className="mt-8 px-8 py-3 bg-gray-800 border-2 border-white text-white font-mono hover:bg-white hover:text-black transition-all cursor-pointer text-xl"
      >
        DESLIGAR TV E INICIAR
      </button>

       <style>{`
        .animate-marquee {
            animation: marquee 10s linear infinite;
        }
        @keyframes marquee {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
        }
       `}</style>
    </div>
  );

  const renderNightReport = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white relative">
       <div className="crt absolute inset-0 z-10 pointer-events-none"></div>
       <div className="z-20 text-center max-w-2xl px-6 border-2 border-red-900 bg-gray-900 p-10">
           <h2 className="text-4xl font-mono text-red-500 mb-6">RELATÓRIO NOTURNO</h2>
           <p className="text-xl font-mono mb-4">{gameState.gameOverReason}</p>
           
           <div className="my-6">
               <p className="text-gray-400 mb-2">FAMÍLIA RESTANTE:</p>
               <div className="text-4xl text-red-600 flex justify-center gap-2">
                    {Array.from({length: gameState.familyCount}).map((_, i) => (
                        <span key={i}>♥</span>
                    ))}
               </div>
           </div>
           
           <div className="my-4">
             <p className="text-purple-400 font-bold">SONO RESTAUROU A ENERGIA.</p>
           </div>

           <p className="text-sm text-gray-500 mb-8">
               Dica: Verifique a Sala frequentemente. Expulse residentes suspeitos antes de dormir.
           </p>

           <button 
             onClick={startNextDay}
             className="bg-gray-800 border border-white px-6 py-2 hover:bg-white hover:text-black font-mono transition-colors"
           >
               PRÓXIMO DIA
           </button>
       </div>
    </div>
  );

  const renderNavControls = () => (
    <div className="absolute top-4 right-4 z-50 flex gap-2 flex-wrap justify-end">
        <button 
            onClick={() => { setView('door'); playSFX('click'); }}
            disabled={view === 'door'}
            className={`px-3 py-1 text-xs md:text-base font-bold font-mono border-2 transition-colors cursor-pointer ${view === 'door' ? 'bg-red-600 text-black border-red-800 pointer-events-none' : 'bg-gray-800 text-gray-400 border-gray-600 hover:text-white hover:border-white'}`}
        >
            CAM 01: PORTA
        </button>
        <button 
            onClick={() => { setView('living_room'); playSFX('click'); }}
            disabled={view === 'living_room'}
            className={`px-3 py-1 text-xs md:text-base font-bold font-mono border-2 transition-colors cursor-pointer ${view === 'living_room' ? 'bg-red-600 text-black border-red-800 pointer-events-none' : 'bg-gray-800 text-gray-400 border-gray-600 hover:text-white hover:border-white'}`}
        >
            CAM 02: SALA
        </button>
        <button 
            onClick={() => { setView('bedroom'); playSFX('click'); }}
            disabled={view === 'bedroom'}
            className={`px-3 py-1 text-xs md:text-base font-bold font-mono border-2 transition-colors cursor-pointer ${view === 'bedroom' ? 'bg-red-600 text-black border-red-800 pointer-events-none' : 'bg-gray-800 text-gray-400 border-gray-600 hover:text-white hover:border-white'}`}
        >
            CAM 03: CAMA
        </button>
        <button 
            onClick={() => { setView('kitchen'); playSFX('click'); }}
            disabled={view === 'kitchen'}
            className={`px-3 py-1 text-xs md:text-base font-bold font-mono border-2 transition-colors cursor-pointer ${view === 'kitchen' ? 'bg-red-600 text-black border-red-800 pointer-events-none' : 'bg-gray-800 text-gray-400 border-gray-600 hover:text-white hover:border-white'}`}
        >
            CAM 04: COZINHA
        </button>
    </div>
  );

  const renderBedroomView = () => {
    const isShiftOver = gameState.visitorsToday >= VISITORS_PER_DAY;

    return (
        <div className="flex h-screen w-screen bg-black relative overflow-hidden">
            <div className="crt absolute inset-0 z-50 pointer-events-none"></div>
            {renderHUD()}
            {renderNavControls()}

            <div 
                className="absolute inset-0 z-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${ASSETS.BEDROOM})` }}
            >
                {/* Dark overlay for atmosphere */}
                <div className="absolute inset-0 bg-black/40"></div>
            </div>

            <div className="z-10 absolute inset-0 flex flex-col items-center justify-center">
                 {isShiftOver ? (
                     <div className="text-center space-y-4 bg-black/70 p-8 border border-gray-600 backdrop-blur-sm">
                         <h2 className="text-3xl text-green-500 font-mono tracking-widest">TURNO CONCLUÍDO</h2>
                         <p className="text-gray-300 font-mono">Você sobreviveu mais um dia na porta.</p>
                         <p className="text-gray-400 text-sm font-mono">É seguro dormir agora. (Provavelmente)</p>
                         <button 
                            onClick={processNightPhase}
                            className="mt-4 px-8 py-3 bg-blue-900 border-2 border-blue-500 text-blue-200 hover:bg-blue-800 hover:text-white transition-all text-xl font-mono uppercase cursor-pointer animate-pulse"
                         >
                            [ DORMIR ]
                         </button>
                     </div>
                 ) : (
                     <div className="text-center space-y-2 bg-black/70 p-6 border border-red-900 backdrop-blur-sm">
                         <h2 className="text-2xl text-red-500 font-mono">NÃO PODE DORMIR AINDA</h2>
                         <p className="text-gray-400 font-mono">Ainda há visitantes na porta.</p>
                         <p className="text-sm text-gray-500 font-mono">Termine seu turno ({gameState.visitorsToday}/{VISITORS_PER_DAY}).</p>
                     </div>
                 )}
            </div>
        </div>
    );
  };

  const renderKitchenView = () => (
    <div className="flex h-screen w-screen bg-black relative overflow-hidden">
        <div className="crt absolute inset-0 z-50 pointer-events-none"></div>
        {renderHUD()}
        {renderNavControls()}
        
        <div 
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${ASSETS.KITCHEN})` }}
        >
             <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Message Overlay */}
         {roomMessage && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-purple-900/90 border border-purple-500 p-6 rounded-xl animate-bounce">
                <p className="text-white font-mono text-xl font-bold">{roomMessage}</p>
            </div>
        )}

        <div className="z-10 absolute inset-0 flex items-center justify-center">
             <button 
                onClick={handleDrinkDoubleCup}
                disabled={gameState.energy >= gameState.maxEnergy}
                className="group relative"
             >
                 {/* Visual representation of the drink interaction - maybe a glowing area over the fridge or a big button */}
                 <div className="bg-purple-600/20 hover:bg-purple-600/40 border-4 border-purple-500 p-10 rounded-full backdrop-blur-sm transition-all duration-300 group-hover:scale-110 cursor-pointer">
                     <div className="flex flex-col items-center">
                         <img src={ASSETS.ENERGY_ICON} className="w-20 h-20 mb-2 drop-shadow-[0_0_10px_rgba(168,85,247,1)]" />
                         <span className="text-purple-300 font-bold font-mono text-xl bg-black/50 px-4 py-1 rounded">BEBER DOUBLE CUP</span>
                         <span className="text-purple-400 text-xs font-mono mt-1">(+50 ENERGIA)</span>
                     </div>
                 </div>
             </button>
        </div>
    </div>
  );

  const renderDoorView = () => {
    const lastMsg = currentVisitor?.chatHistory[currentVisitor.chatHistory.length - 1];
    const isShiftOver = gameState.visitorsToday >= VISITORS_PER_DAY && !currentVisitor;

    return (
      <div className="flex h-screen w-screen bg-black relative overflow-hidden">
        <div className="crt absolute inset-0 z-50 pointer-events-none"></div>
        {renderHUD()}
        {renderNavControls()}

        {!currentVisitor ? (
             <div 
               className="z-10 w-full h-full flex items-center justify-center flex-col bg-cover bg-center"
               style={{ backgroundImage: `url(${ASSETS.BACKGROUND})` }}
             >
                 {isShiftOver ? (
                     <div className="text-2xl font-mono text-green-500 bg-black/80 p-6 border-2 border-green-800 text-center">
                         TURNO ENCERRADO<br/>
                         <span className="text-sm text-gray-400">VÁ PARA CAM 03 (QUARTO) PARA DORMIR</span>
                     </div>
                 ) : (
                     <div className="text-2xl font-mono text-white bg-black/50 p-4 animate-pulse">AGUARDANDO VISITANTE...</div>
                 )}
             </div>
        ) : (
        <div className="z-10 w-full h-full flex flex-col md:flex-row relative">
          {/* Left: Peephole */}
          <div 
            className={`w-full md:w-1/2 h-1/2 md:h-full relative border-r border-gray-800 bg-cover bg-center bg-no-repeat ${isKnocking ? 'shake' : ''}`}
            style={{ backgroundImage: `url(${ASSETS.BACKGROUND})` }}
          >
            <CharacterView 
              character={currentVisitor.character} 
              isScanning={false} 
              anomalyType={currentVisitor.anomalyType}
              mode="door"
            />
          </div>

          {/* Right: Interaction */}
          <div className="w-full md:w-1/2 h-1/2 md:h-full flex flex-col bg-gray-900/90 border-l border-gray-700">
            <div className="flex-grow p-4 overflow-hidden relative">
               {lastMsg && (
                <DialogueBox 
                    text={lastMsg.text} 
                    sender={
                        lastMsg.sender === 'player' ? 'VOCÊ' : 
                        lastMsg.sender === 'system' ? 'SISTEMA' :
                        currentVisitor.character.name.toUpperCase()
                    } 
                    isTyping={isTyping}
                />
               )}
            </div>

            <div className="p-4 bg-black border-t border-gray-800 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-2 h-32 overflow-y-auto no-scrollbar">
                 {isTyping ? (
                   <div className="text-center text-green-500 animate-pulse font-mono py-4">
                     [ PROCESSANDO... ]
                   </div>
                 ) : (
                   currentOptions.map((opt, idx) => (
                     <button
                        key={idx}
                        onClick={() => handleOptionClick(opt)}
                        disabled={gameState.energy < ENERGY_COSTS.CHAT}
                        className={`text-left bg-gray-800 border border-gray-600 text-green-400 p-2 hover:bg-gray-700 hover:border-green-500 hover:text-green-300 transition-colors font-mono text-sm md:text-base cursor-pointer ${gameState.energy < ENERGY_COSTS.CHAT ? 'opacity-50 cursor-not-allowed' : ''}`}
                     >
                        &gt; {opt} <span className="text-xs text-purple-400">(-{ENERGY_COSTS.CHAT} EP)</span>
                     </button>
                   ))
                 )}
              </div>

              <div className="grid grid-cols-2 gap-4 h-16 mt-2">
                <button 
                  onClick={() => handleDoorDecision(true)}
                  className="bg-green-900/50 border border-green-600 text-green-500 hover:bg-green-700 hover:text-white transition-all font-bold text-lg md:text-xl uppercase tracking-widest flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span className="group-hover:translate-x-1 transition-transform">ABRIR</span>
                </button>
                <button 
                  onClick={() => handleDoorDecision(false)}
                  className="bg-red-900/50 border border-red-600 text-red-500 hover:bg-red-700 hover:text-white transition-all font-bold text-lg md:text-xl uppercase tracking-widest flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <span className="group-hover:-translate-x-1 transition-transform">NEGAR</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    );
  };

  const renderLivingRoomView = () => {
    // Check unlocks
    const canCheckEyes = gameState.day >= 2;
    const canCheckTeeth = gameState.day >= 3;
    const canCheckPockets = gameState.day >= 4;

    return (
      <div className="flex h-screen w-screen bg-black relative overflow-hidden">
        <div className="crt absolute inset-0 z-50 pointer-events-none"></div>
        {renderHUD()}
        {/* Living Room Background */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-80"
          style={{ backgroundImage: `url(${ASSETS.LIVING_ROOM})` }}
        ></div>

        {renderNavControls()}
        
        {/* Info Message or Inspection Result */}
        {roomMessage && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-black/90 border border-green-500 p-4 max-w-lg w-full shadow-2xl">
                <h3 className="text-green-500 font-bold font-mono text-sm mb-1">RESULTADO DA INSPEÇÃO:</h3>
                <p className="text-white font-mono text-lg">{roomMessage}</p>
                <button 
                    onClick={() => { setRoomMessage(null); playSFX('click'); }}
                    className="mt-2 text-xs text-gray-400 hover:text-white underline"
                >
                    [FECHAR]
                </button>
            </div>
        )}

        {/* Residents Grid */}
        <div className="z-10 absolute inset-0 flex items-end justify-center pb-32 px-10 gap-4 overflow-x-auto no-scrollbar">
             {gameState.residents.length === 0 ? (
                 <div className="mb-40 bg-black/50 p-4 text-gray-500 font-mono border border-gray-700">
                     SALA VAZIA
                 </div>
             ) : (
                gameState.residents.map((resident) => (
                    <div 
                        key={resident.id}
                        onClick={() => { setSelectedResidentId(resident.id); playSFX('click'); }}
                        className={`relative cursor-pointer transition-all duration-300 group hover:scale-105 ${selectedResidentId === resident.id ? 'z-30 scale-110 drop-shadow-[0_0_15px_rgba(255,0,0,0.5)]' : 'z-10 grayscale hover:grayscale-0'}`}
                        style={{ width: '200px', flexShrink: 0 }}
                    >
                         {selectedResidentId === resident.id && (
                             <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-900 text-white text-xs px-2 py-1 font-mono whitespace-nowrap border border-red-500 animate-bounce">
                                 SELECIONADO
                             </div>
                         )}
                         <CharacterView 
                             character={resident.character} 
                             isScanning={scanMode && selectedResidentId === resident.id} 
                             anomalyType={resident.anomalyType}
                             mode="room"
                         />
                    </div>
                ))
             )}
        </div>
        
        {/* Controls Overlay */}
        <div className="z-20 absolute inset-x-0 bottom-0 bg-black/90 p-4 border-t-2 border-yellow-600">
             <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-yellow-500 font-mono text-xs md:text-sm max-w-xs">
                    <p className="font-bold">OCUPANTES: {gameState.residents.length}</p>
                    <p className="text-gray-400">Selecione um residente para verificar.</p>
                </div>

                {/* Inspection Buttons (Only active in room now) */}
                <div className="flex gap-2">
                     <button 
                        onMouseDown={() => handleScan()}
                        onMouseUp={() => setScanMode(false)}
                        onMouseLeave={() => setScanMode(false)}
                        onTouchStart={() => handleScan()}
                        onTouchEnd={() => setScanMode(false)}
                        disabled={!selectedResidentId}
                        className="bg-blue-900/80 border border-blue-500 text-blue-200 px-4 py-2 font-mono text-xs hover:bg-blue-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer select-none"
                     >
                        SCAN BIO (-{ENERGY_COSTS.SCAN})
                     </button>
                     
                     {canCheckEyes && (
                        <button 
                            onClick={() => handleInspection('eyes')}
                            disabled={!selectedResidentId || isTyping}
                            className="bg-gray-800 border border-yellow-500 text-yellow-200 px-4 py-2 font-mono text-xs hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                            VER OLHOS (-{ENERGY_COSTS.INSPECT})
                        </button>
                    )}

                    {canCheckTeeth && (
                        <button 
                            onClick={() => handleInspection('teeth')}
                            disabled={!selectedResidentId || isTyping}
                            className="bg-gray-800 border border-yellow-500 text-yellow-200 px-4 py-2 font-mono text-xs hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                            VER DENTES (-{ENERGY_COSTS.INSPECT})
                        </button>
                    )}

                    {canCheckPockets && (
                        <button 
                            onClick={() => handleInspection('pockets')}
                            disabled={!selectedResidentId || isTyping}
                            className="bg-gray-800 border border-purple-500 text-purple-200 px-4 py-2 font-mono text-xs hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                            BOLSOS (-{ENERGY_COSTS.INSPECT})
                        </button>
                    )}
                </div>

                {selectedResidentId && (
                     <button 
                         onClick={() => handleExpelResident(selectedResidentId)}
                         className="bg-red-700 hover:bg-red-600 text-white font-bold py-2 px-6 border-2 border-red-500 cursor-pointer animate-pulse text-sm"
                     >
                         EXPULSAR
                     </button>
                )}
             </div>
        </div>
      </div>
    );
  }

  const renderGameOver = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-red-900/20 animate-pulse"></div>
        <div className="z-20 text-center max-w-2xl px-4">
            <h1 className="text-8xl font-bold text-red-600 mb-4" style={{ fontFamily: 'VT323, monospace' }}>FIM DE JOGO</h1>
            <p className="text-2xl text-red-400 font-mono mb-8">{gameState.gameOverReason}</p>
            <p className="text-lg text-gray-500 font-mono mb-8">Pontuação: {gameState.score}</p>
            <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 border border-red-500 text-red-500 hover:bg-red-900 cursor-pointer"
            >
                TENTAR NOVAMENTE
            </button>
        </div>
    </div>
  );

  const renderVictory = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-black text-white relative">
        <div className="z-20 text-center">
            <h1 className="text-6xl text-green-500 font-bold mb-4">SOBREVIVEU</h1>
            <p className="text-xl text-gray-300 font-mono mb-8">Você sobreviveu aos 10 dias.</p>
            <p className="text-4xl text-white font-mono mb-4">FAMÍLIA SALVA: {gameState.familyCount}/5</p>
            <p className="text-2xl text-yellow-500 font-mono mb-8">PONTUAÇÃO FINAL: {gameState.score}</p>
            <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 border border-green-500 text-green-500 hover:bg-green-900 cursor-pointer"
            >
                JOGAR NOVAMENTE
            </button>
        </div>
    </div>
  );

  return (
    <>
      {gameState.screen === 'start' && renderStartScreen()}
      {gameState.screen === 'newspaper' && renderTVBroadcast()}
      {gameState.screen === 'night_report' && renderNightReport()}
      {gameState.screen === 'gameplay' && (
          view === 'door' ? renderDoorView() : 
          view === 'living_room' ? renderLivingRoomView() : 
          view === 'bedroom' ? renderBedroomView() :
          renderKitchenView()
      )}
      {gameState.screen === 'gameover' && renderGameOver()}
      {gameState.screen === 'victory' && renderVictory()}
    </>
  );
};

export default App;