import { GoogleGenAI } from "@google/genai";
import { CharacterData, DailyRule, CharacterId } from "../types";
import { POCKET_ITEMS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface ChatParams {
  character: CharacterData;
  isXtrange: boolean;
  dailyRule: DailyRule;
  userMessage: string;
  history: { sender: 'player' | 'visitor' | 'system'; text: string }[];
}

// Helper to find the pre-written answer in the character's knowledge base
const findCanonicalResponse = (character: CharacterData, question: string): string | null => {
  if (!character.knowledgeBase) return null;
  
  // Normalize strings for comparison (ignore punctuation nuance if needed)
  const normQuestion = question.trim();
  
  // Look for "Q: [Question] -> A: [Answer]"
  // We look for the entry that STARTS with the question pattern
  const entry = character.knowledgeBase.find(line => 
    line.toLowerCase().startsWith(`q: ${normQuestion.toLowerCase()}`)
  );

  if (entry) {
    // Split by "-> A: " to get the answer part
    const parts = entry.split("-> A: ");
    if (parts.length > 1) {
      let ans = parts[1].trim();
      // Remove surrounding quotes if present (common in the definition)
      if ((ans.startsWith("'") && ans.endsWith("'")) || (ans.startsWith('"') && ans.endsWith('"'))) {
        ans = ans.slice(1, -1);
      }
      return ans;
    }
  }
  return null;
};

// Fallback logic to corrupt text via code if AI fails
const simulateXtrangeCorruption = (text: string, mechanic: string): string => {
  switch (mechanic) {
    case 'repetition':
      const words = text.split(' ');
      if (words.length > 0) {
        const target = Math.floor(Math.random() * words.length);
        words[target] = `${words[target]} ${words[target]} ${words[target]}`;
      }
      return words.join(' ');
    case 'grammar':
      return text.replace(/o /g, "a ").replace(/a /g, "o ").replace(/os /g, "is ").replace(/as /g, "us ");
    case 'aggression':
      return text + " ...SEU VERME INÚTIL.";
    case 'nonsensical':
      return text + " As paredes têm gosto de roxo.";
    case 'visual_distortion':
      return text + " (m-minha c-cara d-dói)";
    default:
      return text;
  }
};

export const generateCharacterResponse = async ({
  character,
  isXtrange,
  dailyRule,
  userMessage,
  history
}: ChatParams): Promise<string> => {
  
  // 1. Try to find the exact pre-written response first
  const canonicalAnswer = findCanonicalResponse(character, userMessage);
  
  // If we found a base answer, use it as the anchor for the AI, or fallback for error
  const baseResponseToUse = canonicalAnswer || "...";

  try {
    const model = 'gemini-2.5-flash';
    
    // Filter history to only show chat messages, ignore system messages for context length
    const conversationHistory = history
        .filter(h => h.sender === 'player' || h.sender === 'visitor')
        .slice(-6)
        .map(h => {
          const role = h.sender === 'player' ? 'JOGADOR (Dentro)' : `${character.name.toUpperCase()} (Fora)`;
          return `${role}: ${h.text}`;
    }).join('\n');

    const anomalyInstruction = getAnomalyInstruction(dailyRule.mechanic);

    // Prompt Refined to FORCE the canonical answer if available and PREVENT LOOPS
    let systemInstruction = `
    VOCÊ É UM PERSONAGEM DE JOGO DE TERROR (INTERPRETAÇÃO DE PAPEL).
    
    --- PERFIL ---
    NOME: ${character.name}
    PERSONALIDADE: ${character.description}
    VOZ: ${character.voiceStyle}
    
    --- INSTRUÇÃO CRÍTICA ---
    O Jogador perguntou: "${userMessage}"
    ${canonicalAnswer ? 
      `SUA RESPOSTA OBRIGATÓRIA É BASEADA EM: "${canonicalAnswer}"` 
      : 
      "Não há resposta pré-definida. Improvise com base na personalidade."
    }

    --- CONTEXTO ---
    ${isXtrange ? 
      `VOCÊ É UM IMPOSTOR (XTRANGE). 
       REGRA DE HOJE: ${dailyRule.mechanic.toUpperCase()}
       ${anomalyInstruction}
       
       ORDEM: Pegue a "RESPOSTA OBRIGATÓRIA" e modifique-a para incluir a falha da regra de hoje. Mantenha o sentido, mas deixe 'estranho'.`
      :
      `VOCÊ É HUMANO.
       ORDEM: Responda a "RESPOSTA OBRIGATÓRIA" com sua voz natural. Não adicione defeitos.`
    }
    
    --- REGRAS DE SEGURANÇA (ANTI-LOOP) ---
    1. Responda APENAS a fala do personagem. Nada mais.
    2. NÃO repita a pergunta do jogador.
    3. NÃO repita a mesma frase inteira duas vezes seguidas.
    4. NÃO escreva o nome do personagem antes da fala (ex: não escreva "Carlos: Olá").
    `;

    const fullPrompt = `JOGADOR PERGUNTOU: "${userMessage}"\nHistórico:\n${conversationHistory}`;

    const response = await ai.models.generateContent({
      model,
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: isXtrange ? 0.9 : 0.5, // Reduced from 1.3 to prevent infinite loops
        maxOutputTokens: 100, // Limit tokens to prevent long rants
      }
    });

    if (response.text) {
        return response.text.trim();
    } else {
        throw new Error("Empty response from AI");
    }

  } catch (error) {
    console.warn("AI Generation failed or empty, using fallback.", error);
    
    // FALLBACK MECHANISM
    if (isXtrange) {
      return simulateXtrangeCorruption(baseResponseToUse, dailyRule.mechanic);
    }
    return baseResponseToUse;
  }
};

