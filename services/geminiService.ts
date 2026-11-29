
import { GoogleGenAI, Type } from "@google/genai";
import { BrandDNA, CandidateProfile } from "../types";
import { dbService } from "./dbService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
export const geminiPro = 'gemini-3-pro-preview';
export const geminiFlash = 'gemini-3-flash-preview';

/**
 * 通用：獲取帶有 Profile 的 System Instruction
 */
function getSystemContext(dna: BrandDNA) {
  const profile = dbService.getCandidateProfile();
  return `你現在是 ${profile.name} 的首席戰略官。
  候選人背景：
  - 學經歷：${profile.experience}, ${profile.education}
  - 政黨與選區：${profile.party}, ${profile.district}
  - 核心標語：${dna.slogan}
  - 語氣風格：${profile.aiTone.style}
  - 嚴格禁用詞：${profile.aiTone.forbiddenWords.join(', ')}
  - 重大議題立場：${profile.aiTone.stanceOnKeyIssues}
  
  請以此靈魂為核心進行演算，內容必須符合候選人的背景。`;
}

/**
 * AI 晨間戰情簡報
 */
export async function fetchMorningBriefing(dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: "請根據當前政治形勢，為候選人生成今日晨間戰情簡報，包含：昨日表現摘要、今日必看 3 個議題、今日行程強調主軸。",
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          performanceSummary: { type: Type.STRING },
          keyIssues: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          dailyFocus: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

/**
 * 分析新聞戰術角度與回應版本
 */
export async function analyzeNewsActionableAngle(newsTitle: string, dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `針對新聞「${newsTitle}」，分析候選人可以如何對位回應。`,
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategicAngle: { type: Type.STRING },
          shortPost: { type: Type.STRING },
          reporterResponse: { type: Type.STRING },
          longColumn: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

/**
 * 升級版分級反制戰略
 */
export async function generateTieredCounterStrategy(attack: string, dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiPro,
    contents: `針對以下攻擊內容，分析風險等級並提供三種等級的回應策略：\n攻擊內容：${attack}`,
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, description: "高 / 中 / 低" },
          coreAnalysis: { type: Type.STRING },
          strategies: {
            type: Type.OBJECT,
            properties: {
              low: { 
                type: Type.OBJECT, 
                properties: { label: { type: Type.STRING }, speech: { type: Type.STRING } }
              },
              mid: { 
                type: Type.OBJECT, 
                properties: { label: { type: Type.STRING }, speech: { type: Type.STRING } }
              },
              high: { 
                type: Type.OBJECT, 
                properties: { label: { type: Type.STRING }, speech: { type: Type.STRING } }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

/**
 * 生成社群文案
 */
export async function generateSocialContent(topic: string, dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `請針對話題「${topic}」生成 FB、IG、Threads、Line 四個平台的對位文案。`,
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          facebook: { type: Type.STRING },
          instagram: { type: Type.STRING },
          threads: { type: Type.STRING },
          line: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

/**
 * 獲取全國重大新聞
 */
export async function fetchGlobalMajorNews() {
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: "搜尋當前台灣最重要的三則全國性新聞摘要。",
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            source: { type: Type.STRING },
            time: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
}

/**
 * 獲取全國政治攻防
 */
export async function fetchNationalPoliticalDebates() {
  const response = await ai.models.generateContent({
    model: geminiPro,
    contents: "搜尋當前政壇最激烈的 2 個攻防議題，整理各黨立場。",
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            issue: { type: Type.STRING },
            kmt_stance: { type: Type.STRING },
            dpp_stance: { type: Type.STRING },
            tpp_stance: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
}

/**
 * 獲取選區地方議題
 */
export async function fetchLocalDistrictIssues(dna: BrandDNA) {
  const city = dna.district.split(' ')[0];
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `搜尋關於 ${city} 近期的地方議題。`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            vibe: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
}

/**
 * 轉化為競選影像提示詞
 */
export async function translateToCampaignPrompt(topic: string, dna: BrandDNA) {
  const profile = dbService.getCandidateProfile();
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `將話題「${topic}」轉化為影像提示詞。考慮到候選人是 ${profile.name}，代表色是 ${profile.brandColor}。`,
  });
  return response.text || "";
}

/**
 * 獲取競爭對手情資
 */
export async function getCompetitorIntelligence(dna: BrandDNA) {
  const profile = dbService.getCandidateProfile();
  const competitors = profile.districtProfile.competitors.join(', ');
  const response = await ai.models.generateContent({
    model: geminiPro,
    contents: `搜尋選區 ${dna.district} 競爭對手 ${competitors} 的最新動態與可能攻擊焦點。`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          list: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                competitor: { type: Type.STRING },
                summary: { type: Type.STRING },
                threatLevel: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{"list":[]}');
}

// Fix: Added analyzePolicyFusion export to fix module resolution error
/**
 * 分析政績融合與戰略對位升級
 */
export async function analyzePolicyFusion(topic: string, dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `請將以下政績或想法與當前選民情緒進行融合與對位：\n「${topic}」`,
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          currentVibe: { type: Type.STRING },
          trustAnchor: { type: Type.STRING },
          campaignAngle: { type: Type.STRING },
          strategicRefinement: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

// Fix: Added scoutCandidateAchievements export to fix module resolution error
/**
 * AI 偵察並彙整候選人潛在政績 Facts
 */
export async function scoutCandidateAchievements(dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `請根據候選人 ${dna.candidateName} 在 ${dna.district} 的深耕背景，從全網輿情中偵察並彙整 3 則關鍵政績或地方貢獻的事實 (Facts)。`,
    config: {
      systemInstruction: context,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            fact: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
}

// Fix: Added auditCompliance export to fix module resolution error
/**
 * 選罷法文案合規性稽核
 */
export async function auditCompliance(content: string) {
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `請針對以下競選文案進行選罷法合規性審查，特別注意是否有違反選罷法第104條（意圖使人不當選）或其他不當指控：\n\n「${content}」`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, description: "高 / 低" },
          safeVersion: { type: Type.STRING },
          issues: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

// Fix: Added computeStrategicPositioning export to fix module resolution error
/**
 * 演算深度戰略定位建議
 */
export async function computeStrategicPositioning(dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiPro,
    contents: `根據目前的戰略三角形（選民痛點：${dna.strategicTriangle?.voterPainPoints}、對手弱點：${dna.strategicTriangle?.competitorWeakness}、我方優勢：${dna.strategicTriangle?.candidateStrengths}），請提供 3 套深度的戰略定位建議。`,
    config: {
      systemInstruction: context,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                slogan: { type: Type.STRING },
                hook: { type: Type.STRING },
                strategistAdvice: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{"options":[]}');
}

// Fix: Added autoDiscoverStrategicTriangle export to fix module resolution error
/**
 * AI 自動掃描民意並發現戰略三角形
 */
export async function autoDiscoverStrategicTriangle(dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `請利用搜尋功能掃描 ${dna.district} 的最新輿情、社群討論與新聞，自動偵查並生成戰略三角形的三大要素。`,
    config: {
      systemInstruction: context,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          voterPainPoints: { type: Type.STRING },
          competitorWeakness: { type: Type.STRING },
          candidateStrengths: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

// Fix: Added getTieredPollingData export to fix module resolution error
/**
 * 獲取並整理多機構民調數據
 */
export async function getTieredPollingData(dna: BrandDNA) {
  const cityName = dna.district?.split(' ')[0] || "選區";
  const response = await ai.models.generateContent({
    model: geminiFlash,
    contents: `搜尋台灣各大權威民調機構最近一個月關於政黨支持度與 ${cityName} 相關的民調數據。`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pollList: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                source: { type: Type.STRING },
                date: { type: Type.STRING },
                dpp: { type: Type.NUMBER },
                kmt: { type: Type.NUMBER },
                tpp: { type: Type.NUMBER }
              }
            }
          },
          cityStatus: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              supportRate: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  }
                }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}

// Fix: Added analyzeSpecificPollForDistrict export to fix module resolution error
/**
 * 對特定民調數據進行選區化對位拆解
 */
export async function analyzeSpecificPollForDistrict(source: string, dna: BrandDNA) {
  const context = getSystemContext(dna);
  const response = await ai.models.generateContent({
    model: geminiPro,
    contents: `請針對「${source}」的民調結果，深度拆解其交叉分析表，並推論對於 ${dna.district} 的影響與風險。`,
    config: {
      systemInstruction: context,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          districtInference: { type: Type.STRING },
          subGroupData: { type: Type.STRING },
          strategicRisk: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || '{}');
}
