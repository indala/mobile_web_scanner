"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QrCode, Clipboard } from "lucide-react";
import { toast } from "sonner";

// Use dynamic import with ssr: false to prevent hydration mismatches
// and ensure the camera API is only accessed on the client.
const PropScanner = dynamic(() => import("@/components/PropScanner"), { ssr: false });

export default function SimpleScannerPage() {
    const [showScanner, setShowScanner] = useState(false);
    const [scannedResult, setScannedResult] = useState<string | null>(null);

    const handleOpenScanner = () => {
        console.log("[Page] Opening scanner...");
        setShowScanner(true);
    };

    const handleScanResult = (barcode: string) => {
        setScannedResult(barcode);
        setShowScanner(false);
        toast.success(`Scanned: ${barcode}`);
    };

    const copyToClipboard = () => {
        if (scannedResult) {
            navigator.clipboard.writeText(scannedResult);
            toast.success("Result copied to clipboard!");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md space-y-6">
                <header className="text-center space-y-2">
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase italic">Barcode Tool</h1>
                    <p className="text-slate-500 font-medium">Simple Scan & Copy</p>
                </header>

                <Card className="border-none shadow-2xl bg-white rounded-3xl overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xl font-black uppercase tracking-tight">Scanner</CardTitle>
                        <CardDescription className="font-medium">Point your camera at a barcode</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {!showScanner ? (
                            <Button
                                onClick={handleOpenScanner}
                                className="w-full h-20 text-xl font-black uppercase tracking-widest rounded-2xl shadow-lg active:scale-95 transition-all gap-4"
                            >
                                <QrCode className="h-8 w-8" />
                                Open Camera
                            </Button>
                        ) : (
                            <div className="space-y-4">
                                <div className="rounded-2xl overflow-hidden border-4 border-slate-100 shadow-inner">
                                    <PropScanner
                                        onResult={handleScanResult}
                                        onError={(err) => {
                                            toast.error(`Scanner Error: ${err}`);
                                            setShowScanner(false);
                                        }}
                                    />
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowScanner(false)}
                                    className="w-full h-12 font-bold uppercase tracking-widest rounded-xl border-2 hover:bg-slate-50"
                                >
                                    Cancel
                                </Button>
                            </div>
                        )}

                        {scannedResult && !showScanner && (
                            <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-white space-y-4 animate-in fade-in zoom-in-95 duration-300">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scan Result</span>
                                    <button
                                        onClick={copyToClipboard}
                                        title="Copy to clipboard"
                                        aria-label="Copy result to clipboard"
                                        className="text-primary hover:text-primary/80 transition-colors"
                                    >
                                        <Clipboard className="h-5 w-5" />
                                    </button>
                                </div>
                                <div className="bg-white/10 p-4 rounded-xl border border-white/10 break-all text-center">
                                    <p className="text-2xl font-mono font-black tracking-tighter">{scannedResult}</p>
                                </div>
                                <Button
                                    onClick={() => {
                                        setScannedResult(null);
                                        setShowScanner(true);
                                    }}
                                    variant="link"
                                    className="w-full text-slate-400 hover:text-white text-xs font-bold uppercase tracking-widest"
                                >
                                    Clear & Scan Again
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <footer className="text-center">
                   <p className="text-[10px] text-slate-300 font-black uppercase tracking-[0.2em]">Ready to scan</p>
                </footer>
            </div>
        </div>
    );
}