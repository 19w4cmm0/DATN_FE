import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  Upload,
  FileText,
  Search,
  Languages,
  Hash,
  Type,
  Ruler,
  X,
  ChevronDown,
  ChevronUp,
  Save,
} from "lucide-react";
import { analyzeText as analyzeTextAPI } from "../../services/documentServices";
import { uploadText, updateDocument } from "../../services/documentServices";
import { useLocation, useNavigate } from "react-router-dom";
import { HighlightWithinTextarea } from "react-highlight-within-textarea";
import { useTheme } from "../../utils/ThemeContext";
import "./index.scss";
import  SaveModal  from "./modal";

// Hook useDebounce
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

// Skeleton Components
const SkeletonUploadButton = () => (
  <div className="skeleton skeleton-upload-button" />
);

const SkeletonSearchBar = () => (
  <div className="skeleton skeleton-search-bar" />
);

const SkeletonTextArea = () => <div className="skeleton skeleton-textarea" />;

const SkeletonStatsCard = () => (
  <div className="skeleton-stats-card bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="skeleton skeleton-text-sm" style={{ width: "60%" }} />
        <div className="skeleton skeleton-text-lg" style={{ width: "40%" }} />
      </div>
      <div>
        <div className="skeleton skeleton-text-sm" style={{ width: "60%" }} />
        <div className="skeleton skeleton-text-lg" style={{ width: "40%" }} />
      </div>
    </div>
  </div>
);

const SkeletonAnalysisCard = ({ showTabs = false }) => (
  <div className="skeleton-analysis-card">
    <div className="skeleton-header">
      <div className="skeleton skeleton-circle" />
      <div className="skeleton skeleton-text" />
    </div>

    {showTabs && (
      <div className="skeleton-tab-group">
        <div className="skeleton skeleton-button" />
        <div className="skeleton skeleton-button" />
        <div className="skeleton skeleton-button" />
      </div>
    )}

    <div className="skeleton-content">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="skeleton-word-item">
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-pill" />
        </div>
      ))}
    </div>
  </div>
);

const SkeletonLanguageCard = () => (
  <div className="skeleton-analysis-card">
    <div className="skeleton-header">
      <div className="skeleton skeleton-circle" />
      <div className="skeleton skeleton-text" />
    </div>

    <div className="skeleton-content">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="skeleton-language-item">
          <div className="skeleton skeleton-text" />
          <div className="skeleton-progress-group">
            <div className="skeleton skeleton-progress" />
            <div className="skeleton skeleton-text-sm" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const SkeletonPillsCard = () => (
  <div className="skeleton-analysis-card">
    <div className="skeleton-header">
      <div className="skeleton skeleton-circle" />
      <div className="skeleton skeleton-text" />
    </div>

    <div className="skeleton-pills-group">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="skeleton skeleton-pill" />
      ))}
    </div>
  </div>
);

