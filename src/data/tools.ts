export interface ToolItem {
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  icon: string;
  offlineReady: boolean;
  keywords: string[];
}

export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const CATEGORIES: CategoryItem[] = [
  { id: "safety", title: "Secret & Safety", description: "Protect your money, privacy & verify info", emoji: "🛡️" },
  { id: "document", title: "Document & PDF", description: "Convert, merge, split & extract documents", emoji: "📄" },
  { id: "image", title: "Image Tools", description: "Remove backgrounds, resize & compress fast", emoji: "🖼️" },
  { id: "text-ai", title: "Text & AI Tools", description: "Write, fix grammar & summarize notes", emoji: "✨" },
  { id: "business", title: "Business & Work", description: "Invoices, CVs, sales tracking & branding", emoji: "💼" },
  { id: "money", title: "Money Tools", description: "Loans, group savings & live exchange rates", emoji: "💰" },
  { id: "whatsapp", title: "WhatsApp Tools", description: "Links, chat evidence PDF & status saver", emoji: "💬" },
  { id: "everyday", title: "Everyday Tools", description: "Fuel, solar, QR codes, passwords & more", emoji: "⚡" },
  { id: "language", title: "Language Tools", description: "Pidgin, Yoruba, Hausa, Igbo & global languages", emoji: "🌍" },
];