function getAnomalyInstruction(mechanic: string): string {
  switch (mechanic) {
    case 'grammar':
      return 'COMETA PEQUENOS ERROS GRAMATICAIS. Troque "o" por "a" ou erre o plural.';
    case 'repetition':
      return 'GAGUEJE OU REPITA APENAS UMA PALAVRA CHAVE 3 VEZES (ex: "eu eu eu"). NÃO repita a frase toda.';
    case 'aggression':
      return 'ADICIONE UM TOM DE AMEAÇA VELADA AO FINAL.';
    case 'nonsensical':
      return 'ADICIONE UM DETALHE ABSURDO NO MEIO DA FRASE.';
    case 'visual_distortion':
      return 'RECLAME DE DOR FÍSICA NO ROSTO ENQUANTO FALA.';
    default:
      return 'AJA DE FORMA LEVEMENTE ESTRANHA.';
  }
}

export const generateInspectionResult = async (
    character: CharacterData,
    tool: 'eyes' | 'teeth' | 'pockets',
    isXtrange: boolean
): Promise<string> => {
    
    // Special logic for pockets
    if (tool === 'pockets') {
        // Fab Godamn Psychological Report Logic
        if (character.id === CharacterId.FAB) {
            return "SISTEMA: Você encontrou um papel timbrado com selo médico: 'LAUDO PSICOLÓGICO: O paciente Fab Godamn sofre de delírios psicóticos. Acredita que objetos inanimados (machado) são familiares. Não representa perigo se a ilusão for respeitada.'";
        }

        // Matheus / Weed Logic
        const hasWeed = character.id === CharacterId.MATHEUS || (isXtrange && Math.random() > 0.5);
        if (hasWeed) {
             return "SISTEMA: Você encontrou um tijolo de maconha prensado nos bolsos. O cheiro é forte.";
        }
        
        // Random item logic
        const item = POCKET_ITEMS[Math.floor(Math.random() * POCKET_ITEMS.length)];
        return `SISTEMA: Você revistou os bolsos e encontrou: ${item}`;
    }

    try {
        const model = 'gemini-2.5-flash';
        let prompt = `
            Descreva o resultado de uma inspeção visual em um jogo de terror.
            Parte do corpo: ${tool === 'eyes' ? 'OLHOS' : 'DENTES'}.
            Alvo: ${character.name}.
            Status: ${isXtrange ? 'MONSTRO DISFARÇADO (XTRANGE)' : 'HUMANO NORMAL'}.
        `;

        if (isXtrange) {
            prompt += `
            O alvo é um monstro. Descreva algo sutilmente errado ou horroroso.
            Exemplos Olhos: Pupila vertical, cor errada, não pisca, veias pretas.
            Exemplos Dentes: Dentes demais, afiados, gengiva podre, dente nascendo no lugar errado.
            Seja curto e clínico. Ex: "Pupilas verticais detectadas."
            `;
        } else {
            prompt += `
            O alvo é humano. Descreva algo normal, talvez sujo ou imperfeito, mas humano.
            Exemplos: Olhos cansados, remela, dente amarelo, dente obturado.
            Seja curto e clínico.
            `;
        }

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                maxOutputTokens: 50,
                temperature: 0.7
            }
        });
        
        return `SISTEMA: ${response.text?.trim()}`;

    } catch (e) {
        return `SISTEMA: Inspeção inconclusiva. A luz falhou.`;
    }
}