"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import PropScanner from "@/components/PropScanner";
import { Card, CardContent } from "@/components/ui/card";
import { 
    Clock, 
    Copy, 
    CheckCircle2, 
    Database, 
    Trash2, 
    ExternalLink,
    Zap,
    Activity,
    Play,
    AlertTriangle,
    Info,
    LayoutGrid,
    Search,
    ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { 
    Sheet, 
    SheetContent, 
    SheetDescription, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger 
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface ScanHistory {
    id: string;
    value: string;
    timestamp: Date;
    type: string;
}

const AVAILABLE_FORMATS = [
    { id: "code_128", label: "Code 128", category: "Industrial" },
    { id: "ean_13", label: "EAN-13 / UPC-A", category: "Retail" },
    { id: "ean_8", label: "EAN-8", category: "Retail" },
    { id: "upc_e", label: "UPC-E", category: "Retail" },
    { id: "code_39", label: "Code 39", category: "Legacy" },
    { id: "code_93", label: "Code 93", category: "Legacy" },
    { id: "codabar", label: "Codabar", category: "Medical" },
    { id: "qr_code", label: "QR Codes", category: "Matrix" },
    { id: "data_matrix", label: "Data Matrix", category: "Matrix" },
    { id: "aztec", label: "Aztec", category: "Matrix" },
    { id: "pdf417", label: "PDF417", category: "Document" },
    { id: "itf", label: "Interleaved 2/5", category: "Logistics" },
    { id: "rss_14", label: "RSS-14 / GS1", category: "Retail" }
];

export default function ScannerHub() {
    const [result, setResult] = useState<string>("");
    const [history, setHistory] = useState<ScanHistory[]>([]);
    const [isScanning, setIsScanning] = useState(false);
    const [selectedFormats, setSelectedFormats] = useState<string[]>(["code_128", "qr_code", "ean_13"]);

    const handleResult = useCallback((code: string) => {
        setResult(code);
        const newEntry: ScanHistory = {
            id: Math.random().toString(36).substring(7),
            value: code,
            timestamp: new Date(),
            type: code.length > 20 ? "Matrix/QR" : "Linear Barcode"
        };
        setHistory(prev => [newEntry, ...prev].slice(0, 10));
        toast.success("Capture successful", {
            description: code,
        });
    }, []);

    const copyToClipboard = useCallback((text: string) => {
        navigator.clipboard.writeText(text);
        toast.info("Copied to clipboard");
    }, []);

    const toggleFormat = useCallback((formatId: string) => {
        setSelectedFormats(prev => 
            prev.includes(formatId) 
                ? prev.filter(f => f !== formatId) 
                : [...prev, formatId]
        );
    }, []);

    const clearHistory = useCallback(() => {
        setHistory([]);
        toast.info("Session logic cleared");
    }, []);

    const handleResetFormats = useCallback(() => {
        setSelectedFormats(["code_128", "qr_code"]);
    }, []);

    const handleStartScanning = useCallback(() => setIsScanning(true), []);
    const handleStopScanning = useCallback(() => setIsScanning(false), []);

    const showMultiWarning = useMemo(() => selectedFormats.length > 4, [selectedFormats.length]);

    return (
        <main className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Scanner Viewport Area */}
                <div className="lg:col-span-12 xl:col-span-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                        <div className="space-y-1">
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Scanner Hub</h1>
                            <p className="text-sm text-slate-500 font-medium">Real-time computer vision for digital symbologies.</p>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button 
                                        variant="secondary" 
                                        className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 gap-2 h-11 px-5 text-xs font-bold uppercase tracking-wider shadow-sm text-slate-700"
                                    >
                                        <LayoutGrid className="h-4 w-4 text-indigo-600" /> Symbologies
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-[50%] z-[150] sm:w-[50%] bg-white p-0 flex flex-col">
                                    <SheetHeader className="p-8 border-b border-slate-100 text-left">
                                        <SheetTitle className="text-2xl font-bold text-slate-900">Symbology Matrix</SheetTitle>
                                        <SheetDescription className="text-sm text-slate-500 font-medium">
                                            Enable granular detection for specific industrial or matrix formats.
                                        </SheetDescription>
                                    </SheetHeader>
                                    
                                    <div className="flex-1 overflow-y-auto p-8 space-y-8">
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Library Support</h4>
                                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{selectedFormats.length} Active</span>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {AVAILABLE_FORMATS.map((format) => (
                                                    <div 
                                                        key={format.id} 
                                                        className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
                                                            selectedFormats.includes(format.id) 
                                                                ? "bg-indigo-50/50 border-indigo-200" 
                                                                : "bg-white border-slate-100 hover:border-slate-200"
                                                        }`}
                                                        onClick={() => toggleFormat(format.id)}
                                                    >
                                                        <div className="flex flex-col gap-0.5">
                                                            <Label htmlFor={format.id} className="font-bold text-slate-700 cursor-pointer text-xs">{format.label}</Label>
                                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{format.category}</span>
                                                        </div>
                                                        <Checkbox 
                                                            id={format.id} 
                                                            checked={selectedFormats.includes(format.id)}
                                                            onCheckedChange={() => toggleFormat(format.id)}
                                                            className="rounded-[4px] border-slate-300"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {showMultiWarning && (
                                            <div className="p-5 rounded-[1.5rem] bg-amber-50 border border-amber-100 space-y-3">
                                                <div className="flex items-center gap-2 text-amber-600">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <span className="text-[10px] font-bold uppercase tracking-[0.1em]">Performance Warning</span>
                                                </div>
                                                <p className="text-xs text-amber-700 font-medium leading-relaxed">
                                                    Enabling too many concurrent formats may increase CPU utilization on mobile devices. Consider narrowing your search for faster response.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Info className="h-4 w-4" />
                                            <p className="text-[10px] font-bold uppercase tracking-wider">Engine: Hybrid Logic</p>
                                        </div>
                                        <Button variant="ghost" size="sm" onClick={handleResetFormats} className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Reset Defaults</Button>
                                    </div>
                                </SheetContent>
                            </Sheet>

                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                                <span className={isScanning ? "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" : "w-2 h-2 rounded-full bg-slate-200"} />
                                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{isScanning ? "Active" : "Standby"}</span>
                            </div>
                        </div>
                    </div>

                    <Card className="overflow-hidden border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[3rem] bg-slate-900 aspect-square sm:aspect-video max-h-[640px] relative ring-1 ring-slate-200">
                         {isScanning ? (
                            <PropScanner onResult={handleResult} />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-slate-950 space-y-10 p-12 text-center overflow-hidden">
                                <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(circle_at_center,rgba(79,70,229,0.4),transparent)] animate-pulse" />
                                <div className="space-y-6 relative z-10">
                                    <div className="hidden sm:flex w-24 h-24 bg-white/5 rounded-[2rem] items-center justify-center mx-auto border border-white/10 backdrop-blur-md">
                                        <Search className="size-10 text-indigo-400" />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-3xl font-bold tracking-tight">Initialize Detection</h3>
                                        <p className="text-slate-400 text-sm font-medium max-w-sm mx-auto leading-relaxed">Secure handshake required. Click below to grant camera access and begin scanning.</p>
                                    </div>
                                </div>
                                <Button 
                                    onClick={handleStartScanning} 
                                    size="lg" 
                                    className="relative z-10 rounded-2xl h-16 px-12 bg-indigo-600 hover:bg-indigo-500 font-bold text-lg shadow-2xl shadow-indigo-600/30 group transition-all hover:scale-105 active:scale-95"
                                >
                                    <Play className="mr-3 h-6 w-6 fill-current" /> 
                                    Open Scanner
                                </Button>
                            </div>
                        )}
                    </Card>

                    {/* Active Selection Details */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
                        <div className="flex flex-wrap gap-2">
                            {selectedFormats.slice(0, 6).map((id) => (
                                <span key={id} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                    {AVAILABLE_FORMATS.find(f => f.id === id)?.label}
                                </span>
                            ))}
                            {selectedFormats.length > 6 && (
                                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    + {selectedFormats.length - 6} More
                                </span>
                            )}
                        </div>
                        {isScanning && (
                             <Button variant="ghost" className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-destructive h-10 px-4 group" onClick={handleStopScanning}>
                                Pause Stream <ChevronRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        )}
                    </div>
                </div>

                {/* Results & History Area */}
                <div className="lg:col-span-12 xl:col-span-4 space-y-6">
                    {/* Active Result */}
                    <Card className="border-slate-200 shadow-xl rounded-[2.5rem] bg-white overflow-hidden ring-1 ring-slate-100">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-indigo-600 text-white">
                                    <Zap className="h-4 w-4" />
                                </div>
                                <h3 className="font-bold text-slate-900 uppercase text-[11px] tracking-widest">Detected Code</h3>
                            </div>
                            {result && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                        </div>
                        <CardContent className="p-8 space-y-8">
                            {result ? (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-3 duration-500">
                                    <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 font-mono text-base break-all text-slate-800 min-h-[140px] shadow-inner flex items-center justify-center text-center">
                                        {result}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Button onClick={() => copyToClipboard(result)} variant="outline" className="rounded-2xl h-14 border-slate-200 font-bold text-sm gap-2 hover:bg-slate-50">
                                            <Copy className="h-5 w-5" /> Copy
                                        </Button>
                                        <Button asChild className="rounded-2xl h-14 font-bold text-sm gap-2 shadow-xl shadow-indigo-100">
                                            <a href={`https://www.google.com/search?q=${result}`} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="h-5 w-5" /> Search
                                            </a>
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 opacity-40">
                                    <div className="w-20 h-20 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
                                        <Activity className="h-8 w-8 text-slate-300" />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">No Signal</p>
                                        <p className="text-xs text-slate-400 font-medium">Scanning for active codes...</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Session Log */}
                    <Card className="border-slate-200 shadow-xl rounded-[2.5rem] bg-white flex flex-col h-[480px] ring-1 ring-slate-100">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 mx-2">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-slate-400" />
                                <h3 className="font-bold text-slate-900 uppercase text-[11px] tracking-widest">History Log</h3>
                            </div>
                            {history.length > 0 && (
                                <Button onClick={clearHistory} variant="ghost" size="icon" className="h-10 w-10 text-slate-400 hover:text-destructive rounded-xl hover:bg-destructive/5 transition-colors">
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            )}
                        </div>
                        <CardContent className="p-0 overflow-y-auto flex-1 custom-scrollbar">
                            {history.length > 0 ? (
                                <div className="divide-y divide-slate-50 px-2">
                                    {history.map((item) => (
                                        <div key={item.id} className="p-8 hover:bg-slate-50/50 transition-all group relative border-l-4 border-transparent hover:border-indigo-600">
                                            <div className="flex items-start justify-between mb-3">
                                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-lg">
                                                    {item.type}
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold tracking-wider">
                                                    {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-base font-bold text-slate-700 truncate mb-6">{item.value}</p>
                                            <div className="flex gap-2">
                                                <Button onClick={() => copyToClipboard(item.value)} variant="ghost" className="h-9 px-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                                                    Copy Value
                                                </Button>
                                                <Button asChild variant="ghost" className="h-9 px-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                                                    <a href={`https://www.google.com/search?q=${item.value}`} target="_blank" rel="noopener noreferrer">
                                                        Deep Search
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-12 space-y-4 opacity-50">
                                    <Database className="h-10 w-10 text-slate-200" />
                                    <p className="text-[11px] font-bold text-slate-300 uppercase tracking-[0.3em]">Log Exhausted</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </main>
    );
}
