import React from 'react';
import { CharacterData } from '../types';

interface CharacterViewProps {
  character: CharacterData;
  isScanning: boolean;
  anomalyType?: string | null;
  mode: 'door' | 'room';
}

export const CharacterView: React.FC<CharacterViewProps> = ({ character, isScanning, anomalyType, mode }) => {
  const hasVisualDistortion = anomalyType === 'visual_distortion';
  const isDoor = mode === 'door';

  return (
    <div className={`relative w-full h-full flex items-end justify-center overflow-hidden ${isDoor ? 'bg-black/50 border-r-2 border-white/20' : ''}`}>
      
      {/* Background static/noise overlay specifically for the peephole area, only if at door */}
      {isDoor && (
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] bg-cover mix-blend-screen z-10"></div>
      )}
      
      {/* Character Image */}
      <img 
        src={character.imageUrl} 
        alt={character.name} 
        className={`
          transition-all duration-500
          ${isDoor 
             ? 'max-h-[90%] max-w-[95%] object-contain filter contrast-125 brightness-75 sepia-[0.3]' 
             : 'max-h-[85%] max-w-[90%] object-contain filter contrast-110 brightness-90' // Room mode: clearer but still atmospheric
          }
          ${isScanning ? 'scale-110 brightness-125 sepia-0 blur-[1px] hue-rotate-15' : 'scale-100'}
          ${hasVisualDistortion && !isScanning ? 'visual-distortion' : ''}
        `}
      />

      {/* Scanning Overlay Effect */}
      {isScanning && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500 shadow-[0_0_15px_rgba(255,0,0,1)] animate-ping opacity-50"></div>
          <div className="absolute inset-0 border-4 border-red-500/30 animate-pulse"></div>
          <div className="absolute bottom-10 left-10 text-red-500 font-mono text-xs">
            ANALISANDO BIOMETRIA...<br/>
            ERRO: ANOMALIA DETECTADA<br/>
            INCERTEZA: 84%
          </div>
        </div>
      )}
    </div>
  );
};