export const TOOLS: ToolItem[] = [
  { slug: "secret-note", name: "Secret Note", description: "Encrypted self-destructing message deleted after 1 view.", categoryId: "safety", icon: "Lock", offlineReady: false, keywords: ["privnote", "encrypted", "self destruct", "password"] },
  { slug: "link-checker", name: "Link Checker", description: "Check if a link is a scam, phishing site, or safe.", categoryId: "safety", icon: "ShieldAlert", offlineReady: true, keywords: ["scam", "phishing", "url", "safety"] },
  { slug: "fake-receipt-checker", name: "Fake Receipt Checker", description: "Detect edited or doctored screenshots & payment receipts.", categoryId: "safety", icon: "ScanSearch", offlineReady: true, keywords: ["fake alert", "screenshot", "ela", "tamper"] },
  { slug: "phone-checker", name: "Phone Number Checker", description: "Verify country, line type, validity & format of any number.", categoryId: "safety", icon: "PhoneCall", offlineReady: true, keywords: ["phone", "carrier", "country", "verify"] },
  { slug: "bank-account-checker", name: "Bank Account Name Checker", description: "Confirm account holder name & IBAN/NUBAN validity before paying.", categoryId: "safety", icon: "Landmark", offlineReady: false, keywords: ["nuban", "iban", "bank", "verify"] },
  { slug: "screenshot-to-text", name: "Screenshot to Text", description: "Extract copyable text from any screenshot or photo.", categoryId: "safety", icon: "FileText", offlineReady: true, keywords: ["ocr", "extract", "screenshot"] },

  { slug: "pdf-to-word", name: "PDF to Word", description: "Convert PDF files into editable .docx Word documents.", categoryId: "document", icon: "FileType", offlineReady: true, keywords: ["docx", "convert", "word"] },
  { slug: "word-to-pdf", name: "Word to PDF", description: "Turn .docx Word files into clean shareable PDFs.", categoryId: "document", icon: "FileOutput", offlineReady: true, keywords: ["docx", "pdf", "convert"] },
  { slug: "pdf-to-image", name: "PDF to Image", description: "Export PDF pages as crisp PNG or JPG images.", categoryId: "document", icon: "Images", offlineReady: true, keywords: ["png", "jpg", "pages"] },
  { slug: "image-to-pdf", name: "Image to PDF", description: "Combine photos or scans into a single PDF document.", categoryId: "document", icon: "FilePlus", offlineReady: true, keywords: ["jpg to pdf", "scan", "combine"] },
  { slug: "image-to-word", name: "Image to Word (OCR)", description: "Scan printed pages or images directly into Word/Text.", categoryId: "document", icon: "ScanText", offlineReady: true, keywords: ["ocr", "scan", "word"] },
  { slug: "merge-pdf", name: "Merge PDF", description: "Join multiple PDF files together in seconds.", categoryId: "document", icon: "Files", offlineReady: true, keywords: ["combine", "join", "pdf"] },
  { slug: "split-pdf", name: "Split PDF", description: "Extract specific pages or split a PDF into parts.", categoryId: "document", icon: "Scissors", offlineReady: true, keywords: ["extract", "pages", "cut"] },
  { slug: "compress-pdf", name: "Compress PDF", description: "Shrink PDF file size for faster WhatsApp & email uploads.", categoryId: "document", icon: "Minimize2", offlineReady: true, keywords: ["shrink", "reduce", "mb"] },
  { slug: "remove-pdf-password", name: "Remove PDF Password", description: "Unlock a password-protected PDF you own.", categoryId: "document", icon: "Unlock", offlineReady: true, keywords: ["decrypt", "unlock", "pdf"] },
  { slug: "id-to-pdf", name: "ID / Certificate to PDF", description: "Place front & back of an ID card or certificate neatly on A4 PDF.", categoryId: "document", icon: "BadgeCheck", offlineReady: true, keywords: ["id card", "nin", "passport", "certificate"] },

  { slug: "background-remover", name: "Background Remover", description: "Remove photo backgrounds cleanly for product & ID shots.", categoryId: "image", icon: "Eraser", offlineReady: true, keywords: ["transparent", "cutout", "product"] },
  { slug: "image-compressor", name: "Image Compressor", description: "Reduce image MB size without losing clear quality.", categoryId: "image", icon: "Shrink", offlineReady: true, keywords: ["kb", "optimize", "compress"] },
  { slug: "image-resizer", name: "Image Resizer", description: "Resize pictures to exact pixel width, height, or social ratios.", categoryId: "image", icon: "Maximize", offlineReady: true, keywords: ["dimensions", "crop", "resize"] },
  { slug: "image-converter", name: "JPG / PNG Converter", description: "Convert instantly between JPG, PNG, and WEBP formats.", categoryId: "image", icon: "RefreshCw", offlineReady: true, keywords: ["jpg to png", "png to jpg", "webp"] },

  { slug: "ai-paraphraser", name: "AI Paraphraser", description: "Rephrase sentences cleanly while keeping original meaning.", categoryId: "text-ai", icon: "Sparkles", offlineReady: true, keywords: ["rephrase", "rewrite", "ai"] },
  { slug: "grammar-fixer", name: "Grammar Fixer", description: "Fix spelling, punctuation, and awkward phrasing in 1 click.", categoryId: "text-ai", icon: "SpellCheck", offlineReady: true, keywords: ["proofread", "spelling", "english"] },
  { slug: "word-counter", name: "Word Counter", description: "Count words, characters, sentences & reading time.", categoryId: "text-ai", icon: "Hash", offlineReady: true, keywords: ["characters", "length", "essay"] },
  { slug: "text-rewriter", name: "Text Rewriter", description: "Change tone to formal, casual, salesy, or concise.", categoryId: "text-ai", icon: "PenTool", offlineReady: true, keywords: ["tone", "polish", "email"] },
  { slug: "ai-summarizer", name: "AI Summarizer", description: "Turn long notes or articles into short bullet summaries.", categoryId: "text-ai", icon: "ListFilter", offlineReady: true, keywords: ["tldr", "bullets", "summary"] },

  { slug: "brief-to-pdf", name: "Brief to PDF", description: "Turn messy client WhatsApp briefs into clean project PDFs.", categoryId: "business", icon: "ClipboardCheck", offlineReady: true, keywords: ["client", "scope", "proposal"] },
  { slug: "invoice-generator", name: "Invoice Generator", description: "Create branded invoices with tax/discount & download PDF.", categoryId: "business", icon: "ReceiptText", offlineReady: true, keywords: ["bill", "invoice", "pdf"] },
  { slug: "receipt-generator", name: "Receipt Generator", description: "Issue instant payment receipts for customers in PDF/image.", categoryId: "business", icon: "BadgeDollarSign", offlineReady: true, keywords: ["receipt", "payment", "proof"] },
  { slug: "business-name-generator", name: "Business Name Generator", description: "Generate catchy brand & shop names for your niche.", categoryId: "business", icon: "Lightbulb", offlineReady: true, keywords: ["brand", "startup", "naming"] },
  { slug: "logo-maker", name: "Logo Maker", description: "Design a clean SVG/PNG business logo in seconds.", categoryId: "business", icon: "Palette", offlineReady: true, keywords: ["logo", "brand", "svg"] },
  { slug: "cv-maker", name: "CV Maker", description: "Fill your details & download an ATS-friendly PDF resume.", categoryId: "business", icon: "UserCheck", offlineReady: true, keywords: ["resume", "job", "cv"] },
  { slug: "cover-letter-generator", name: "Cover Letter Generator", description: "Write a tailored job cover letter in seconds.", categoryId: "business", icon: "MailCheck", offlineReady: true, keywords: ["job", "application", "ai"] },
  { slug: "daily-sales-tracker", name: "Daily Sales Tracker", description: "Log daily sales, expenses & auto-calculate net profit.", categoryId: "business", icon: "TrendingUp", offlineReady: true, keywords: ["bookkeeping", "profit", "shop"] },
  { slug: "price-calculator", name: "Price & Profit Calculator", description: "Calculate selling price after cost, transport & target profit.", categoryId: "business", icon: "Calculator", offlineReady: true, keywords: ["margin", "pricing", "transport"] },

  { slug: "loan-calculator", name: "Loan Payback Calculator", description: "See monthly repayment & total interest before borrowing.", categoryId: "money", icon: "Percent", offlineReady: true, keywords: ["interest", "loan", "debt"] },
  { slug: "savings-calculator", name: "Savings / Contribution Tracker", description: "Track group savings (Ajo/Esusu/Chama) & who has collected.", categoryId: "money", icon: "PiggyBank", offlineReady: true, keywords: ["ajo", "esusu", "chama", "group"] },
  { slug: "currency-converter", name: "Currency Converter", description: "Live exchange rates with cached fallback.", categoryId: "money", icon: "ArrowLeftRight", offlineReady: true, keywords: ["usd", "ngn", "gbp", "eur", "fx"] },

  { slug: "whatsapp-link-generator", name: "WhatsApp Link Generator", description: "Create direct wa.me links with custom pre-filled message.", categoryId: "whatsapp", icon: "Link2", offlineReady: true, keywords: ["wa.me", "chat link", "sales"] },
  { slug: "whatsapp-chat-to-pdf", name: "WhatsApp Chat to PDF", description: "Export exported WhatsApp .txt chats into clean PDF evidence.", categoryId: "whatsapp", icon: "MessageSquareText", offlineReady: true, keywords: ["evidence", "chat", "dispute"] },
  { slug: "whatsapp-status-downloader", name: "WhatsApp Status Saver & Prep", description: "Save/preview status files & prep media for status.", categoryId: "whatsapp", icon: "Download", offlineReady: true, keywords: ["status", "video", "image"] },

  { slug: "fuel-cost-calculator", name: "Fuel Cost Calculator", description: "Estimate fuel needed & trip cost by distance and price.", categoryId: "everyday", icon: "Fuel", offlineReady: true, keywords: ["petrol", "diesel", "trip"] },
  { slug: "solar-calculator", name: "Solar Calculator", description: "Calculate solar panels, battery & inverter size for shop/home.", categoryId: "everyday", icon: "Sun", offlineReady: true, keywords: ["inverter", "panels", "battery"] },
  { slug: "qr-code-generator", name: "QR Code Generator", description: "Create downloadable QR codes for links, Wi-Fi & menus.", categoryId: "everyday", icon: "QrCode", offlineReady: true, keywords: ["qr", "barcode", "scan"] },
  { slug: "password-generator", name: "Password Generator", description: "Generate uncrackable passwords locally on your device.", categoryId: "everyday", icon: "KeyRound", offlineReady: true, keywords: ["security", "random", "pass"] },
  { slug: "age-calculator", name: "Age Calculator", description: "Exact age in years, months, days & next birthday countdown.", categoryId: "everyday", icon: "Calendar", offlineReady: true, keywords: ["birthday", "dob", "age"] },
  { slug: "love-calculator", name: "Love Calculator", description: "Fun compatibility meter between two names.", categoryId: "everyday", icon: "Heart", offlineReady: true, keywords: ["fun", "match", "love"] },

  { slug: "pidgin-translator", name: "English to Pidgin Translator", description: "Translate adverts & captions into catchy Pidgin.", categoryId: "language", icon: "Languages", offlineReady: true, keywords: ["pidgin", "advert", "caption"] },
  { slug: "nigerian-language-translator", name: "Hausa / Yoruba / Igbo Translator", description: "Quick business phrases & translations for local customers.", categoryId: "language", icon: "Globe", offlineReady: true, keywords: ["hausa", "yoruba", "igbo"] },
  { slug: "global-language-translator", name: "Spanish / French / Portuguese", description: "Quick international business & travel translations.", categoryId: "language", icon: "MessageCircle", offlineReady: true, keywords: ["spanish", "french", "portuguese"] },
];