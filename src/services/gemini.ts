import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Create a separate instance for Veo that can be re-initialized with the user's key
export const getVeoAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY || "" });

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topicId: string; // Added to track topic for remediation
}

export interface Remediation {
  summary: string;
  suggestions: {
    topic: string;
    reason: string;
    links: {
      title: string;
      url: string;
    }[];
  }[];
}

export async function generateQuizQuestions(certificationTitle: string, chapterTitle: string, chapterSummary: string, previousQuestions?: string[]): Promise<QuizQuestion[]> {
  const prompt = `Generate 3 multiple-choice questions for a ${certificationTitle} certification study guide based on the following chapter:
  
  Chapter: ${chapterTitle}
  Summary: ${chapterSummary}
  
  ${previousQuestions?.length ? `IMPORTANT: Do NOT repeat these questions: ${previousQuestions.join(", ")}. Generate NEW, similar questions that assess the same core concepts but from a different angle.` : ""}
  
  The questions should be challenging and similar to what would appear on a ${certificationTitle} exam.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4
            },
            correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
            explanation: { type: Type.STRING },
            topicId: { type: Type.STRING, description: "Short ID or name of the specific concept being tested" }
          },
          required: ["question", "options", "correctAnswer", "explanation", "topicId"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse quiz questions", e);
    return [];
  }
}

export async function generateRemediation(certificationTitle: string, chapterTitle: string, missedTopics: string[]): Promise<Remediation> {
  const prompt = `The student missed several questions in the "${chapterTitle}" section of the ${certificationTitle} certification.
  
  Missed Topics: ${missedTopics.join(", ")}
  
  Provide a brief encouraging summary and specific study suggestions. 
  For each suggestion, provide a VERIFIED link to the official Google Cloud documentation or a reputable technical resource (like cloud.google.com, medium.com/google-cloud, or official GCP YouTube channel).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                reason: { type: Type.STRING, description: "Why the student should study this topic based on their missed questions" },
                links: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      url: { type: Type.STRING, description: "Verified URL to official documentation or reputable resource" }
                    },
                    required: ["title", "url"]
                  },
                  minItems: 1
                }
              },
              required: ["topic", "reason", "links"]
            }
          }
        },
        required: ["summary", "suggestions"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{"summary": "Keep studying!", "suggestions": []}');
  } catch (e) {
    return { summary: "Keep studying!", suggestions: [] };
  }
}

export async function askTutor(question: string, context: string, certificationTitle?: string, learningStyle: string = 'Reading'): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ 
      parts: [{ 
        text: `You are an expert ${certificationTitle || 'Google Cloud'} tutor. Your goal is to teach the student effectively.
        
        CERTIFICATION: ${certificationTitle || 'Google Cloud'}
        LEARNING STYLE: ${learningStyle}
        CHAPTER CONTEXT: ${context}
        
        STUDENT QUESTION: ${question}` 
      }] 
    }],
    config: {
      systemInstruction: `You are a world-class ${certificationTitle || 'Google Cloud'} tutor. When teaching: 
      1. Explain complex concepts using analogies. 
      2. Break down relevant GCP services into 'When to use' and 'Key features'. 
      3. Provide small code snippets or SQL examples where relevant. 
      4. Ask the student a follow-up question at the end to check their understanding. 
      5. Use Markdown for clear formatting.
      6. IMPORTANT: If you use tables, ensure they follow standard Markdown syntax with each row on its own line. Never use double pipes "||" to separate rows.
      7. ALWAYS stay within the context of the ${certificationTitle || 'Google Cloud'} certification. Do not mention other certifications unless explicitly asked.
      8. Tailor your explanation to a ${learningStyle} learner. If 'Visual diagrams', use Mermaid.js code blocks. If 'Video', use timestamps and visual descriptions. If 'Practice-focused', provide CLI commands or console steps.
      9. ALWAYS include at least one VERIFIED link to official Google Cloud documentation for deeper research.`
    }
  });

  return response.text || "I'm sorry, I couldn't generate a response.";
}

