// Curated catalog of AI models/tools the app can recommend.
// The LLM picks from these ids so it can't invent models that don't exist.
// Names are kept at the family level because exact versions change often —
// review this list every few months and update as the market moves.

export type ModelEntry = {
  id: string;
  name: string;
  provider: string;
  bestFor: string;
  access: string; // how a non-technical user can try it
  cost: "Free" | "Free tier" | "Paid" | "Open source";
};

export const MODEL_CATALOG: ModelEntry[] = [
  // General chat, writing, coding
  { id: "claude", name: "Claude (Opus / Sonnet)", provider: "Anthropic", bestFor: "Coding, long careful writing, following detailed instructions, analysing documents", access: "claude.ai", cost: "Free tier" },
  { id: "claude-haiku", name: "Claude Haiku", provider: "Anthropic", bestFor: "Fast, cheap, high-volume tasks like classification and short replies", access: "claude.ai / API", cost: "Paid" },
  { id: "gpt", name: "ChatGPT (GPT flagship)", provider: "OpenAI", bestFor: "All-round assistant, brainstorming, writing, coding, data analysis with file uploads", access: "chatgpt.com", cost: "Free tier" },
  { id: "gpt-mini", name: "GPT mini models", provider: "OpenAI", bestFor: "Cheap, fast automation and simple tasks at scale", access: "OpenAI API", cost: "Paid" },
  { id: "gemini-pro", name: "Gemini Pro", provider: "Google", bestFor: "Very long documents/videos, multimodal input, Google Workspace tasks", access: "gemini.google.com", cost: "Free tier" },
  { id: "gemini-flash", name: "Gemini Flash", provider: "Google", bestFor: "Fast and cheap everyday tasks, summaries, high-volume processing", access: "gemini.google.com / AI Studio", cost: "Free tier" },
  { id: "grok", name: "Grok", provider: "xAI", bestFor: "Real-time info from X/Twitter, casual conversation", access: "grok.com", cost: "Free tier" },
  { id: "mistral", name: "Mistral (Le Chat / Mistral Large)", provider: "Mistral AI", bestFor: "European data residency, multilingual writing, enterprise use", access: "chat.mistral.ai", cost: "Free tier" },
  { id: "codestral", name: "Codestral", provider: "Mistral AI", bestFor: "Code completion inside editors", access: "Mistral API / IDE plugins", cost: "Free tier" },
  { id: "copilot", name: "GitHub Copilot", provider: "GitHub / Microsoft", bestFor: "AI coding help inside VS Code and other editors", access: "github.com/features/copilot", cost: "Free tier" },
  { id: "ms-copilot", name: "Microsoft 365 Copilot", provider: "Microsoft", bestFor: "Word, Excel, PowerPoint, Outlook and Teams tasks in companies", access: "Microsoft 365", cost: "Paid" },
  { id: "cohere", name: "Cohere Command", provider: "Cohere", bestFor: "Enterprise search, RAG over company documents, private deployment", access: "cohere.com", cost: "Paid" },
  { id: "amazon-nova", name: "Amazon Nova (via Bedrock)", provider: "Amazon", bestFor: "Businesses already on AWS needing managed, cost-effective models", access: "AWS Bedrock", cost: "Paid" },
  { id: "ibm-granite", name: "IBM Granite", provider: "IBM", bestFor: "Regulated enterprises needing transparent, business-focused open models", access: "watsonx.ai / Hugging Face", cost: "Open source" },

  // Reasoning & research
  { id: "deepseek", name: "DeepSeek (chat & reasoning)", provider: "DeepSeek", bestFor: "Low-cost strong reasoning, maths and coding; open weights", access: "chat.deepseek.com", cost: "Free" },
  { id: "perplexity", name: "Perplexity", provider: "Perplexity AI", bestFor: "Web research with cited sources, up-to-date facts", access: "perplexity.ai", cost: "Free tier" },
  { id: "deep-research", name: "Deep Research modes (ChatGPT / Gemini / Claude)", provider: "Various", bestFor: "Multi-page research reports that read many sources", access: "Inside ChatGPT, Gemini or Claude", cost: "Free tier" },
  { id: "notebooklm", name: "NotebookLM", provider: "Google", bestFor: "Studying your own PDFs/notes, summaries and audio overviews", access: "notebooklm.google.com", cost: "Free" },

  // Open source / self-hosted
  { id: "llama", name: "Llama", provider: "Meta", bestFor: "Open-weight general model to run privately or cheaply via Groq/Together", access: "meta.ai / Ollama / Groq", cost: "Open source" },
  { id: "qwen", name: "Qwen (incl. Qwen Coder)", provider: "Alibaba", bestFor: "Strong open models for coding and multilingual (esp. Chinese) tasks", access: "chat.qwen.ai / Ollama", cost: "Open source" },
  { id: "gemma", name: "Gemma", provider: "Google", bestFor: "Small open models that run on a laptop for private offline use", access: "Ollama / LM Studio", cost: "Open source" },

  // App builders for vibe coders
  { id: "v0", name: "v0", provider: "Vercel", bestFor: "Generating web UI and full Next.js apps from a description", access: "v0.app", cost: "Free tier" },
  { id: "lovable", name: "Lovable", provider: "Lovable", bestFor: "Non-coders building full web apps with a database by chatting", access: "lovable.dev", cost: "Free tier" },
  { id: "bolt", name: "Bolt.new", provider: "StackBlitz", bestFor: "Prototyping full-stack web apps in the browser", access: "bolt.new", cost: "Free tier" },
  { id: "cursor", name: "Cursor", provider: "Anysphere", bestFor: "AI-first code editor for building and editing real projects", access: "cursor.com", cost: "Free tier" },
  { id: "claude-code", name: "Claude Code", provider: "Anthropic", bestFor: "Agentic coding in the terminal/IDE: multi-file changes, refactors, running tests", access: "claude.com/claude-code", cost: "Paid" },

  // Images
  { id: "midjourney", name: "Midjourney", provider: "Midjourney", bestFor: "Artistic, highly aesthetic images and concept art", access: "midjourney.com", cost: "Paid" },
  { id: "gpt-image", name: "ChatGPT image generation", provider: "OpenAI", bestFor: "Images that follow detailed instructions, edits, text in images", access: "chatgpt.com", cost: "Free tier" },
  { id: "imagen", name: "Imagen / Gemini image", provider: "Google", bestFor: "Photorealistic images and quick edits", access: "gemini.google.com", cost: "Free tier" },
  { id: "ideogram", name: "Ideogram", provider: "Ideogram", bestFor: "Logos, posters and images with accurate text", access: "ideogram.ai", cost: "Free tier" },
  { id: "flux", name: "FLUX / Stable Diffusion", provider: "Black Forest Labs / Stability AI", bestFor: "Open image models you can customise or run locally", access: "Hugging Face / ComfyUI", cost: "Open source" },
  { id: "canva", name: "Canva AI", provider: "Canva", bestFor: "Social posts, presentations and designs with templates", access: "canva.com", cost: "Free tier" },

  // Video & audio
  { id: "veo", name: "Veo", provider: "Google", bestFor: "High-quality short video clips with sound", access: "Gemini / Google Flow", cost: "Paid" },
  { id: "sora", name: "Sora", provider: "OpenAI", bestFor: "Creative short video generation", access: "sora.com", cost: "Paid" },
  { id: "runway", name: "Runway", provider: "Runway", bestFor: "Video generation and editing for creators", access: "runwayml.com", cost: "Free tier" },
  { id: "elevenlabs", name: "ElevenLabs", provider: "ElevenLabs", bestFor: "Realistic voiceovers, voice cloning, dubbing", access: "elevenlabs.io", cost: "Free tier" },
  { id: "suno", name: "Suno", provider: "Suno", bestFor: "Generating songs and music from a description", access: "suno.com", cost: "Free tier" },
];

export const MODEL_IDS = new Set(MODEL_CATALOG.map((m) => m.id));

export function catalogForPrompt(): string {
  return MODEL_CATALOG.map((m) => `${m.id}: ${m.name} (${m.provider}) — ${m.bestFor}`).join("\n");
}
