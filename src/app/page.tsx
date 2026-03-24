import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { QrCode, Zap, Shield, Smartphone, ArrowRight, CheckCircle2 } from "lucide-react";

export default function HomePage() {
    return (
        <main className="flex-1 bg-white">
            {/* Hero Section */}
            <section className="relative pt-32 pb-20 sm:pt-48 sm:pb-32 px-6 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.05),transparent_50%)]" />
                <div className="max-w-7xl mx-auto relative z-10 text-center space-y-8 sm:space-y-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[11px] font-bold uppercase tracking-wider">
                        Next-Gen Browser Intelligence
                    </div>
                    <div className="space-y-4 sm:space-y-6">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                            Precision Scanning <br /> <span className="text-indigo-600">Reimagined.</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-500 font-medium leading-relaxed">
                            A professional-grade barcode and QR code detection engine powered by hybrid neural logic. Fast, secure, and entirely browser-based.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/scanner" className="w-full sm:w-auto">
                            <Button size="lg" className="w-full h-14 px-8 rounded-xl text-base font-semibold shadow-lg shadow-indigo-200">
                                Launch Scanner <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>
                        <Link href="/principle" className="w-full sm:w-auto">
                            <Button variant="outline" size="lg" className="w-full h-14 px-8 rounded-xl text-base font-semibold border-slate-200 hover:bg-slate-50">
                                View Documentation
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Built for Performance.</h2>
                        <p className="text-slate-500 font-medium">Industry-standard detection without the industrial hardware.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Zap className="h-6 w-6" />,
                                title: "Instant Recognition",
                                desc: "Proprietary triple-engine logic delivers sub-50ms detection across 15+ barcode formats."
                            },
                            {
                                icon: <Shield className="h-6 w-6" />,
                                title: "Privacy First",
                                desc: "All processing happens locally on your device. No data ever leaves your secure browser environment."
                            },
                            {
                                icon: <Smartphone className="h-6 w-6" />,
                                title: "PWA Optimized",
                                desc: "Works offline and integrates natively with mobile camera systems for a seamless app-like experience."
                            }
                        ].map((feature, i) => (
                            <Card key={i} className="bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden group">
                                <CardContent className="p-8 space-y-6">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                        {feature.icon}
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                                        <p className="text-sm text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Matrix Card */}
            <section className="py-24 px-6">
                <Card className="max-w-5xl mx-auto rounded-[2.5rem] bg-indigo-600 overflow-hidden shadow-2xl relative border-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent)]" />
                    <CardContent className="p-12 sm:p-20 flex flex-col items-center text-center space-y-8 relative z-10">
                        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/10 text-white text-[11px] font-bold uppercase tracking-widest backdrop-blur-md">
                            <CheckCircle2 className="h-4 w-4" /> Comprehensive Format Support
                        </div>
                        <h2 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
                            QR, Code 128, EAN, UPC <br className="hidden sm:block" /> & Industrial Matrix.
                        </h2>
                        <p className="text-indigo-100 max-w-xl font-medium text-lg opacity-90">
                            The ultimate scanning tool optimized for retail, logistics, and personal utility.
                        </p>
                        <Link href="/scanner">
                            <Button size="lg" className="h-14 px-10 rounded-xl bg-white text-indigo-600 hover:bg-slate-50 font-bold text-base transition-transform hover:scale-105">
                                Start Scanning Now
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-slate-100">
                <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-600 p-1.5 rounded-lg">
                            <QrCode className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-bold text-slate-900 tracking-tight">Web Scanner</span>
                    </div>
                    <p className="text-slate-400 text-sm font-medium">Built with precision by Mohan Kumar Indala</p>
                    <div className="flex gap-8">
                        <Link href="/scanner" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors">Start Scan</Link>
                        <Link href="/about" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors">Connect</Link>
                    </div>
                </div>
            </footer>
        </main>
    );
}
