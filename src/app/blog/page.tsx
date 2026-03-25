import React from "react";
import { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { 
    Clock, 
    ArrowRight, 
  
    Zap, 

    Binary,
    Activity,

    Cpu,
    ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
    title: "Technical Insights | Browser-Native Vision Blog",
    description: "Deep dives into the evolution of Web Scanner, WASM performance, and the future of browser-native computer vision.",
};

export default function BlogPage() {
    return (
        <main className="min-h-screen bg-slate-50 pt-32 pb-20 px-6">
            <div className="max-w-6xl mx-auto space-y-16">
                {/* Header */}
                <div className="space-y-6 text-center max-w-2xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold uppercase tracking-wider">
                        Development Insights
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">Technical Evolution</h1>
                    <p className="text-lg text-slate-500 font-medium">
                        Exploring the architectural milestones and future roadmap of browser-native machine vision.
                    </p>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Evolution Timeline */}
                    <div className="lg:col-span-8 space-y-12">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                                <Clock className="h-5 w-5 text-indigo-600" /> Release Registry
                            </h2>
                        </div>

                        <div className="space-y-12 relative before:absolute before:inset-0 before:ml-6 before:h-full before:w-0.5 before:bg-slate-200">
                            {[
                                {
                                    tag: "Recent Deployment",
                                    title: "Lumina Clean: Professional Pivot",
                                    date: "Mar 2026",
                                    desc: "Standardized the entire UI ecosystem for industrial utility. Migrated all high-latency neon effects to a high-contrast shadow-based design system.",
                                    metrics: ["0ms Glow Latency", "100% Type Safety", "Mobile Optimized"]
                                },
                                {
                                    tag: "Core Milestone",
                                    title: "Hybrid Detection Architecture",
                                    date: "Jan 2026",
                                    desc: "Integrated the Native BarcodeDetector API with Quagga2 and ZXing WASM runtimes to ensure 100% format coverage across all browsers.",
                                    metrics: ["Sub-50ms Detection", "Triple-Engine Logic", "Secure Context"]
                                },
                                {
                                    tag: "Foundation",
                                    title: "Experimental Vision Engine",
                                    date: "Dec 2025",
                                    desc: "Initial research into client-side computer vision without cloud dependency. Established the baseline for the zero-data-leakage architecture.",
                                    metrics: ["WASM Implementation", "Local Buffer Processing", "Privacy First"]
                                }
                            ].map((item, i) => (
                                <div key={i} className="relative pl-14 group">
                                    <div className="absolute left-0 mt-1.5 w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all z-10 shadow-sm">
                                        <Activity className="h-5 w-5" />
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em] bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100 w-fit">
                                                {item.tag}
                                            </span>
                                            <span className="text-xs font-bold text-slate-400">{item.date}</span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                                        <p className="text-slate-500 font-medium leading-relaxed max-w-2xl">{item.desc}</p>
                                        <div className="flex flex-wrap gap-4 pt-2">
                                            {item.metrics.map(m => (
                                                <div key={m} className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <div className="w-1 h-1 rounded-full bg-slate-300" />
                                                    {m}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar / Logic Stats */}
                    <div className="lg:col-span-4 space-y-8">
                        <Card className="rounded-[2.5rem] border-slate-200 shadow-xl bg-white overflow-hidden">
                            <CardContent className="p-10 space-y-8">
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">Engine Logic</h3>
                                    <p className="text-xs text-slate-400 font-medium">Real-time performance metrics</p>
                                </div>
                                
                                <div className="space-y-6">
                                    {[
                                        { icon: <Zap />, label: "Detection Latency", value: "<42ms", color: "text-amber-500" },
                                        { icon: <Binary />, label: "Library Support", value: "15+ Types", color: "text-indigo-600" },
                                        { icon: <ShieldCheck />, label: "Data Integrity", value: "100% Local", color: "text-emerald-500" }
                                    ].map((stat, i) => (
                                        <div key={i} className="flex items-center justify-between group">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2.5 rounded-xl bg-slate-50 ${stat.color} group-hover:scale-110 transition-transform`}>
                                                    {React.cloneElement(stat.icon as React.ReactElement<any>, { className: "h-5 w-5" })}
                                                </div>
                                                <p className="text-sm font-bold text-slate-500">{stat.label}</p>
                                            </div>
                                            <p className="text-sm font-bold text-slate-900 tracking-tight">{stat.value}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-4">
                                    <Link href="/scanner">
                                        <Button className="w-full rounded-2xl font-bold h-14 shadow-lg shadow-indigo-100 group">
                                            Live Test Engine <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="p-10 rounded-[2.5rem] bg-indigo-600 text-white relative overflow-hidden group shadow-2xl shadow-indigo-200">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[60px] rounded-full translate-x-16 -translate-y-16" />
                            <div className="relative z-10 space-y-6 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
                                    <Cpu className="h-8 w-8 text-indigo-100" />
                                </div>
                                <div className="space-y-2">
                                    <h4 className="text-2xl font-bold leading-tight">Batch Vision R&D</h4>
                                    <p className="text-sm text-indigo-100/70 font-medium">Currently architecting multi-code concurrent processing logic.</p>
                                </div>
                                <Button variant="secondary" className="w-full rounded-xl font-bold h-12 bg-white text-indigo-600 hover:bg-slate-50">
                                    View Roadmap
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