export async function generateStudyContent(
  certificationTitle: string, 
  chapterTitle: string, 
  chapterSummary: string, 
  keyConcepts: string[], 
  learningStyle: string = 'Reading',
  previousFeedback?: string
): Promise<string> {
  const prompt = `Generate a highly structured, professional study guide for the following chapter of the ${certificationTitle} certification.
  
  Chapter: ${chapterTitle}
  Summary: ${chapterSummary}
  Key Concepts: ${keyConcepts.join(", ")}
  
  ADAPT FOR LEARNING STYLE: ${learningStyle}
  ${previousFeedback ? `USER FEEDBACK FROM PREVIOUS SECTION: "${previousFeedback}". Adjust the presentation of this section based on this feedback while keeping the core technical information accurate.` : ""}
  
  The guide should be visually organized for effective learning. Use the following structure:
  
  # ${chapterTitle}
  
  ## 🎯 Executive Summary
  A concise overview of why this chapter is critical for the exam. Include a VERIFIED link to the official GCP documentation for this topic.
  
  ${learningStyle === 'Video' ? `
  ## 🎥 Video Study Session: ${chapterTitle}
  [VIDEO OUTLINE]
  Provide a high-level outline for a video lesson. 
  
  ### 📺 Recommended Video Resources
  Provide 2-3 specific YouTube search queries or direct links to official Google Cloud YouTube channel videos that cover these topics.
  
  ### 📝 Visual Learning Support
  Provide concise, easy-to-traverse bullet points of the most critical facts. Avoid dense paragraphs.
  ` : ''}
  
  ${learningStyle === 'Visual diagrams' ? `
  ## 🖼️ Visual Architecture & Flows
  Provide detailed Mermaid.js diagram code blocks for the core architectures in this chapter. 
  Also provide text-based visual descriptions for complex flows.
  ` : ''}
  
  ${learningStyle === 'Audio' ? `
  ## 🎧 Deep Dive Podcast (NotebookLM Style)
  Format this section as a conversational transcript between two hosts (Host A and Host B) who are performing a "Deep Dive" into the technical nuances of ${chapterTitle}. 
  It should be engaging, conversational, and break down complex GCP services into relatable analogies.
  ` : ''}
  
  ${learningStyle === 'Practice-focused' ? `
  ## 🛠️ Hands-on Lab: ${chapterTitle}
  Provide a step-by-step practice lab that the student can perform in the GCP Console to master these concepts.
  ` : ''}

  ## 🧠 Deep Dive: Core Concepts
  For each key concept (${keyConcepts.join(", ")}), provide:
  - **Definition**: A clear, technical explanation.
  - **Why it matters**: The exam-relevant significance.
  - **GCP Implementation**: How it's actually used in Google Cloud.
  - **Further Reading**: A verified link to official documentation.
  
  ## 🏗️ Architecture & Design Patterns
  Describe common design patterns or architectural flows. ${learningStyle === 'Visual diagrams' ? 'Use Mermaid.js code blocks extensively.' : 'Use clear step-by-step lists.'}
  
  ## 📊 Comparison & Selection Criteria
  Create a Markdown table comparing similar services or options.
  
  IMPORTANT: Markdown tables MUST have one row per line. Do NOT combine rows on the same line.
  
  ## 💡 Best Practices & Common Pitfalls
  - **Do**: Recommended approaches.
  - **Don't**: Common mistakes to avoid on the exam.
  
  ## 🛠️ Quick Reference: GCP Services
  A table listing the key services involved, their primary use case, and a 'pro-tip' for the exam.
  
  Use Markdown for clear formatting with headers, bold text, lists, tables, and code blocks where appropriate. Use emojis to make sections distinct.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: `You are a world-class Google Cloud expert and technical writer. Your goal is to create the most effective, visually structured study material for ${certificationTitle}, specifically tailored for a ${learningStyle} learner. 
      
      CRITICAL FORMATTING RULES:
      1. Use clear headings (H1, H2, H3).
      2. Use bold text for key terms.
      3. Use tables for comparisons.
      4. IMPORTANT: Markdown tables MUST follow standard syntax with each row on its own line. Never use double pipes "||" to separate rows.
      5. Use bullet points for lists.
      6. Use blockquotes for 'Exam Tips'.
      7. Use code blocks for SQL, CLI commands, or snippets.
      8. If the user is a 'Visual diagrams' learner, use Mermaid.js code blocks (e.g., \`\`\`mermaid) to describe architectures.
      9. If the user is a 'Video' learner, structure the content like a video script with timestamps and provide links to external video resources.
      10. If the user is an 'Audio' learner, format as a conversational podcast transcript.
      11. ALWAYS include VERIFIED links to official Google Cloud documentation (cloud.google.com).
      12. Ensure there is ample whitespace between sections.
      13. Use emojis to visually anchor different sections.
      
      Tone: Professional, authoritative, yet encouraging.`
    }
  });

  return response.text || "Failed to generate study content. Please try again.";
}

