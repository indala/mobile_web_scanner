import React from "react";
import { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { 
    Cpu, 
    Layers, 
    Zap, 
    Shield, 
    Search,
    Code2,
    Settings,
    Activity,
    CheckCircle2
} from "lucide-react";

export const metadata: Metadata = {
    title: "How It Works | Triple-Engine Detection Logic",
    description: "An inside look at the technical architecture of Web Scanner: Native Barcode API, Quagga2, and ZXing integration.",
};

export default function PrinciplePage() {
    return (
        <main className="min-h-screen bg-white pt-32 pb-20 px-6">
            <div className="max-w-6xl mx-auto space-y-20">
                {/* Header Section */}
                <div className="text-center space-y-6 max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold uppercase tracking-wider">
                        Technical Architecture
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">How it Works</h1>
                    <p className="text-lg text-slate-500 font-medium">
                        Our scanner uses a sophisticated triple-engine hybrid detection logic to deliver industry-leading performance directly in the browser.
                    </p>
                </div>

                {/* Core Logic Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: <Cpu className="h-6 w-6" />,
                            title: "Native Neutral API",
                            desc: "Utilizes the device's native BarcodeDetector API for GPU-accelerated hardware detection with near-zero latency.",
                        },
                        {
                            icon: <Layers className="h-6 w-6" />,
                            title: "Quagga2 Runtime",
                            desc: "Employs an optimized image processing pipeline to handle 1D legacy barcodes (Code 128, EAN, UPC) at 60FPS.",
                        },
                        {
                            icon: <Search className="h-6 w-6" />,
                            title: "ZXing Polyfill",
                            desc: "A robust fallback engine for 2D Matrix and QR codes, ensuring compatibility across all modern browser tiers.",
                        }
                    ].map((step, i) => (
                        <div key={i} className="space-y-6 p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-xl transition-all group">
                            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                {step.icon}
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                                <p className="text-slate-500 font-medium text-sm leading-relaxed">{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* Deep Dive Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-10">
                    <div className="space-y-8">
                        <h2 className="text-3xl font-bold text-slate-900 leading-tight">Optimized for Privacy <br /> & Performance.</h2>
                        <p className="text-slate-500 font-medium leading-relaxed">
                            Every pixel is processed locally. We use WebAssembly (WASM) and specialized algorithms to ensure your camera data never leaves the browser environment.
                        </p>
                        
                        <div className="space-y-6">
                            {[
                                { title: "Secure Handshake", info: "Requires HTTPS for secure camera stream initialization." },
                                { title: "Auto-Focus Matrix", info: "Smart focus management for high-density code detection." },
                                { title: "Low-Power Engine", info: "Throttled detection loop to preserve device battery life." }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-4 group">
                                    <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2 h-fit group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                        <CheckCircle2 className="h-5 w-5" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider">{item.title}</h4>
                                        <p className="text-xs text-slate-400 font-medium">{item.info}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Card className="bg-indigo-600 border-none rounded-[2.5rem] overflow-hidden shadow-2xl relative p-12 text-center text-white">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full translate-x-32 -translate-y-32" />
                        <CardContent className="p-0 relative z-10 space-y-8">
                            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-md">
                                <Activity className="h-10 w-10" />
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-3xl font-bold">Latency: 48ms</h3>
                                <p className="text-indigo-100/80 font-medium text-sm">Industrial-grade speed for logistics and retail workflows.</p>
                            </div>
                            <div className="pt-4 border-t border-white/10 flex justify-center gap-12">
                                <div className="text-center">
                                    <p className="text-2xl font-bold uppercase tracking-tight">60</p>
                                    <p className="text-[10px] font-bold text-indigo-200/60 uppercase tracking-widest">FPS Rate</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold uppercase tracking-tight">100%</p>
                                    <p className="text-[10px] font-bold text-indigo-200/60 uppercase tracking-widest">Client Side</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </main>
    );
}