export default function TextPreprocessor() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { theme } = useTheme();
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [selectedTab, setSelectedTab] = useState("single");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const textAreaRef = useRef(null);
  const highlightContainerRef = useRef(null);

  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [documentId, setDocumentId] = useState(null);
  const location = useLocation();
  const idNavigate = location.state?.documentId;
  const gcUrl = location.state?.gcsUrl;
  const fileName = location.state?.fileName;
  const initialName = location.state?.name;
  const [content, setContent] = useState("");

  // Search bar states
  const [showSearchBar, setShowSearchBar] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [matchWholeWord, setMatchWholeWord] = useState(false);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [matches, setMatches] = useState([]);

  // Debounce
  const debouncedText = useDebounce(text, 500);

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // useEffect để lấy nội dung file từ GCS
  useEffect(() => {
    if (gcUrl) {
      (async () => {
        try {
          const response = await fetch(
            `http://localhost:5000/api/gcs/signed-url?filename=${fileName}`
          );
          const data = await response.json();
          const fileResponse = await fetch(data.signedUrl);
          const fileText = await fileResponse.text();
          setText(fileText);
        } catch (error) {
          console.error("Lỗi khi tải nội dung:", error);
        }
      })();
    }
  }, [gcUrl, fileName]);

  // Keyboard shortcut Ctrl+F
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        setShowSearchBar(true);
      }
      if (e.key === "Escape" && showSearchBar) {
        setShowSearchBar(false);
        setSearchTerm("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSearchBar]);

  // Logic phân tích văn bản
  // useEffect(() => {
  //   if (debouncedText.trim() === "") {
  //     setAnalysis(null);
  //     return;
  //   }
  //   const runAnalysis = async () => {
  //     setLoading(true);
  //     try {
  //       const result = await analyzeTextAPI(debouncedText);
  //       setAnalysis(result);
  //     } catch (err) {
  //       console.error("Analyze error:", err);
  //     }
  //     setLoading(false);
  //   };
  //   runAnalysis();
  // }, [debouncedText]);
  const handleAnalyze = async () => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      const result = await analyzeTextAPI(text);
      setAnalysis(result);
    } catch (err) {
      console.error("Analyze error:", err);
    }
    setLoading(false);
  };

  // Escape for regex
  const escapeForRegex = useCallback((str) => {
    return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
  }, []);

  // Find matches - Memoized
  const findMatches = useCallback(
    (content, search, caseSensitive, wholeWord) => {
      if (!search) return [];
      let flags = caseSensitive ? "g" : "gi";
      let pattern = wholeWord
        ? `(?<!\\p{L})(${escapeForRegex(search)})(?!\\p{L})`
        : escapeForRegex(search);
      let regex;
      try {
        regex = new RegExp(pattern, wholeWord ? flags + "u" : flags);
      } catch (e) {
        regex = new RegExp(escapeForRegex(search), flags);
      }
      const matches = [];
      let match;
      while ((match = regex.exec(content)) !== null) {
        matches.push({
          index: match.index,
          length: match[0].length,
          text: match[0],
        });
      }
      return matches;
    },
    [escapeForRegex]
  );

  // Update search matches
  useEffect(() => {
    if (!searchTerm || !text) {
      setMatches([]);
      setTotalMatches(0);
      setCurrentMatchIndex(0);
      return;
    }

    const foundMatches = findMatches(
      text,
      searchTerm,
      matchCase,
      matchWholeWord
    );
    setMatches(foundMatches);
    setTotalMatches(foundMatches.length);
    setCurrentMatchIndex(foundMatches.length > 0 ? 0 : -1);
  }, [searchTerm, text, matchCase, matchWholeWord, findMatches]);

  // Memoize highlights để tránh re-render
  const rtwhHighlights = useMemo(() => {
    if (matches.length === 0) return [];

    return matches.map((match, idx) => {
      const isActive = idx === currentMatchIndex;
      return {
        highlight: [match.index, match.index + match.length],
        className: `highlight-match ${isActive ? "active-match" : ""}`,
      };
    });
  }, [matches, currentMatchIndex]);

  // Optimized scroll to match
  const scrollToMatch = useCallback(() => {
    if (currentMatchIndex < 0 || matches.length === 0) return;

    requestAnimationFrame(() => {
      const container = highlightContainerRef.current;
      if (!container) return;

      const activeMatch = container.querySelector(".active-match");
      if (activeMatch) {
        activeMatch.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
      }
    });
  }, [currentMatchIndex, matches]);

  // Throttled scroll effect
  useEffect(() => {
    const timeoutId = setTimeout(scrollToMatch, 100);
    return () => clearTimeout(timeoutId);
  }, [scrollToMatch]);

  // Handle file upload
  const handleFileUpload = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const content = event.target.result;
        setText(content);
      };
      reader.readAsText(file);
    }
  }, []);

  // Navigate match
  const navigateMatch = useCallback(
    (direction) => {
      if (totalMatches === 0) return;
      let newIndex = currentMatchIndex + direction;
      if (newIndex < 0) newIndex = totalMatches - 1;
      if (newIndex >= totalMatches) newIndex = 0;
      setCurrentMatchIndex(newIndex);
    },
    [currentMatchIndex, totalMatches]
  );

  // Replace one
  const replaceOne = useCallback(async () => {
    if (currentMatchIndex < 0 || matches.length === 0) return;
    const match = matches[currentMatchIndex];
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + match.length);
    const newText = before + replaceTerm + after;
    setText(newText);
  }, [currentMatchIndex, matches, text, replaceTerm]);

  // Replace all
  const replaceAll = useCallback(async () => {
    if (matches.length === 0) return;
    const flags = matchCase ? "g" : "gi";
    const pattern = matchWholeWord
      ? `(?<!\\p{L})(${escapeForRegex(searchTerm)})(?!\\p{L})`
      : escapeForRegex(searchTerm);
    let regex;
    try {
      regex = new RegExp(pattern, matchWholeWord ? flags + "u" : flags);
    } catch (e) {
      regex = new RegExp(escapeForRegex(searchTerm), flags);
    }
    const newText = text.replace(regex, replaceTerm);
    setText(newText);
  }, [
    matches,
    text,
    searchTerm,
    replaceTerm,
    matchCase,
    matchWholeWord,
    escapeForRegex,
  ]);

  // Highlight text
  const highlightText = useCallback((searchWord) => {
    if (!searchWord) return;
    setSearchTerm(searchWord);
    setShowSearchBar(true);
  }, []);

  const handleClick = () => {
    navigate(`/listText`);
  };
  const handleSave = () => {
    setIsModalOpen(true);
  };
  const handleSaveWithName = useCallback(async (name) => {
    if (!idNavigate) {
      const res = await uploadText(text, name);
      setDocumentId(res.documentId);
      setIsModalOpen(false);
      navigate(`/listText`);
    } else {
      const res = await updateDocument(idNavigate, text, name);
      setIsModalOpen(false);
      navigate(`/listText`);
    }
  }, [documentId, text]);

  // Handle text change - Optimized
  const handleTextChange = useCallback((value) => {
    setText(value);
  }, []);

  // Format duration
  const formatDuration = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  }, []);

  return (
    <div className={`min-h-screen p-6 theme-${theme}`}>
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
            <h1
              className="text-3xl font-bold flex items-center gap-3"
              style={{ color: "white !important" }}
            >
              <FileText className="w-8 h-8" />
              Text Preprocessor
            </h1>
            <p className="mt-2 text-blue-100">
              Upload, paste, and analyze your text with advanced preprocessing
              tools
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 p-6">
            {/* Left Panel */}
            <div className="flex flex-col gap-4">
              {initialLoading ? (
                <>
                  <SkeletonUploadButton />
                  <SkeletonSearchBar />
                  <SkeletonTextArea />
                  <SkeletonStatsCard />
                </>
              ) : (
                <>
                  <label className="cursor-pointer">
                    <div className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      <Upload className="w-5 h-5" />
                      <span>Upload File</span>
                    </div>
                    <input
                      type="file"
                      accept=".txt,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* VS Code Style Search Bar */}
                  {showSearchBar && (
                    <div className="bg-gray-800 text-white rounded-lg p-3 shadow-lg content-loaded">
                      <div className="flex items-center gap-2 mb-2">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Find"
                          className="flex-1 bg-gray-700 text-white px-3 py-1 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          autoFocus
                        />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setMatchCase(!matchCase)}
                            className={`p-1 rounded hover:bg-gray-700 transition normal ${
                              matchCase ? "bg-gray-600" : ""
                            }`}
                            title="Match Case (Aa)"
                          >
                            <span className="text-xs font-bold">Aa</span>
                          </button>
                          <button
                            onClick={() => setMatchWholeWord(!matchWholeWord)}
                            className={`p-1 rounded hover:bg-gray-700 transition normal${
                              matchWholeWord ? "bg-gray-600" : ""
                            }`}
                            title="Match Whole Word (ab)"
                          >
                            <span className="text-xs font-bold">ab</span>
                          </button>
                        </div>
                        <div className="text-xs text-gray-400 min-w-16 text-center">
                          {totalMatches > 0
                            ? `${currentMatchIndex + 1}/${totalMatches}`
                            : "No results"}
                        </div>
                        <button
                          onClick={() => navigateMatch(-1)}
                          className="p-1 rounded hover:bg-gray-700 disabled:opacity-30 transition normal"
                          disabled={totalMatches === 0}
                          title="Previous Match"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigateMatch(1)}
                          className="p-1 rounded hover:bg-gray-700 disabled:opacity-30 transition normal"
                          disabled={totalMatches === 0}
                          title="Next Match"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setShowSearchBar(false);
                            setSearchTerm("");
                          }}
                          className="p-1 rounded hover:bg-gray-700 transition normal"
                          title="Close (Esc)"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={replaceTerm}
                          onChange={(e) => setReplaceTerm(e.target.value)}
                          placeholder="Replace"
                          className="flex-1 bg-gray-700 text-white px-3 py-1 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          onClick={replaceOne}
                          className="px-3 py-1 bg-gray-700 rounded text-xs hover:bg-gray-600 disabled:opacity-30 transition"
                          disabled={totalMatches === 0}
                          title="Replace"
                        >
                          Replace
                        </button>
                        <button
                          onClick={replaceAll}
                          className="px-3 py-1 bg-gray-700 rounded text-xs hover:bg-gray-600 disabled:opacity-30 transition"
                          disabled={totalMatches === 0}
                          title="Replace All"
                        >
                          Replace All
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Text Input Area với Highlight */}
                  <div
                    className="area content-loaded"
                    ref={highlightContainerRef}
                  >
                    <HighlightWithinTextarea
                      value={text}
                      highlight={rtwhHighlights}
                      onChange={handleTextChange}
                      placeholder="Paste your text here..."
                      className="w-full h-full"
                    />
                  </div>

                  {loading ? (
                    <SkeletonStatsCard />
                  ) : (
                    analysis && (
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200 content-loaded">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm text-gray-600">
                              Total Words
                            </div>
                            <div className="text-2xl font-bold text-blue-600">
                              {analysis.wordCount}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">
                              Audio Duration
                            </div>
                            <div className="text-2xl font-bold text-indigo-600">
                              {formatDuration(analysis.estimatedAudioDuration)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      Lưu
                    </button>
                    <button
                      onClick={handleAnalyze}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Phân tích
                    </button>
                  </div>
                  <SaveModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveWithName}
                    initialName={initialName}
                  />
                </>
              )}
            </div>

            {/* Right Panel */}
            <div className="flex flex-col gap-4">
              {initialLoading || loading ? (
                <>
                  <SkeletonAnalysisCard showTabs={true} />
                  <SkeletonLanguageCard />
                  <SkeletonPillsCard />
                  <SkeletonPillsCard />
                  <SkeletonPillsCard />
                </>
              ) : (
                analysis && (
                  <>
                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 content-loaded">
                      <div className="flex items-center gap-2 mb-3">
                        <Type className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-bold">
                          Top Words (Case Sensitive)
                        </h3>
                      </div>

                      <div className="flex gap-2 mb-3">
                        {["single", "bigrams", "trigrams"].map((tab) => (
                          <button
                            key={tab}
                            onClick={() => setSelectedTab(tab)}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                              selectedTab === tab
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                          >
                            {tab === "single"
                              ? "1 Word"
                              : tab === "bigrams"
                              ? "2 Words"
                              : "3 Words"}
                          </button>
                        ))}
                      </div>

                      <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                        {analysis.topWords[selectedTab]?.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() =>
                              highlightText(item.word || item.phrase)
                            }
                            className="flex justify-between items-center p-2 bg-gray-50 rounded cursor-pointer hover:bg-blue-50 transition"
                          >
                            <span className="font-mono text-sm">
                              {item.word || item.phrase}
                            </span>
                            <span className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 content-loaded">
                      <div className="flex items-center gap-2 mb-3">
                        <Languages className="w-5 h-5 text-green-600" />
                        <h3 className="text-lg font-bold">Languages</h3>
                      </div>
                      {analysis.languages && analysis.languages.length > 3 && (
                        <button
                          onClick={() => setShowAllLanguages(!showAllLanguages)}
                          className="text-sm text-blue-600 font-medium mb-2 hover:underline"
                        >
                          {showAllLanguages
                            ? "Show Less"
                            : `Show All (${analysis.languages.length})`}
                        </button>
                      )}
                      <div className="flex flex-col gap-2">
                        {analysis.languages
                          ?.slice(0, showAllLanguages ? undefined : 3)
                          .map((lang, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between items-center p-2 bg-gray-50 rounded"
                            >
                              <span className="font-medium">{lang.name}</span>
                              <div className="flex items-center gap-2">
                                <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-green-600"
                                    style={{ width: `${lang.percentage}%` }}
                                  />
                                </div>
                                <span className="text-sm text-gray-600">
                                  {lang.percentage}%
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 content-loaded">
                      <div className="flex items-center gap-2 mb-3">
                        <Hash className="w-5 h-5 text-purple-600" />
                        <h3 className="text-lg font-bold">
                          Special Characters
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {analysis.specialCharacters
                          ?.slice(0, 10)
                          .map((item, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm cursor-pointer hover:bg-purple-200 transition"
                              onClick={() => highlightText(item.char)}
                            >
                              {item.char} ({item.count})
                            </div>
                          ))}
                        {analysis.specialCharacters?.length === 0 && (
                          <span className="text-gray-400 text-sm">
                            No special characters found
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 content-loaded">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-orange-600" />
                        <h3 className="text-lg font-bold">Abbreviations</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {analysis.abbreviations
                          ?.slice(0, 10)
                          .map((item, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-mono cursor-pointer hover:bg-orange-200 transition"
                              onClick={() => highlightText(item.abbrev)}
                            >
                              {item.abbrev} ({item.count})
                            </div>
                          ))}
                        {analysis.abbreviations?.length === 0 && (
                          <span className="text-gray-400 text-sm">
                            No abbreviations found
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 content-loaded">
                      <div className="flex items-center gap-2 mb-3">
                        <Ruler className="w-5 h-5 text-red-600" />
                        <h3 className="text-lg font-bold">Measurement Units</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {analysis.measurementUnits
                          ?.slice(0, 10)
                          .map((item, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-mono cursor-pointer hover:bg-red-200 transition"
                              onClick={() => highlightText(item.unit)}
                            >
                              {item.unit} ({item.count})
                            </div>
                          ))}
                        {analysis.measurementUnits?.length === 0 && (
                          <span className="text-gray-400 text-sm">
                            No measurement units found
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
