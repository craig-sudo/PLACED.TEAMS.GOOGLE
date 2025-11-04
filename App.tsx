

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { 
    ChatMessage, UserProfile, Job, Estimate, Invoice, MaterialLog, HourLog, WeeklyReport, ToolLog, MaterialOrder, AspectRatio, Lead, SafetyIncident, ToolboxTalk
} from './types';
import { LogoIcon, DashboardIcon, ChatIcon, UserIcon, BotIcon, InvoiceIcon, MaterialsIcon, ClockIcon, EstimateIcon, ReportIcon, ToolIcon, MarketingIcon, BookworkIcon, ForemanIcon, SafetyIcon, CrewIcon, TerminalIcon } from './components/icons';
import { mockJobs, mockLeads, mockSafetyIncidents, mockToolboxTalks } from './data/mockData';
import { resizeImage, fileToBase64 } from './utils/helpers';
import { getComplexResponse, generateImage, analyzeImage } from './services/geminiService';


type View = 'DASHBOARD' | 'CHAT' | 'PROFILE' | 'MARKETING' | 'BOOKWORK' | 'FOREMAN' | 'SAFETY' | 'CREW' | 'TERMINAL';
type JobModalTab = 'Details' | 'Estimates' | 'Invoices' | 'Reports' | 'Tools' | 'Materials' | 'Hours';


// Gemini Chat Service
let chat: Chat | null = null;
const getChat = (): Chat => {
    if (!chat) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chat = ai.chats.create({ 
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: "You are a helpful assistant for a construction contracting business. Be concise and professional."
            }
        });
    }
    return chat;
};

const sendMessageToChat = async (message: string): Promise<GenerateContentResponse> => {
    const chatInstance = getChat();
    return await chatInstance.sendMessage({ message });
};


// Reusable Components
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-lg p-6 ${className}`}>
        <h2 className="text-xl font-bold mb-4 text-orange-400">{title}</h2>
        {children}
    </div>
);

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
    <button
        {...props}
        className={`bg-orange-600 hover:bg-orange-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed ${className}`}
    >
        {children}
    </button>
);


const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input
        {...props}
        className={`w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 ${props.className}`}
    />
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea
        {...props}
        rows={4}
        className={`w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 ${props.className}`}
    />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ children, ...props }) => (
    <select
        {...props}
        className={`w-full bg-gray-700 border border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 ${props.className}`}
    >
        {children}
    </select>
);

const FileInput: React.FC<{ onFileSelect: (file: File) => void; accept: string }> = ({ onFileSelect, accept }) => (
    <input
        type="file"
        accept={accept}
        onChange={(e) => e.target.files && onFileSelect(e.target.files[0])}
        className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-600 file:text-white hover:file:bg-orange-500"
    />
);

// Main Views

const ChatView = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    const handleSend = async () => {
        if (!input.trim() || loading) return;
        
        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await sendMessageToChat(input);
            const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response.text }] };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, I encountered an error." }] };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-3xl font-bold mb-4 px-4 pt-4">Team Chat</h1>
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <BotIcon className="h-8 w-8 text-orange-400" />}
                        <div className={`max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-800' : 'bg-gray-700'}`}>
                           <p className="text-white">{msg.parts[0].text}</p>
                        </div>
                         {msg.role === 'user' && <UserIcon className="h-8 w-8 text-blue-400" />}
                    </div>
                ))}
                {loading && (
                    <div className="flex items-start gap-3">
                        <BotIcon className="h-8 w-8 text-orange-400" />
                        <div className="max-w-lg p-3 rounded-lg bg-gray-700">
                           <div className="flex items-center space-x-2">
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                               <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700">
                <div className="flex items-center space-x-2">
                    <TextInput 
                        value={input} 
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSend()}
                        placeholder="Ask a question or send a message..." 
                        disabled={loading}
                    />
                    <Button onClick={handleSend} disabled={loading || !input.trim()}>Send</Button>
                </div>
            </div>
        </div>
    );
};

const TerminalView = () => {
    const [history, setHistory] = useState<{ type: 'command' | 'response' | 'error'; content: string }[]>([
        { type: 'response', content: 'Welcome to the PLACED AI Studio Terminal.\nType a command to interact with Gemini Pro.' },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const terminalEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const aiRef = useRef<GoogleGenAI | null>(null);
    const getAiInstance = () => {
        if (!aiRef.current) {
            if (!process.env.API_KEY) {
                console.error("API_KEY environment variable not set");
                return null;
            }
            aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
        }
        return aiRef.current;
    };

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView();
    }, [history, loading]);
    
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleCommandSubmit = async (command: string) => {
        if (!command.trim() || loading) return;

        setHistory(prev => [...prev, { type: 'command' as const, content: command }]);
        if (command !== commandHistory[0]) {
             setCommandHistory(prev => [command, ...prev]);
        }
        setHistoryIndex(-1);
        setInput('');
        setLoading(true);

        try {
            const ai = getAiInstance();
            if (!ai) {
                 throw new Error("AI Client not initialized. Check API Key.");
            }
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: command,
            });
            setHistory(prev => [...prev, { type: 'response', content: response.text }]);
        } catch (error) {
            console.error("Terminal error:", error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            setHistory(prev => [...prev, { type: 'error', content: `Error: ${errorMessage}` }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleCommandSubmit(input);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex < commandHistory.length - 1) {
                const newIndex = historyIndex + 1;
                setHistoryIndex(newIndex);
                setInput(commandHistory[newIndex]);
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                setInput(commandHistory[newIndex]);
            } else if (historyIndex === 0) {
                setHistoryIndex(-1);
                setInput('');
            }
        }
    };

    return (
        <div className="h-full flex flex-col bg-black text-white font-mono" onClick={() => inputRef.current?.focus()}>
            <div className="flex-grow overflow-y-auto p-4 text-sm">
                {history.map((entry, index) => (
                    <div key={index} className="mb-2">
                        {entry.type === 'command' && (
                            <div className="flex items-center">
                                <span className="text-green-400 mr-2">{'>'}</span>
                                <span>{entry.content}</span>
                            </div>
                        )}
                        {entry.type === 'response' && (
                            <pre className="whitespace-pre-wrap text-gray-300">{entry.content}</pre>
                        )}
                        {entry.type === 'error' && (
                            <pre className="whitespace-pre-wrap text-red-400">{entry.content}</pre>
                        )}
                    </div>
                ))}
                {loading && (
                     <div className="flex items-center space-x-2 pt-2">
                         <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                         <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                         <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                     </div>
                )}
                <div ref={terminalEndRef} />
            </div>
            <div className="flex items-center p-4 border-t border-gray-800">
                <span className="text-green-400 mr-2">{'>'}</span>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent border-none outline-none text-white w-full"
                    placeholder="Enter a command..."
                    autoFocus
                    disabled={loading}
                    spellCheck="false"
                />
            </div>
        </div>
    );
};