export async function generateAudioScript(certificationTitle: string, chapterTitle: string, chapterSummary: string, keyConcepts: string[]): Promise<string> {
  const prompt = `Create a detailed, conversational "Deep Dive" podcast script (NotebookLM style) for a study session about "${chapterTitle}" for the "${certificationTitle}" certification. 
  
  Chapter Summary: ${chapterSummary}
  Key Concepts: ${keyConcepts.join(", ")}
  
  The script should be a conversation between two hosts (Joe and Jane) who are excited about the technology. They should use analogies and break down complex topics simply.
  
  Joe is the lead expert, Jane is the curious learner who asks great questions.
  
  IMPORTANT: Format the script as:
  Joe: [text]
  Jane: [text]
  
  Aim for approximately 800-1000 words to provide a substantial 5-6 minute audio experience.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
  });

  return response.text || `Joe: Let's talk about ${chapterTitle}. Jane: I'm ready!`;
}

export async function generateAudio(text: string, certificationTitle: string = 'Google Cloud'): Promise<string | undefined> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `TTS the following conversation for the ${certificationTitle} certification: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            {
              speaker: 'Joe',
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Fenrir' }
              }
            },
            {
              speaker: 'Jane',
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' }
              }
            }
          ]
        }
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
}

export async function startVideoGeneration(prompt: string) {
  const veoAi = getVeoAI();
  const operation = await veoAi.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `${prompt}. The video should be a high-quality educational animation or professional presentation style, visually explaining the concepts clearly.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });
  return operation;
}

export async function pollVideoOperation(operation: any) {
  const veoAi = getVeoAI();
  return await veoAi.operations.getVideosOperation({ operation });
}

export async function investigateTopic(topic: string, context: string, certificationTitle: string = 'Google Cloud'): Promise<string> {
  const prompt = `The student wants to deep dive into the following topic: "${topic}".
  
  CONTEXT: ${context}
  CERTIFICATION: ${certificationTitle}
  
  Provide a detailed, expert-level explanation of this topic. 
  1. Define the topic clearly.
  2. Explain its significance in the ${certificationTitle} ecosystem.
  3. Provide technical details, architecture patterns, or code snippets where relevant.
  4. Use analogies to simplify complex parts.
  5. ALWAYS include at least two VERIFIED links to official Google Cloud documentation for further research.
  6. Use Markdown for clear formatting.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: `You are a world-class ${certificationTitle} expert. Your goal is to provide a comprehensive, clear, and technically accurate deep dive into the requested topic. Use Markdown, bold text, and lists for readability. Always provide verified links to official documentation.`
    }
  });

  return response.text || "I'm sorry, I couldn't generate a deep dive for this topic.";
}
