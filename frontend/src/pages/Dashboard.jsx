import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, FileText, Zap, Sparkles, TrendingUp, AlertTriangle, 
  Lightbulb, CheckCircle, LogOut, Eye, FileDown, Briefcase, GraduationCap, 
  Code, Rocket, Check, Trophy, Moon, Sun, MapPin, Calendar, Layout, Copy, Loader2, Link as LinkIcon, Search
} from 'lucide-react';
import axios from 'axios';

const useAuth = () => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ats_user');
      return savedUser ? JSON.parse(savedUser) : { name: 'User', email: 'user@example.com' };
    } catch {
      return { name: 'User', email: 'user@example.com' };
    }
  });
  const token = localStorage.getItem('ats_token');

  const logout = () => {
    localStorage.removeItem('ats_user');
    localStorage.removeItem('ats_token');
    setUser(null);
    window.location.href = '/login';
  };

  return { user, token, logout };
};

const Dashboard = () => {
  const { token, user, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [optimizedResume, setOptimizedResume] = useState(null);
  const [latexCode, setLatexCode] = useState('');
  const [jobLinks, setJobLinks] = useState([]);
  const [viewMode, setViewMode] = useState('report'); // 'report', 'preview', 'code', 'jobs'
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  
  const resumeRef = useRef();
  const API_BASE_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { 
      if (document.body && document.body.contains(script)) {
        document.body.removeChild(script); 
      }
    };
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && (selectedFile.type === 'application/pdf' || selectedFile.name.endsWith('.docx'))) {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Invalid format. Please upload a PDF or DOCX file.');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return setError('Upload a resume first.');
    setLoading(true); 
    setError(''); 
    setOptimizedResume(null);
    setLatexCode('');
    setJobLinks([]);
    
    const formData = new FormData();
    formData.append('file', file);
    if (jobDescription) formData.append('job_description', jobDescription);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/upload_resume`, formData, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(res.data); 
      setViewMode('report');

      // Automate generation if Job Description is supplied together
      if (jobDescription && res.data.report && res.data.report.experience) {
        setOptimizedResume(res.data.report);
        
        // Use the pre-compiled LaTeX directly from response
        if (res.data.report.latex_code) {
          setLatexCode(res.data.report.latex_code);
        }
      }
      
      // Auto-fetch job links asynchronously in background to speed up dashboard loads
      axios.post(`${API_BASE_URL}/api/search_jobs`, {
        resume_text: res.data.extracted_text,
        missing_keywords: res.data.report?.missing_keywords || []
      }, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(jobRes => setJobLinks(jobRes.data.job_links))
      .catch(console.error);


    } catch (err) { 
      if (err.response?.status === 401) {

        logout();
      } else {
        setError(err.response?.data?.detail || 'Analysis failed.'); 
      }
    } finally { 
      setLoading(false); 
    }
  };

  const handleGenerate = async () => {
    if (!result || !token) return setError("Please analyze a resume first.");
    
    setIsGenerating(true); 
    setError('');
    setViewMode('preview');

    try {
      // 1. Generate layout and pre-compiled LaTeX directly
      const res = await axios.post(`${API_BASE_URL}/api/generate_resume`, {
        resume_text: result.extracted_text,
        job_description: jobDescription || '',
        missing_keywords: result.report?.missing_keywords || [],
        special_instructions: specialInstructions || ''
      }, { headers: { 'Authorization': `Bearer ${token}` } });
      
      setOptimizedResume(res.data.optimized_resume);

      if (res.data.optimized_resume?.latex_code) {
        setLatexCode(res.data.optimized_resume.latex_code);
      }

    } catch (err) { 
      if (err.response?.status === 401) {

        logout();
      } else {
        setError(`Generation Failed: ${err.response?.data?.detail || err.message}`); 
      }
    } finally { 
      setIsGenerating(false); 
    }
  };

  const handleDownloadPDF = () => {
    const element = resumeRef.current;
    if (!element) return;
    const opt = {
      margin: 0,
      filename: `${user?.name || 'Resume'}_Optimized.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { scale: 4, useCORS: true, letterRendering: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    window.html2pdf().set(opt).from(element).save();
  };

  const handleCopyCode = () => {
    if (latexCode) {
      navigator.clipboard.writeText(latexCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 max-w-7xl mx-auto font-sans bg-[#F9FBFC] dark:bg-slate-950">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Layout className="text-[#2F9F8F]" size={32}/> ATS <span className="text-[#2F9F8F]">Precision</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 uppercase text-[10px] tracking-[0.2em]">Professional Level Screening</p>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-xs font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-6 py-3 rounded-2xl border border-red-100 dark:border-red-900/30 shadow-sm uppercase tracking-widest transition-all">
          <LogOut size={16} /> Logout
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 border border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-[#2F9F8F]" />
            <h3 className="text-xl font-black mb-8 uppercase flex items-center gap-2 text-slate-900 dark:text-white">
              <UploadCloud size={22} className="text-[#2F9F8F]"/> 01. Configure Source
            </h3>
            <label className="flex flex-col items-center justify-center w-full h-52 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2rem] cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100 transition-all group">
              <FileText size={48} className={file ? "text-[#2F9F8F]" : "text-slate-300"} />
              <p className="text-sm font-bold text-slate-500 mt-4">{file ? file.name : "Select Resume File (PDF/DOCX)"}</p>
              <input type="file" className="hidden" onChange={handleFileChange} />
            </label>
            <p className="text-[10px] font-black uppercase text-slate-400 mt-6 mb-2 flex items-center gap-1"><Briefcase size={12} className="text-[#2F9F8F]"/> Target Job Description</p>
            <textarea rows="4" className="w-full border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl p-5 text-sm outline-none dark:text-white focus:ring-2 focus:ring-[#2F9F8F]/50 transition-all" placeholder="Paste Job Description..." value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
            
            <p className="text-[10px] font-black uppercase text-slate-400 mt-4 mb-2 flex items-center gap-1"><Sparkles size={12} className="text-purple-500"/> Custom Instructions (Optional)</p>
            <textarea rows="3" className="w-full border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl p-5 text-sm outline-none dark:text-white focus:ring-2 focus:ring-[#2F9F8F]/50 transition-all" placeholder="e.g., Highlight leadership, add that I know Docker, focus on Node.js..." value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} />

            {error && <p className="mt-4 text-red-500 text-xs font-bold">{error}</p>}
            <button onClick={handleAnalyze} disabled={loading || !file} className="w-full mt-8 bg-[#2F9F8F] text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl disabled:opacity-40 transition-all hover:bg-[#1F6F64]">
              {loading ? "Analyzing..." : "Analyze ATS Score"}
            </button>
          </div>

          {result && (
            <button onClick={handleGenerate} disabled={isGenerating} className="w-full bg-indigo-600 text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all disabled:opacity-70">
              <Sparkles size={24} className={isGenerating ? "animate-spin" : ""} /> 
              {isGenerating ? "AI Architecting..." : "Generate LaTeX Resume"}
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl flex flex-col min-h-[700px] relative overflow-hidden">
          {result && (
            <div className="flex border-b border-slate-100 dark:border-slate-800">
              {['report', 'preview', 'code', 'jobs'].map(m => (
                <button key={m} onClick={() => setViewMode(m)} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === m ? 'text-[#2F9F8F] border-b-2 border-[#2F9F8F] bg-teal-50/50' : 'text-slate-400'}`}>
                  {m === 'jobs' ? <Briefcase size={14} className="inline mr-1 mb-1"/> : null}
                  {m === 'code' ? <Code size={14} className="inline mr-1 mb-1"/> : null}
                  {m}
                </button>
              ))}
            </div>
          )}
          
          <div className="p-10 flex-grow flex flex-col overflow-hidden">
            {isGenerating ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center">
                <Loader2 size={64} className="text-[#2F9F8F] animate-spin mb-4" />
                <h4 className="text-lg font-black uppercase">Building Your Future...</h4>
              </div>
            ) : !result ? (
              <div className="flex-grow flex flex-col items-center justify-center text-slate-300">
                <FileText size={80} className="opacity-10 mb-4" />
                <p className="font-black uppercase tracking-widest">Awaiting Analysis</p>
              </div>
            ) : viewMode === 'report' ? (
              <div className="space-y-8 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-6xl font-black text-green-600">{result.report.ats_score}%</h3>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ATS Readiness</p>
                    <Trophy className="text-yellow-500 ml-auto mt-1" size={24}/>
                  </div>
                </div>
                
                <div className="p-6 rounded-3xl bg-green-50/50 border border-green-100">
                  <h4 className="text-[10px] font-black uppercase text-green-700 mb-3 flex items-center gap-2"><CheckCircle size={14}/> Strengths</h4>
                  <ul className="space-y-2">
                    {result.report.strengths.map((s, i) => <li key={i} className="text-xs font-bold text-green-800 flex items-start gap-2"><Check size={12} className="mt-0.5 shrink-0"/>{s}</li>)}
                  </ul>
                </div>

                <div className="p-6 rounded-3xl bg-red-50/50 border border-red-100">
                  <h4 className="text-[10px] font-black uppercase text-red-700 mb-3 flex items-center gap-2"><AlertTriangle size={14}/> Improvements</h4>
                  <ul className="space-y-2">
                    {result.report.weaknesses.map((w, i) => <li key={i} className="text-xs font-bold text-red-800 flex items-start gap-2"><div className="w-1 h-1 bg-red-500 rounded-full mt-1.5 shrink-0"/>{w}</li>)}
                  </ul>
                </div>
              </div>
            ) : viewMode === 'jobs' ? (
              <div className="space-y-6">
                <h4 className="text-xl font-black uppercase flex items-center gap-2"><Search size={22} className="text-indigo-500"/> Recommended Interviews</h4>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-8">Based on your optimized skill set</p>
                <div className="grid gap-4">
                  {jobLinks.map((job, i) => (
                    <a key={i} href={job.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-6 bg-slate-50 hover:bg-indigo-50 border border-slate-100 rounded-[2rem] transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                          <LinkIcon size={20} className="text-indigo-600"/>
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{job.platform}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Search Live Postings</p>
                        </div>
                      </div>
                      <Rocket size={18} className="text-indigo-300 group-hover:text-indigo-600 transition-colors"/>
                    </a>
                  ))}
                </div>
              </div>
            ) : viewMode === 'code' ? (
              <div className="flex flex-col h-full overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-xs font-black uppercase text-indigo-700">High-ATS LaTeX Source</h4>
                  <button onClick={handleCopyCode} className="text-[10px] font-black uppercase bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-200 transition-all">
                    {copied ? <Check size={14} className="text-green-500"/> : <Copy size={14}/>} {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="flex-grow bg-slate-900 text-teal-400 p-8 rounded-[2rem] text-[10px] font-mono overflow-auto border-4 border-slate-800">
                  {latexCode || "Generate resume to see high-fidelity LaTeX code."}
                </pre>
              </div>
            ) : (
              <div className="flex flex-col h-full overflow-hidden">
                <button onClick={handleDownloadPDF} disabled={!optimizedResume} className="mb-6 w-full bg-[#2F9F8F] text-white py-4 rounded-2xl font-black uppercase text-xs flex items-center justify-center gap-2 shadow-xl hover:bg-[#1F6F64] transition-all disabled:opacity-40">
                  <FileDown size={18}/> Export PDF
                </button>
                <div className="flex-grow overflow-auto bg-slate-100 p-4 rounded-[2.5rem]">
                   {/* Simplified Preview for brevity, ideally a full component */}
                   {optimizedResume ? (
                     <div ref={resumeRef} className="bg-white p-10 shadow-lg min-h-full font-serif">
                        <h2 className="text-3xl font-bold border-b-2 border-teal-500 pb-2 mb-4">{optimizedResume.full_name || user?.name}</h2>
                        <p className="text-sm italic mb-6">{optimizedResume.summary}</p>
                        <h3 className="font-bold uppercase text-xs text-teal-600 mb-2 mt-6 border-b border-slate-100 pb-1">Experience</h3>
                        {optimizedResume.experience?.map((exp, i) => (
                          <div key={i} className="mb-4">
                            <p className="font-bold text-sm">{exp.title} - {exp.company}</p>
                            <p className="text-[10px] text-slate-500 italic mb-1">{exp.location} | {exp.date}</p>
                            <ul className="list-disc ml-5 text-[10px] space-y-0.5">{exp.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
                          </div>
                        ))}

                        {optimizedResume.education && optimizedResume.education.length > 0 && (
                          <>
                            <h3 className="font-bold uppercase text-xs text-teal-600 mb-2 mt-6 border-b border-slate-100 pb-1">Education</h3>
                            {optimizedResume.education.map((edu, i) => (
                              <div key={i} className="mb-3">
                                <p className="font-bold text-sm">{edu.degree}</p>
                                <p className="text-[10px] text-slate-600">{edu.institution} {edu.location ? `| ${edu.location}` : ""} {edu.date ? `| ${edu.date}` : ""}</p>
                              </div>
                            ))}
                          </>
                        )}

                        {optimizedResume.projects && optimizedResume.projects.length > 0 && (
                          <>
                            <h3 className="font-bold uppercase text-xs text-teal-600 mb-2 mt-6 border-b border-slate-100 pb-1">Projects</h3>
                            {optimizedResume.projects.map((proj, i) => (
                              <div key={i} className="mb-4">
                                <p className="font-bold text-sm">{proj.name}</p>
                                <p className="text-[10px] text-slate-500 italic mb-1">{proj.tech} {proj.date ? `| ${proj.date}` : ""}</p>
                                <ul className="list-disc ml-5 text-[10px] space-y-0.5">{proj.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
                              </div>
                            ))}
                          </>
                        )}
                     </div>
                   ) : <p className="text-center mt-20 text-slate-400 text-xs font-bold uppercase italic">Generate to Preview</p>}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;