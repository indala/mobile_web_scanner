import { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { 
    Mail, 
    Phone, 
    Globe, 
    User,
    Code2,
    Zap,
    Layout,
    ArrowRight,
    MapPin,
    ExternalLink
} from "lucide-react";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
    title: "About MySelf",
    description: "Learn about the architect behind Web Scanner. I specialize in high-performance browser utilities and real-time machine vision.",
};

export default function AboutPage() {
    return (
        <main className="min-h-screen bg-white">
            {/* Hero Profile Section */}
            <section className="pt-32 pb-20 px-6 bg-slate-50/50 border-b border-slate-100">
                <div className="max-w-5xl mx-auto flex flex-col items-center text-center space-y-8">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-indigo-600 blur-2xl opacity-10 group-hover:opacity-20 transition-opacity" />
                        <div className="w-28 h-28 bg-white border-4 border-white shadow-xl rounded-3xl flex items-center justify-center relative z-10 overflow-hidden">
                            <User className="h-12 w-12 text-indigo-600" />
                        </div>
                    </div>
                    
                    <div className="space-y-4 max-w-2xl">
                        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">Mohan Kumar Indala</h1>
                        <p className="text-lg text-slate-500 font-medium leading-relaxed">
                            Full-Stack Architect specializing in high-performance browser utilities and real-time machine vision integration.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-bold text-slate-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-indigo-500" /> India / Global</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200 hidden sm:block" />
                        <span className="flex items-center gap-1.5"><Code2 className="h-4 w-4 text-indigo-500" /> Web Architect</span>
                    </div>
                </div>
            </section>

            <div className="max-w-5xl mx-auto px-6 py-20 space-y-24">
                {/* Expertise Grid */}
                <section className="space-y-12">
                    <div className="text-center space-y-2">
                        <h2 className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.3em]">Core Disciplines</h2>
                        <h3 className="text-3xl font-bold text-slate-900">Technical Expertise</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Zap className="h-6 w-6" />,
                                title: "Performance",
                                desc: "Optimizing browser runtimes for complex computational tasks like real-time scanning and WASM integration."
                            },
                            {
                                icon: <Layout className="h-6 w-6" />,
                                title: "UX Architecture",
                                desc: "Designing intuitive, high-performance interfaces that bridge industrial logic with consumer-grade simplicity."
                            },
                            {
                                icon: <Code2 className="h-6 w-6" />,
                                title: "System Design",
                                desc: "Architecting scalable, type-safe React applications with robust state management and modular patterns."
                            }
                        ].map((skill, i) => (
                            <div key={i} className="space-y-6 p-8 rounded-[2rem] border border-slate-100 bg-white hover:border-indigo-100 hover:shadow-xl transition-all group">
                                <div className="w-12 h-12 rounded-2xl bg-slate-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    {skill.icon}
                                </div>
                                <div className="space-y-3">
                                    <h4 className="text-xl font-bold text-slate-900">{skill.title}</h4>
                                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{skill.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Legacy & Story */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                    <div className="lg:col-span-7 space-y-8">
                        <h2 className="text-3xl font-bold text-slate-900">The Evolution of Web Scanner</h2>
                        <div className="prose prose-slate max-w-none text-slate-600 font-medium leading-relaxed space-y-6">
                            <p>
                                This project began as a challenge: Could a browser-native tool match the precision of industrial barcode scanners without requiring external apps or heavy local hardware?
                            </p>
                            <p>
                                By integrating the **BarcodeDetector API** with high-speed WASM polyfills like **Quagga2** and **ZXing**, I built an engine that processes data with sub-50ms latency. The result is a utility that respects privacy, maintains speed, and works across all modern screen tiers.
                            </p>
                            <p>
                                My design philosophy for this project was "Lumina"—a focus on clarity, high-contrast usability, and professional utility that remains approachable for any user.
                            </p>
                        </div>
                    </div>
                    
                    <div className="lg:col-span-5 space-y-6">
                        <Card className="rounded-3xl border-none bg-indigo-600 p-8 text-white shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full translate-x-16 -translate-y-16" />
                            <CardContent className="p-0 relative z-10 space-y-8">
                                <div className="space-y-2">
                                    <h4 className="text-2xl font-bold">Connect Directly</h4>
                                    <p className="text-indigo-100/80 text-sm font-medium">Interested in collaboration or custom web utilities?</p>
                                </div>
                                
                                <div className="space-y-4">
                                    <a href="mailto:indalamohankumar@gmail.com" className="flex items-center justify-between p-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors border border-white/10 group">
                                        <div className="flex items-center gap-3">
                                            <Mail className="h-5 w-5" />
                                            <span className="text-sm font-bold">Email</span>
                                        </div>
                                        <ArrowRight className="h-4 w-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                                    </a>
                                    <a rel="noopener noreferrer" href="https://github.com/indala" target="_blank" className="flex items-center justify-between p-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors border border-white/10 group">
                                        <div className="flex items-center gap-3">
                                            <FaGithub className="h-5 w-5" />
                                            <span className="text-sm font-bold">GitHub</span>
                                        </div>
                                        <ArrowRight className="h-4 w-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                                    </a>
                                    <a rel="noopener noreferrer" href="https://linkedin.com/in/indala" target="_blank" className="flex items-center justify-between p-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors border border-white/10 group">
                                        <div className="flex items-center gap-3">
                                            <FaLinkedin className="h-5 w-5" />
                                            <span className="text-sm font-bold">LinkedIn</span>
                                        </div>
                                        <ArrowRight className="h-4 w-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                                    </a>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50 flex items-center justify-between group cursor-pointer hover:bg-slate-100 transition-colors">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Status</p>
                                <p className="text-sm font-bold text-slate-900">Open for new projects</p>
                            </div>
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                    </div>
                </div>

                {/* Final Connect Matrix */}
                <section className="pt-12 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { icon: <Mail />, label: "Email", value: "Send Message", href: "mailto:indalamohankumar@gmail.com" },
                        { icon: <FaGithub />, label: "GitHub", value: "View Repos", href: "https://github.com/indala" },
                        { icon: <Phone />, label: "Phone", value: "+91 7780123277", href: "tel:+917780123277" },
                        { icon: <Globe />, label: "Portfolio", value: "Visit Site", href: "#" }
                    ].map((item, i) => (
                        <a key={i} href={item.href} className="space-y-2 group">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
                                {item.value} <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 -translate-y-0.5" />
                            </div>
                        </a>
                    ))}
                </section>
            </div>
        </main>
    );
}