const DashboardView: React.FC<{
    user: UserProfile;
    setView: (view: View) => void;
    jobs: Job[];
    onUpdateJobStatus: (jobId: string, status: Job['status']) => void;
    onAddNewJobClick: () => void;
    onJobClick: (job: Job) => void;
}> = ({ user, setView, jobs, onUpdateJobStatus, onAddNewJobClick, onJobClick }) => {
    
    const statusOptions: Job['status'][] = ['To Do', 'In Progress', 'On Hold', 'Completed'];
    
    const getStatusColor = (status: Job['status']) => {
        switch (status) {
            case 'In Progress': return 'bg-blue-500/20 text-blue-300 border-blue-500/50';
            case 'To Do': return 'bg-purple-500/20 text-purple-300 border-purple-500/50';
            case 'On Hold': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
            case 'Completed': return 'bg-green-500/20 text-green-300 border-green-500/50';
            default: return 'bg-gray-700 border-gray-600';
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name.split(' ')[0]}!</h1>
            <p className="text-gray-400 mb-6">Your all-in-one hub for managing your business.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Get Started">
                    <p className="text-gray-300 mb-4">Jump right back into the action.</p>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <Button className="w-full text-center" onClick={() => setView('CHAT')}>Open Team Chat</Button>
                        <Button className="w-full text-center" onClick={() => setView('PROFILE')}>Update Your Profile</Button>
                    </div>
                </Card>
                <Card title="PLACED" className="bg-gradient-to-br from-orange-600 to-orange-800">
                    <div className="flex flex-col items-center text-center">
                        <LogoIcon className="h-16 w-16 mb-2" />
                        <h3 className="text-lg font-bold">One team, one home.</h3>
                        <p className="text-sm text-orange-100">All your tools, conversations, and data in one unified portal.</p>
                    </div>
                </Card>
            </div>
            
            <div className="mt-6">
                <Card title="Current Jobs">
                    <div className="flex justify-end mb-4">
                        <Button onClick={onAddNewJobClick}>Add New Job</Button>
                    </div>
                    <div className="space-y-4">
                        {jobs.length > 0 ? jobs.map(job => (
                            <div key={job.id} className="bg-gray-700/50 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div 
                                    className="flex-grow cursor-pointer group"
                                    onClick={() => onJobClick(job)}
                                >
                                    <h3 className="font-bold text-lg group-hover:text-orange-400 transition-colors">{job.title}</h3>
                                    <p className="text-sm text-gray-400">{job.client}</p>
                                </div>
                                <select
                                    value={job.status}
                                    onChange={(e) => onUpdateJobStatus(job.id, e.target.value as Job['status'])}
                                    className={`w-full sm:w-auto rounded-md px-3 py-1 border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 ${getStatusColor(job.status)}`}
                                >
                                    {statusOptions.map(status => (
                                        <option key={status} value={status} className="bg-gray-800 text-white">{status}</option>
                                    ))}
                                </select>
                            </div>
                        )) : (
                            <p className="text-gray-400 text-center py-4">No jobs to display. Add one to get started!</p>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};


const ProfileView: React.FC<{
    profile: UserProfile;
    onSave: (newProfile: UserProfile) => void;
}> = ({ profile, onSave }) => {
    const [formData, setFormData] = useState<UserProfile>(profile);
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        setFormData(profile); // Sync form data if the prop changes
    }, [profile]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileSelect = async (file: File) => {
        try {
            // Resize to 512x512 for profile picture, with compression
            const resizedDataUrl = await resizeImage(file, 512, 512);
            setFormData(prev => ({ ...prev, pictureUrl: resizedDataUrl }));
        } catch (error) {
            console.error("Image resizing failed:", error);
            // Optional: Show an error message to the user
        }
    };

    const handleSubmit = () => {
        setLoading(true);
        setSuccessMessage('');
        // Simulate API call
        setTimeout(() => {
            onSave(formData);
            setLoading(false);
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000); // Clear message after 3s
        }, 1000);
    };

    return (
        <Card title="User Profile">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center space-y-4 md:items-start">
                    <img
                        src={formData.pictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=fb923c&color=1f2937&bold=true`}
                        alt="Profile"
                        className="h-32 w-32 rounded-full object-cover ring-2 ring-orange-500"
                    />
                    <FileInput onFileSelect={handleFileSelect} accept="image/*" />
                </div>
                <div className="md:col-span-2 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                        <TextInput name="name" value={formData.name} onChange={handleInputChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Role</label>
                        <TextInput name="role" value={formData.role} onChange={handleInputChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                        <p className="p-3 bg-gray-900 rounded-lg">{formData.email}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Phone Number</label>
                        <TextInput name="phone" value={formData.phone} onChange={handleInputChange} />
                    </div>
                    <div className="flex items-center space-x-4 pt-2">
                        <Button onClick={handleSubmit} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
                        {successMessage && <p className="text-green-400">{successMessage}</p>}
                    </div>
                </div>
            </div>
        </Card>
    );
};

const MarketingView: React.FC<{ leads: Lead[] }> = ({ leads }) => {
    const [contentPrompt, setContentPrompt] = useState('');
    const [contentResult, setContentResult] = useState('');
    const [contentLoading, setContentLoading] = useState(false);
    
    const [imagePrompt, setImagePrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [imageResult, setImageResult] = useState('');
    const [imageLoading, setImageLoading] = useState(false);

    const handleGenerateContent = async () => {
        if (!contentPrompt.trim()) return;
        setContentLoading(true);
        setContentResult('');
        try {
            const result = await getComplexResponse(`Generate marketing content for a construction company. The topic is: "${contentPrompt}". Make it engaging and professional.`);
            setContentResult(result);
        } catch (error) {
            console.error(error);
            setContentResult("Error generating content.");
        } finally {
            setContentLoading(false);
        }
    };

    const handleGenerateImage = async () => {
        if (!imagePrompt.trim()) return;
        setImageLoading(true);
        setImageResult('');
        try {
            const result = await generateImage(imagePrompt, aspectRatio);
            setImageResult(result);
        } catch (error) {
            console.error(error);
        } finally {
            setImageLoading(false);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold">Marketing Hub</h1>
            <p className="text-gray-400 mt-2 mb-6">Manage marketing campaigns, leads, and AI-powered content generation.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="AI Content Creator">
                    <div className="space-y-4">
                        <TextArea placeholder="e.g., A blog post about the benefits of composite decking" value={contentPrompt} onChange={e => setContentPrompt(e.target.value)} disabled={contentLoading}/>
                        <Button onClick={handleGenerateContent} disabled={contentLoading}>{contentLoading ? 'Generating...' : 'Generate Content'}</Button>
                        {contentLoading && <p className="text-gray-400">AI is thinking...</p>}
                        {contentResult && <div className="bg-gray-900/50 p-4 rounded-lg max-h-60 overflow-y-auto"><pre className="whitespace-pre-wrap text-gray-200">{contentResult}</pre></div>}
                    </div>
                </Card>
                <Card title="AI Image Generator">
                    <div className="space-y-4">
                        <TextInput placeholder="e.g., A modern kitchen with an island" value={imagePrompt} onChange={e => setImagePrompt(e.target.value)} disabled={imageLoading}/>
                        <Select value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)} disabled={imageLoading}>
                            <option value="1:1">1:1 (Square)</option>
                            <option value="16:9">16:9 (Widescreen)</option>
                            <option value="9:16">9:16 (Vertical)</option>
                        </Select>
                        <Button onClick={handleGenerateImage} disabled={imageLoading}>{imageLoading ? 'Generating...' : 'Generate Image'}</Button>
                        {imageLoading && <p className="text-gray-400">AI is creating...</p>}
                        {imageResult && <img src={`data:image/jpeg;base64,${imageResult}`} alt="Generated content" className="rounded-lg w-full"/>}
                    </div>
                </Card>
                 <Card title="Lead Management" className="lg:col-span-2">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-700">
                                    <th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Status</th><th className="p-2">Source</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.map(lead => (
                                    <tr key={lead.id} className="border-b border-gray-700/50">
                                        <td className="p-2">{lead.name}</td><td className="p-2">{lead.email}</td><td className="p-2">{lead.status}</td><td className="p-2">{lead.source}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

const BookworkView: React.FC<{ jobs: Job[] }> = ({ jobs }) => {
    const allInvoices = jobs.flatMap(job => job.invoices || []);
    const allEstimates = jobs.flatMap(job => job.estimates || []);

    const totalOverdue = allInvoices.filter(inv => inv.status === 'Overdue').reduce((sum, inv) => sum + inv.amount, 0);
    const totalSent = allInvoices.filter(inv => inv.status === 'Sent').reduce((sum, inv) => sum + inv.amount, 0);
    const totalAcceptedValue = allEstimates.filter(est => est.status === 'Accepted').reduce((sum, est) => sum + est.amount, 0);

    return (
        <div>
            <h1 className="text-3xl font-bold">Bookwork</h1>
            <p className="text-gray-400 mt-2 mb-6">Handle accounting, payroll, and financial management.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-red-800/50 p-4 rounded-lg"><h3 className="text-sm text-red-200">Total Overdue</h3><p className="text-2xl font-bold">${totalOverdue.toLocaleString()}</p></div>
                <div className="bg-blue-800/50 p-4 rounded-lg"><h3 className="text-sm text-blue-200">Outstanding Invoices</h3><p className="text-2xl font-bold">${totalSent.toLocaleString()}</p></div>
                <div className="bg-green-800/50 p-4 rounded-lg"><h3 className="text-sm text-green-200">Accepted Estimates</h3><p className="text-2xl font-bold">${totalAcceptedValue.toLocaleString()}</p></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card title="All Invoices">
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {allInvoices.map(inv => <div key={inv.id} className="bg-gray-900/50 p-3 rounded-md flex justify-between"><span>{inv.client}</span><span>${inv.amount.toLocaleString()} <span className="text-xs text-gray-400">{inv.status}</span></span></div>)}
                    </div>
                </Card>
                 <Card title="All Estimates">
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {allEstimates.map(est => <div key={est.id} className="bg-gray-900/50 p-3 rounded-md flex justify-between"><span>{est.client}</span><span>${est.amount.toLocaleString()} <span className="text-xs text-gray-400">{est.status}</span></span></div>)}
                    </div>
                </Card>
            </div>
        </div>
    );
};

const ForemanView: React.FC<{ jobs: Job[] }> = ({ jobs }) => {
    const activeJobs = jobs.filter(job => job.status === 'In Progress');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [imagePrompt, setImagePrompt] = useState('');
    const [imageAnalysis, setImageAnalysis] = useState('');
    const [analysisLoading, setAnalysisLoading] = useState(false);

    const handleFileChange = (file: File) => {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleAnalyzeImage = async () => {
        if (!imageFile || !imagePrompt) return;
        setAnalysisLoading(true);
        setImageAnalysis('');
        try {
            const base64Data = await fileToBase64(imageFile);
            const result = await analyzeImage(imagePrompt, base64Data, imageFile.type);
            setImageAnalysis(result);
        } catch (error) {
            console.error(error);
            setImageAnalysis('Error analyzing image.');
        } finally {
            setAnalysisLoading(false);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold">Foreman Hub</h1>
            <p className="text-gray-400 mt-2 mb-6">A dedicated space for foremen to manage crews and sites.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Active Jobs">
                    <div className="space-y-3">
                        {activeJobs.length ? activeJobs.map(job => (
                            <div key={job.id} className="bg-gray-700/50 p-3 rounded-lg">
                                <h3 className="font-bold">{job.title}</h3>
                                <p className="text-sm text-gray-400">{job.location}</p>
                            </div>
                        )) : <p className="text-gray-500">No jobs currently in progress.</p>}
                    </div>
                </Card>
                 <Card title="AI Site Analyzer">
                     <div className="space-y-4">
                        <FileInput onFileSelect={handleFileChange} accept="image/*" />
                        {imagePreview && <img src={imagePreview} className="rounded-lg max-h-48 w-full object-cover" />}
                        <TextArea placeholder="Ask a question about the image... e.g., 'What safety issues are present?'" value={imagePrompt} onChange={e => setImagePrompt(e.target.value)} disabled={analysisLoading} />
                        <Button onClick={handleAnalyzeImage} disabled={!imageFile || !imagePrompt || analysisLoading}>{analysisLoading ? 'Analyzing...' : 'Analyze Image'}</Button>
                        {analysisLoading && <p className="text-gray-400">AI is analyzing...</p>}
                        {imageAnalysis && <div className="bg-gray-900/50 p-4 rounded-lg"><pre className="whitespace-pre-wrap text-gray-200">{imageAnalysis}</pre></div>}
                     </div>
                 </Card>
            </div>
        </div>
    );
};

const SafetyView: React.FC<{ incidents: SafetyIncident[], talks: ToolboxTalk[] }> = ({ incidents, talks }) => {
    const [selectedTalk, setSelectedTalk] = useState<ToolboxTalk | null>(null);
    const [reportDescription, setReportDescription] = useState('');
    const [generatedReport, setGeneratedReport] = useState('');
    const [reportLoading, setReportLoading] = useState(false);
    
    const handleGenerateReport = async () => {
        if (!reportDescription.trim()) return;
        setReportLoading(true);
        setGeneratedReport('');
        const prompt = `Generate a formal safety incident report based on the following description. Structure it with sections for Date/Time, Location, Description of Incident, Persons Involved, Immediate Actions Taken, and Recommendations. Description: "${reportDescription}"`;
        try {
            const result = await getComplexResponse(prompt);
            setGeneratedReport(result);
        } catch (error) {
            console.error(error);
            setGeneratedReport('Error generating report.');
        } finally {
            setReportLoading(false);
        }
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold">Safety</h1>
            <p className="text-gray-400 mt-2 mb-6">Centralize safety protocols, reports, and compliance.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Toolbox Talks">
                    <div className="space-y-2">
                        {talks.map(talk => (
                             <button key={talk.id} onClick={() => setSelectedTalk(talk)} className="w-full text-left p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg">{talk.topic}</button>
                        ))}
                    </div>
                     {selectedTalk && (
                        <div className="mt-4 p-4 bg-gray-900/50 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">{selectedTalk.topic}</h3>
                            <ul className="list-disc list-inside space-y-1 text-gray-300">
                                {selectedTalk.points.map((point, i) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                    )}
                </Card>
                <Card title="AI Incident Report Generator">
                    <div className="space-y-4">
                        <TextArea placeholder="Describe the incident: what, where, when, who..." value={reportDescription} onChange={e => setReportDescription(e.target.value)} disabled={reportLoading} rows={6} />
                        <Button onClick={handleGenerateReport} disabled={reportLoading}>{reportLoading ? 'Generating...' : 'Generate Report'}</Button>
                        {reportLoading && <p className="text-gray-400">AI is thinking...</p>}
                        {generatedReport && <div className="bg-gray-900/50 p-4 rounded-lg max-h-60 overflow-y-auto"><pre className="whitespace-pre-wrap text-gray-200">{generatedReport}</pre></div>}
                    </div>
                </Card>
                 <Card title="Recent Safety Incidents" className="lg:col-span-2">
                    <div className="space-y-3">
                        {incidents.map(inc => (
                             <div key={inc.id} className="bg-gray-700/50 p-3 rounded-lg">
                                <p className="font-bold">{inc.jobTitle} - {inc.date}</p>
                                <p className="text-sm text-gray-300">{inc.description}</p>
                             </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};

const CrewView: React.FC<{ jobs: Job[], onUpdateJob: (job: Job) => void }> = ({ jobs, onUpdateJob }) => {
    const [briefing, setBriefing] = useState('');
    const [briefingLoading, setBriefingLoading] = useState(false);

    const handleGenerateBriefing = async () => {
        setBriefingLoading(true);
        setBriefing('');
        const activeJobs = jobs.filter(j => j.status === 'In Progress' || j.status === 'To Do');
        const prompt = `Create a daily briefing for the construction crew. Today is ${new Date().toDateString()}. The active jobs are: ${activeJobs.map(j => `${j.title} (Status: ${j.status})`).join(', ')}. Include a key focus for the day and a safety reminder.`;
        try {
            const result = await getComplexResponse(prompt);
            setBriefing(result);
        } catch (error) {
            console.error(error);
            setBriefing('Error generating briefing.');
        } finally {
            setBriefingLoading(false);
        }
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold">Crew Things</h1>
            <p className="text-gray-400 mt-2 mb-6">Organize daily details like Tool Box Talks for the crew.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="AI Daily Briefing">
                    <div className="space-y-4">
                        <Button onClick={handleGenerateBriefing} disabled={briefingLoading}>{briefingLoading ? 'Generating...' : 'Generate Morning Briefing'}</Button>
                        {briefingLoading && <p className="text-gray-400">AI is preparing the briefing...</p>}
                        {briefing && <div className="bg-gray-900/50 p-4 rounded-lg"><pre className="whitespace-pre-wrap text-gray-200">{briefing}</pre></div>}
                    </div>
                </Card>
                 <Card title="End of Day Checklist">
                    <div className="space-y-2 text-gray-300">
                        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 bg-gray-700 border-gray-600 rounded" /> Secure worksite</label>
                        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 bg-gray-700 border-gray-600 rounded" /> Clean up debris</label>
                        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 bg-gray-700 border-gray-600 rounded" /> Store tools properly</label>
                        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 bg-gray-700 border-gray-600 rounded" /> Log hours</label>
                    </div>
                </Card>
            </div>
        </div>
    );
};


const AddJobModal: React.FC<{
    onAddJob: (newJobData: { title: string; client: string }) => void;
    onClose: () => void;
}> = ({ onAddJob, onClose }) => {
    const [title, setTitle] = useState('');
    const [client, setClient] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !client.trim()) return;
        onAddJob({ title, client });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4 text-white">Add New Job</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Job Title</label>
                            <TextInput value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Kitchen Remodel" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Client Name</label>
                            <TextInput value={client} onChange={e => setClient(e.target.value)} placeholder="e.g., John Doe" required />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-2">
                        <Button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500">Cancel</Button>
                        <Button type="submit">Save Job</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AddEstimateModal: React.FC<{ onAdd: (estimate: Estimate) => void; onClose: () => void; client: string }> = ({ onAdd, onClose, client }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const elements = form.elements as any;
        const newEstimate: Estimate = {
            id: `est-${Date.now()}`,
            client,
            amount: parseFloat(elements.amount.value),
            expiryDate: elements.expiryDate.value,
            status: 'Sent',
        };
        onAdd(newEstimate);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex justify-center items-center p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4 text-white">Create Estimate</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-400 mb-1">Amount ($)</label><TextInput name="amount" type="number" step="0.01" required /></div>
                        <div><label className="block text-sm font-medium text-gray-400 mb-1">Expiry Date</label><TextInput name="expiryDate" type="date" required /></div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-2"><Button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500">Cancel</Button><Button type="submit">Save Estimate</Button></div>
                </form>
            </div>
        </div>
    );
};

const AddInvoiceModal: React.FC<{ onAdd: (invoice: Invoice) => void; onClose: () => void; client: string }> = ({ onAdd, onClose, client }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const elements = form.elements as any;
        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            client,
            amount: parseFloat(elements.amount.value),
            dueDate: elements.dueDate.value,
            status: 'Draft',
        };
        onAdd(newInvoice);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex justify-center items-center p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4 text-white">Create Invoice</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-400 mb-1">Amount ($)</label><TextInput name="amount" type="number" step="0.01" required /></div>
                        <div><label className="block text-sm font-medium text-gray-400 mb-1">Due Date</label><TextInput name="dueDate" type="date" required /></div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-2"><Button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500">Cancel</Button><Button type="submit">Save Invoice</Button></div>
                </form>
            </div>
        </div>
    );
};


const JobDetailsModal: React.FC<{
    job: Job;
    onSave: (updatedJob: Job) => void;
    onClose: () => void;
}> = ({ job, onSave, onClose }) => {
    const [formData, setFormData] = useState<Job>(job);
    const [activeTab, setActiveTab] = useState<JobModalTab>('Details');
    const [isAddEstimateModalOpen, setIsAddEstimateModalOpen] = useState(false);
    const [isAddInvoiceModalOpen, setIsAddInvoiceModalOpen] = useState(false);

    const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddItem = <T,>(itemType: keyof Job, newItem: T) => {
        setFormData(prev => ({
            ...prev,
            [itemType]: [...(prev[itemType] as T[] || []), newItem]
        }));
    };

    const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>, itemType: keyof Job, itemFactory: (form: HTMLFormElement) => any) => {
        e.preventDefault();
        const form = e.currentTarget;
        const newItem = itemFactory(form);
        handleAddItem(itemType, newItem);
        form.reset();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };
    
    const TabButton: React.FC<{ label: JobModalTab; icon: React.ReactNode }> = ({ label, icon }) => (
        <button
            type="button"
            onClick={() => setActiveTab(label)}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap ${activeTab === label ? 'bg-gray-700 text-orange-400' : 'text-gray-400 hover:bg-gray-700/50'}`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-start p-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl my-8">
                {isAddEstimateModalOpen && <AddEstimateModal onAdd={(est) => handleAddItem('estimates', est)} onClose={() => setIsAddEstimateModalOpen(false)} client={job.client} />}
                {isAddInvoiceModalOpen && <AddInvoiceModal onAdd={(inv) => handleAddItem('invoices', inv)} onClose={() => setIsAddInvoiceModalOpen(false)} client={job.client} />}

                <div className="p-6">
                    <h2 className="text-2xl font-bold mb-1 text-white">{job.title}</h2>
                    <p className="text-gray-400 mb-4">{job.client}</p>
                </div>
                
                <div className="border-b border-gray-700 px-6">
                    <div className="flex space-x-1 overflow-x-auto -mb-px">
                        <TabButton label="Details" icon={<UserIcon className="h-5 w-5"/>}/>
                        <TabButton label="Estimates" icon={<EstimateIcon />}/>
                        <TabButton label="Invoices" icon={<InvoiceIcon />}/>
                        <TabButton label="Reports" icon={<ReportIcon />}/>
                        <TabButton label="Tools" icon={<ToolIcon />}/>
                        <TabButton label="Materials" icon={<MaterialsIcon />}/>
                        <TabButton label="Hours" icon={<ClockIcon />}/>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[60vh] overflow-y-auto">
                        {activeTab === 'Details' && (
                            <div className="space-y-4">
                                <div><label className="block text-sm font-medium text-gray-400 mb-1">Job Title</label><TextInput name="title" value={formData.title} onChange={handleDetailChange} required /></div>
                                <div><label className="block text-sm font-medium text-gray-400 mb-1">Client Name</label><TextInput name="client" value={formData.client} onChange={handleDetailChange} required /></div>
                                <div><label className="block text-sm font-medium text-gray-400 mb-1">Description</label><TextArea name="description" value={formData.description || ''} onChange={handleDetailChange} placeholder="Add a job description..."/></div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Location</label>
                                    <TextInput name="location" value={formData.location || ''} onChange={handleDetailChange} placeholder="e.g., 123 Main St..."/>
                                </div>
                                {formData.location && (
                                    <div className="mt-4">
                                        <div className="aspect-video bg-gray-700 rounded-lg overflow-hidden border border-gray-600">
                                            <iframe
                                                title="Job Location"
                                                width="100%"
                                                height="100%"
                                                loading="lazy"
                                                allowFullScreen
                                                referrerPolicy="no-referrer-when-downgrade"
                                                src={`https://maps.google.com/maps?q=${encodeURIComponent(formData.location)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                                                className="border-0"
                                            ></iframe>
                                        </div>
                                    </div>
                                )}
                                <div><label className="block text-sm font-medium text-gray-400 mb-1">Priority</label><Select name="priority" value={formData.priority || 'Medium'} onChange={handleDetailChange}><option>Low</option><option>Medium</option><option>High</option></Select></div>
                            </div>
                        )}

                        {activeTab === 'Estimates' && (
                           <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-300 mb-2">Quotes / Estimates</h3>
                                    {formData.estimates?.length ? formData.estimates.map(est => (
                                        <div key={est.id} className="bg-gray-900/50 p-3 rounded-md mb-2 flex justify-between items-center">
                                            <span>{est.id} - ${est.amount.toLocaleString()}</span><span className="text-sm text-gray-400">{est.status}</span>
                                        </div>
                                    )) : <p className="text-gray-500">No estimates created.</p>}
                                    <Button type="button" className="mt-2 text-sm" onClick={() => setIsAddEstimateModalOpen(true)}>Create Estimate</Button>
                                </div>
                           </div>
                        )}
                        
                        {activeTab === 'Invoices' && (
                           <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-300 mb-2">Invoices</h3>
                                    {formData.invoices?.length ? formData.invoices.map(inv => (
                                        <div key={inv.id} className="bg-gray-900/50 p-3 rounded-md mb-2 flex justify-between items-center">
                                            <span>{inv.id} - ${inv.amount.toLocaleString()}</span><span className="text-sm text-gray-400">{inv.status}</span>
                                        </div>
                                    )) : <p className="text-gray-500">No invoices created.</p>}
                                    <Button type="button" className="mt-2 text-sm" onClick={() => setIsAddInvoiceModalOpen(true)}>Create Invoice</Button>
                                </div>
                           </div>
                        )}

                        {activeTab === 'Reports' && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-300 mb-4">Weekly Reports</h3>
                                {/* FIX: Use form.elements to reliably access form fields and avoid conflicts with HTMLFormElement properties like 'name' or 'item'. */}
                                <form onSubmit={(e) => handleFormSubmit(e, 'weeklyReports', (f) => ({ id: `rep-${Date.now()}`, date: new Date().toISOString().split('T')[0], summary: (f.elements as any).summary.value, author: 'Alex Rivera' }))} className="space-y-2 bg-gray-900/50 p-3 rounded-md mb-4">
                                    <TextArea name="summary" placeholder="Add weekly report summary..." required />
                                    <Button type="submit" className="w-full py-3">Add Report</Button>
                                </form>
                                {formData.weeklyReports?.length ? formData.weeklyReports.slice().reverse().map(rep => (
                                    <div key={rep.id} className="bg-gray-700/50 p-3 rounded-md mb-2">
                                        <p className="text-sm text-gray-400">{rep.date} - {rep.author}</p><p>{rep.summary}</p>
                                    </div>
                                )) : <p className="text-gray-500 text-center py-4">No reports logged.</p>}
                            </div>
                        )}

                        {activeTab === 'Tools' && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-300 mb-4">Tool Log</h3>
                                <form onSubmit={(e) => handleFormSubmit(e, 'toolLog', f => ({ id: `tool-${Date.now()}`, name: (f.elements as any).toolName.value, condition: (f.elements as any).condition.value, notes: (f.elements as any).notes.value }))} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end bg-gray-900/50 p-3 rounded-md mb-4">
                                    <TextInput name="toolName" placeholder="Tool Name" required />
                                    <Select name="condition" required><option>Good</option><option>Fair</option><option>Needs Repair</option></Select>
                                    <TextInput name="notes" placeholder="Notes (e.g., Assigned to...)" className="sm:col-span-2"/>
                                    <Button type="submit" className="sm:col-span-2 py-3">Log Tool</Button>
                                </form>
                                {formData.toolLog?.length ? formData.toolLog.slice().reverse().map(tool => (
                                    <div key={tool.id} className="bg-gray-700/50 p-3 rounded-md grid grid-cols-3 gap-2">
                                        <span>{tool.name}</span><span className="text-center">{tool.condition}</span><span className="text-right text-gray-400">{tool.notes}</span>
                                    </div>
                                )) : <p className="text-gray-500 text-center py-4">No tools logged.</p>}
                            </div>
                        )}

                        {activeTab === 'Materials' && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-300 mb-4">Material Orders</h3>
                                    <form onSubmit={(e) => handleFormSubmit(e, 'materialOrders', f => ({ id: `mo-${Date.now()}`, item: (f.elements as any).orderItem.value, quantity: parseFloat((f.elements as any).orderQuantity.value), supplier: (f.elements as any).supplier.value, status: 'Ordered' }))} className="grid grid-cols-2 gap-2 items-end bg-gray-900/50 p-3 rounded-md mb-4">
                                        <TextInput name="orderItem" placeholder="Item Name" required className="col-span-2 sm:col-span-1"/>
                                        <TextInput name="orderQuantity" type="number" placeholder="Qty" required />
                                        <TextInput name="supplier" placeholder="Supplier" required className="col-span-2"/>
                                        <Button type="submit" className="col-span-2 py-3">Add Order</Button>
                                    </form>
                                     {formData.materialOrders?.length ? formData.materialOrders.slice().reverse().map(mat => (
                                        <div key={mat.id} className="bg-gray-700/50 p-3 rounded-md grid grid-cols-4 gap-2">
                                            <span>{mat.item}</span><span className="text-center">{mat.quantity}</span><span>{mat.supplier}</span><span className="text-right">{mat.status}</span>
                                        </div>
                                    )) : <p className="text-gray-500 text-center py-4">No materials ordered.</p>}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-300 mb-4">Materials Used</h3>
                                    <form onSubmit={(e) => handleFormSubmit(e, 'materialsUsed', f => ({ id: `mat-${Date.now()}`, item: (f.elements as any).usedItem.value, quantity: parseFloat((f.elements as any).usedQuantity.value), cost: parseFloat((f.elements as any).cost.value) }))} className="grid grid-cols-3 gap-2 items-end bg-gray-900/50 p-3 rounded-md mb-4">
                                        <TextInput name="usedItem" placeholder="Item Name" required /><TextInput name="usedQuantity" type="number" placeholder="Qty" required /><TextInput name="cost" type="number" placeholder="Total Cost" required />
                                        <Button type="submit" className="col-span-3 py-3">Log Material Used</Button>
                                    </form>
                                    {formData.materialsUsed?.length ? formData.materialsUsed.slice().reverse().map(mat => (
                                        <div key={mat.id} className="bg-gray-700/50 p-3 rounded-md grid grid-cols-3 gap-2">
                                            <span>{mat.item}</span><span className="text-center">{mat.quantity}</span><span className="text-right">${mat.cost.toLocaleString()}</span>
                                        </div>
                                    )) : <p className="text-gray-500 text-center py-4">No materials logged.</p>}
                                </div>
                            </div>
                        )}

                         {activeTab === 'Hours' && (
                             <div>
                                <h3 className="text-lg font-semibold text-gray-300 mb-4">Hour Tracker</h3>
                                <form onSubmit={(e) => handleFormSubmit(e, 'hoursLogged', f => ({ id: `hr-${Date.now()}`, date: (f.elements as any).date.value, hours: parseFloat((f.elements as any).hours.value), notes: (f.elements as any).hourNotes.value }))} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end bg-gray-900/50 p-3 rounded-md mb-4">
                                    <TextInput name="date" type="date" required className="sm:col-span-1"/><TextInput name="hours" type="number" step="0.25" placeholder="Hours" required className="sm:col-span-1"/><TextInput name="hourNotes" placeholder="Notes (e.g., Framing)" required className="sm:col-span-2"/>
                                    <Button type="submit" className="col-span-1 sm:col-span-3 py-3">Log Hours</Button>
                                </form>
                                {formData.hoursLogged?.length ? formData.hoursLogged.slice().reverse().map(log => (
                                    <div key={log.id} className="bg-gray-700/50 p-3 rounded-md grid grid-cols-3 gap-2">
                                        <span>{log.date}</span><span className="text-center font-bold">{log.hours} hrs</span><span className="text-right text-gray-400">{log.notes}</span>
                                    </div>
                                )) : <p className="text-gray-500 text-center py-4">No hours logged.</p>}
                            </div>
                        )}

                    </div>
                    <div className="mt-6 flex justify-end space-x-2 p-6 bg-gray-900/50 rounded-b-lg">
                        <Button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500">Cancel</Button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}


const App: React.FC = () => {
    const [view, setView] = useState<View>('DASHBOARD');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const [userProfile, setUserProfile] = useState<UserProfile>({
        name: 'Alex Rivera',
        role: 'Project Manager',
        email: 'alex.rivera@placed.com',
        phone: '555-123-4567',
        pictureUrl: '' // Empty initially, uses placeholder
    });

    const [jobs, setJobs] = useState<Job[]>(mockJobs);
    const [leads, setLeads] = useState<Lead[]>(mockLeads);
    const [safetyIncidents, setSafetyIncidents] = useState<SafetyIncident[]>(mockSafetyIncidents);
    const [toolboxTalks, setToolboxTalks] = useState<ToolboxTalk[]>(mockToolboxTalks);

    const [isAddJobModalOpen, setIsAddJobModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    
    const handleAddJob = (newJobData: { title: string; client: string }) => {
        const newJob: Job = {
            id: `job-${Date.now()}`,
            status: 'To Do',
            priority: 'Medium',
            ...newJobData,
        };
        setJobs(prev => [newJob, ...prev]);
        setIsAddJobModalOpen(false);
    };

    const handleUpdateJobStatus = (jobId: string, status: Job['status']) => {
        setJobs(prev => prev.map(job => 
            job.id === jobId ? { ...job, status } : job
        ));
    };
    
    const handleUpdateJobDetails = (updatedJob: Job) => {
        setJobs(prev => prev.map(job =>
            job.id === updatedJob.id ? updatedJob : job
        ));
        setSelectedJob(null);
    };

    const NavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
        <button
            onClick={onClick}
            className={`flex items-center space-x-3 p-3 rounded-lg w-full text-left transition-colors ${active ? 'bg-orange-600 text-white' : 'hover:bg-gray-700'}`}
        >
            {icon}
            <span className="font-medium">{label}</span>
        </button>
    );

    const handleSaveProfile = (newProfile: UserProfile) => {
        setUserProfile(newProfile);
    };
    
    const renderView = () => {
        switch (view) {
            case 'DASHBOARD': return <DashboardView 
                                        user={userProfile} 
                                        setView={setView} 
                                        jobs={jobs}
                                        onUpdateJobStatus={handleUpdateJobStatus}
                                        onAddNewJobClick={() => setIsAddJobModalOpen(true)}
                                        onJobClick={(job) => setSelectedJob(job)}
                                      />;
            case 'CHAT': return <ChatView />;
            case 'TERMINAL': return <TerminalView />;
            case 'PROFILE': return <ProfileView profile={userProfile} onSave={handleSaveProfile} />;
            case 'MARKETING': return <MarketingView leads={leads} />;
            case 'BOOKWORK': return <BookworkView jobs={jobs} />;
            case 'FOREMAN': return <ForemanView jobs={jobs} />;
            case 'SAFETY': return <SafetyView incidents={safetyIncidents} talks={toolboxTalks} />;
            case 'CREW': return <CrewView jobs={jobs} onUpdateJob={handleUpdateJobDetails} />;
            default: return <DashboardView 
                                user={userProfile} 
                                setView={setView} 
                                jobs={jobs}
                                onUpdateJobStatus={handleUpdateJobStatus}
                                onAddNewJobClick={() => setIsAddJobModalOpen(true)}
                                onJobClick={(job) => setSelectedJob(job)}
                             />;
        }
    };
    
    return (
        <div className="flex h-screen bg-gray-900 text-gray-100">
            {/* Sidebar */}
            <aside className={`absolute md:relative z-20 md:z-auto w-64 bg-gray-800 h-full flex flex-col flex-shrink-0 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                <div className="p-4 flex items-center space-x-3">
                    <LogoIcon className="h-10 w-10 text-gray-200 flex-shrink-0"/>
                    <div>
                        <h1 className="text-xl font-bold text-white">PLACED</h1>
                        <p className="text-xs text-gray-400">One team, one home.</p>
                    </div>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    <NavItem icon={<DashboardIcon />} label="Dashboard" active={view === 'DASHBOARD'} onClick={() => { setView('DASHBOARD'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<ChatIcon />} label="Team Chat" active={view === 'CHAT'} onClick={() => { setView('CHAT'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<TerminalIcon />} label="AI Studio Terminal" active={view === 'TERMINAL'} onClick={() => { setView('TERMINAL'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<MarketingIcon />} label="Marketing Hub" active={view === 'MARKETING'} onClick={() => { setView('MARKETING'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<BookworkIcon />} label="Bookwork" active={view === 'BOOKWORK'} onClick={() => { setView('BOOKWORK'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<ForemanIcon />} label="Foreman Hub" active={view === 'FOREMAN'} onClick={() => { setView('FOREMAN'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<SafetyIcon />} label="Safety" active={view === 'SAFETY'} onClick={() => { setView('SAFETY'); setIsMobileMenuOpen(false); }} />
                    <NavItem icon={<CrewIcon />} label="Crew Things" active={view === 'CREW'} onClick={() => { setView('CREW'); setIsMobileMenuOpen(false); }} />
                </nav>
                 {/* User Profile Footer */}
                <div className="p-4 border-t border-gray-700">
                     <button
                        onClick={() => { setView('PROFILE'); setIsMobileMenuOpen(false); }}
                        className={`flex items-center space-x-3 p-3 rounded-lg w-full text-left transition-colors ${view === 'PROFILE' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}
                    >
                        <img 
                            src={userProfile.pictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.name)}&background=fb923c&color=1f2937&bold=true`} 
                            alt="User Avatar" 
                            className="h-10 w-10 rounded-full object-cover" 
                        />
                        <div>
                            <p className="font-semibold">{userProfile.name}</p>
                            <p className="text-xs text-gray-400">{userProfile.role}</p>
                        </div>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden bg-gray-800 p-4 flex justify-between items-center">
                     <div className="flex items-center space-x-2">
                        <LogoIcon className="h-8 w-8 text-gray-200"/>
                        <h1 className="text-xl font-bold">PLACED</h1>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </header>
                <div className="flex-1 overflow-y-auto">
                    <div className={['CHAT', 'TERMINAL'].includes(view) ? "h-full" : "p-6"}>
                       {renderView()}
                    </div>
                </div>
            </main>
            {isAddJobModalOpen && <AddJobModal onAddJob={handleAddJob} onClose={() => setIsAddJobModalOpen(false)} />}
            {selectedJob && <JobDetailsModal job={selectedJob} onSave={handleUpdateJobDetails} onClose={() => setSelectedJob(null)} />}
        </div>
    );
};

export default App;