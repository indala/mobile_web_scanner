"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Quagga from "@ericblade/quagga2";
import { BrowserMultiFormatReader, Result, BarcodeFormat, DecodeHintType } from "@zxing/library";
import { Zap, Loader2, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

/**
 * PropScanner — Hybrid Barcode Scanner
 *
 * Architecture (single camera stream):
 *   Quagga2 owns the camera → after init, we grab its <video> element and
 *   run Native BarcodeDetector on the same pixels (throttled to 1 detection
 *   per 4 frames to avoid CPU/GPU saturation).
 *   ZXing is launched only if Native BarcodeDetector is NOT available.
 *   This ensures only ONE camera stream is ever opened.
 */

interface PropScannerProps {
    onResult: (barcode: string) => void;
    onError?: (error: string) => void;
}

export default function PropScanner({ onResult, onError }: PropScannerProps) {
    const scannerContainerRef = useRef<HTMLDivElement>(null); // Quagga owns this
    const codeReader = useRef<BrowserMultiFormatReader | null>(null);
    const quaggaVideoRef = useRef<HTMLVideoElement | null>(null); // grabbed from Quagga after init

    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [scanEngine, setScanEngine] = useState<string>("...");
    const [initStatus, setInitStatus] = useState<string>("Checking environment...");

    const [torchSupported, setTorchSupported] = useState(false);
    const [zoomSupported, setZoomSupported] = useState(false);
    const [isTorchOn, setIsTorchOn] = useState(false);
    const [currentZoom, setCurrentZoom] = useState(1);
    const [zoomRange, setZoomRange] = useState({ min: 1, max: 1 });
    const [focusRing, setFocusRing] = useState<{ x: number; y: number; show: boolean }>({ x: 0, y: 0, show: false });

    const videoTrackRef = useRef<MediaStreamTrack | null>(null);
    const lastResultRef = useRef<string | null>(null);
    const lastResultTimeRef = useRef<number>(0);
    const quaggaRunning = useRef(false);
    const zxingRunning = useRef(false);
    const nativeLoopId = useRef<number | null>(null);
    const nativeFrameCount = useRef(0);
    const focusIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Debounce — same code within 2 s is ignored
    const handleDetected = useCallback((code: string, engine: string) => {
        const now = Date.now();
        if (code === lastResultRef.current && now - lastResultTimeRef.current < 2000) return;
        lastResultRef.current = code;
        lastResultTimeRef.current = now;
        console.log(`[${engine}] Detected:`, code);
        window.navigator?.vibrate?.(200);
        onResult(code);
    }, [onResult]);

    useEffect(() => {
        let isComponentMounted = true;

        // ── Camera constraint helper ──────────────────────────────
        const applyAdvancedConstraints = async (track: MediaStreamTrack) => {
            const caps = track.getCapabilities() as MediaTrackCapabilities & { focusMode?: string[]; torch?: boolean; zoom?: { min: number; max: number } };
            const opts: Record<string, unknown> = {};
            if (caps.focusMode?.includes("continuous")) opts.focusMode = "continuous";
            if (caps.torch) setTorchSupported(true);
            if (caps.zoom) {
                const { min = 1, max = 1 } = caps.zoom;
                setZoomSupported(true);
                setZoomRange({ min, max });
                const initZoom = Math.min(2, max);
                opts.zoom = initZoom;
                setCurrentZoom(initZoom);
            }
            if (Object.keys(opts).length > 0) {
                try { await track.applyConstraints({ advanced: [opts] }); } catch { /* silent */ }
            }

            // Refocus heartbeat
            focusIntervalRef.current = setInterval(async () => {
                if (!videoTrackRef.current) return;
                try {
                    const c = videoTrackRef.current.getCapabilities() as MediaTrackCapabilities & { focusMode?: string[] };
                    if (c.focusMode?.includes("continuous")) {
                        // @ts-expect-error: Experimental focusMode attribute
                        await videoTrackRef.current.applyConstraints({ advanced: [{ focusMode: "manual" }] });
                        // @ts-expect-error: Experimental focusMode attribute
                        setTimeout(() => videoTrackRef.current?.applyConstraints({ advanced: [{ focusMode: "continuous" }] }), 100);
                    }
                } catch { /* silent */ }
            }, 5000);
        };

        // ── Native BarcodeDetector loop ───────────────────────────
        const startNativeLoop = async (videoEl: HTMLVideoElement) => {
            let detector: BarcodeDetector | null = null;
            if (!("BarcodeDetector" in window)) {
                try { 
                    await import("barcode-detector/polyfill"); } catch { /* silent */ }
            }
            if ("BarcodeDetector" in window) {
                try {
                    const formats = await window.BarcodeDetector.getSupportedFormats();
                    // Native support for a wide range of formats
                    detector = new window.BarcodeDetector({ 
                        formats: formats.filter(f => [
                            "code_128", "qr_code", "ean_13", "ean_8", "code_39", 
                            "upc_a", "upc_e", "code_93", "codabar", "data_matrix", 
                            "aztec", "pdf417", "itf"
                        ].includes(f)) 
                    });
                } catch { /* silent */ }
            }
            if (!detector) return false;

            const loop = async () => {
                if (!isComponentMounted) return;
                // Throttle: run detection every 4 frames to reduce CPU load
                if (++nativeFrameCount.current % 4 === 0 && videoEl.readyState === videoEl.HAVE_ENOUGH_DATA) {
                    try {
                        const codes = await detector.detect(videoEl);
                        if (codes.length > 0) handleDetected(codes[0].rawValue, "Native");
                    } catch { /* silent */ }
                }
                nativeLoopId.current = requestAnimationFrame(loop);
            };
            nativeLoopId.current = requestAnimationFrame(loop);
            return true;
        };

        // ── ZXing (fallback if no native detector) ────────────────
        const startZXing = (videoEl: HTMLVideoElement) => {
            if (zxingRunning.current) return;
            const hints = new Map();
            hints.set(DecodeHintType.POSSIBLE_FORMATS, [
                BarcodeFormat.CODE_128, BarcodeFormat.QR_CODE,
                BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.CODE_39,
                BarcodeFormat.CODE_93, BarcodeFormat.CODABAR, BarcodeFormat.UPC_A,
                BarcodeFormat.UPC_E, BarcodeFormat.DATA_MATRIX, BarcodeFormat.AZTEC,
                BarcodeFormat.PDF_417, BarcodeFormat.ITF, BarcodeFormat.RSS_14
            ]);
            hints.set(DecodeHintType.TRY_HARDER, true);
            codeReader.current = new BrowserMultiFormatReader(hints);
            zxingRunning.current = true;
            codeReader.current.decodeFromVideoDevice(null, videoEl, (result: Result | null) => {
                if (result && isComponentMounted) handleDetected(result.getText(), "ZXing");
            });
        };

        // ── Main init ─────────────────────────────────────────────
        const startScanner = async () => {
            setInitStatus("Checking camera API...");
            console.log("[PropScanner] Initializing... navigator.mediaDevices:", !!navigator.mediaDevices);
            if (!navigator.mediaDevices?.getUserMedia) {
                console.error("[PropScanner] MediaDevices API not found");
                setHasPermission(false);
                return;
            }

            // One-tick delay (Quagga recommendation)
            setInitStatus("Preparing stream...");
            await new Promise(r => setTimeout(r, 100)); // Slightly longer delay for mobile
            if (!isComponentMounted) return;

            // Quagga owns the camera stream
            await new Promise<void>((resolve) => {
                setInitStatus("Requesting camera...");
                console.log("[PropScanner] Calling Quagga.init");
                Quagga.init({
                    inputStream: {
                        type: "LiveStream",
                        target: scannerContainerRef.current!,
                        willReadFrequently: true,
                        constraints: {
                            width: 800,
                            height: 600,
                            facingMode: "environment",
                        },
                    },
                    locator: { patchSize: "medium", halfSample: true },
                    decoder: { 
                        readers: [
                            "code_128_reader", 
                            "ean_reader", 
                            "ean_8_reader", 
                            "code_39_reader",
                            "code_93_reader",
                            "codabar_reader",
                            "upc_reader",
                            "upc_e_reader",
                            "i2of5_reader"
                        ] 
                    },
                    locate: true,
                }, (err) => {
                    if (err) {
                        console.error("[PropScanner] Quagga init error:", err);
                        setHasPermission(false);
                        if (onError) onError(err.message ?? "Camera error");
                        resolve();
                        return;
                    }
                    setInitStatus("Starting engine...");
                    console.log("[PropScanner] Quagga initialized successfully. Starting...");
                    Quagga.start();
                    quaggaRunning.current = true;
                    setHasPermission(true);
                    setInitStatus("Active");

                    // Quagga Code 128 detection
                    Quagga.onDetected((result) => {
                        if (result?.codeResult?.code) handleDetected(result.codeResult.code, "Quagga2");
                    });

                    // Grab Quagga's video element and active track
                    setTimeout(async () => {
                        if (!isComponentMounted) return;

                        try {
                            const track = Quagga.CameraAccess.getActiveTrack();
                            if (track) {
                                videoTrackRef.current = track;
                                await applyAdvancedConstraints(track);
                            }

                            // Find the <video> element Quagga injected into our container
                            const videoEl = scannerContainerRef.current?.querySelector("video") as HTMLVideoElement | null;
                            if (videoEl) {
                                quaggaVideoRef.current = videoEl;

                                // Try Native BarcodeDetector first (GPU-accelerated, low overhead)
                                const hasNative = await startNativeLoop(videoEl);

                                if (hasNative) {
                                    setScanEngine("Native + Quagga2");
                                } else {
                                    // Fall back to ZXing for broader format support
                                    startZXing(videoEl);
                                    setScanEngine("Quagga2 + ZXing");
                                }
                            } else {
                                setScanEngine("Quagga2");
                            }
                        } catch (e) {
                            console.warn("Post-init setup error:", e);
                            setScanEngine("Quagga2");
                        }
                    }, 600);

                    resolve();
                });
            });
        };

        startScanner();

        return () => {
            isComponentMounted = false;
            if (focusIntervalRef.current) clearInterval(focusIntervalRef.current);
            if (nativeLoopId.current) cancelAnimationFrame(nativeLoopId.current);
            if (codeReader.current) { try { codeReader.current.reset(); } catch { /* silent */ } }
            if (quaggaRunning.current) {
                try { Quagga.stop(); } catch { /* silent */ }
                quaggaRunning.current = false;
            }
            videoTrackRef.current = null;
        };
    }, [onError, onResult, handleDetected]);

    // ── Camera Controls ───────────────────────────────────────────
    const toggleTorch = useCallback(async () => {
        if (!videoTrackRef.current || !torchSupported) return;
        const next = !isTorchOn;
        try {
            // @ts-expect-error: Experimental torch attribute
            await videoTrackRef.current.applyConstraints({ advanced: [{ torch: next }] });
            setIsTorchOn(next);
        } catch { /* silent */ }
    }, [isTorchOn, torchSupported]);

    const handleZoom = useCallback(async (delta: number) => {
        if (!videoTrackRef.current || !zoomSupported) return;
        const next = Math.min(zoomRange.max, Math.max(zoomRange.min, currentZoom + delta));
        try {
            // @ts-expect-error: Experimental zoom attribute
            await videoTrackRef.current.applyConstraints({ advanced: [{ zoom: next }] });
            setCurrentZoom(next);
        } catch { /* silent */ }
    }, [currentZoom, zoomRange, zoomSupported]);

    const triggerFocus = useCallback(async (e?: React.MouseEvent | React.TouchEvent) => {
        if (!videoTrackRef.current) return;

        if (e) {
            const rect = quaggaVideoRef.current?.getBoundingClientRect() ?? scannerContainerRef.current?.getBoundingClientRect();
            if (rect) {
                let x = 0, y = 0;
                if ("clientX" in e) { x = e.clientX - rect.left; y = e.clientY - rect.top; }
                else if ("touches" in e && e.touches.length > 0) {
                    x = e.touches[0].clientX - rect.left;
                    y = e.touches[0].clientY - rect.top;
                }
                if (x > 0 && y > 0) {
                    setFocusRing({ x, y, show: true });
                    setTimeout(() => setFocusRing(p => ({ ...p, show: false })), 800);
                }
            }
        }

        try {
            const caps = videoTrackRef.current.getCapabilities() as MediaTrackCapabilities & { focusMode?: string[] };
            if (caps?.focusMode?.includes("manual")) {
                // @ts-expect-error: Experimental focusMode attribute
                await videoTrackRef.current.applyConstraints({ advanced: [{ focusMode: "manual" }] });
                // @ts-expect-error: Experimental focusMode attribute
                setTimeout(() => videoTrackRef.current?.applyConstraints({ advanced: [{ focusMode: "continuous" }] }), 100);
            }
        } catch { /* silent */ }
    }, []);

    // ── Render ────────────────────────────────────────────────────
    if (hasPermission === false) {
        return (
            <div className="relative w-full aspect-square max-w-[400px] mx-auto overflow-hidden rounded-[2.5rem] bg-background/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center gap-6 border border-white/10">
                <div className="p-6 bg-destructive/10 rounded-full border border-destructive/20 relative">
                    <Smartphone className="h-10 w-10 text-destructive" />
                    <div className="absolute inset-0 blur-xl bg-destructive/20 animate-pulse" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-black uppercase tracking-tight text-destructive">Scanner Restricted</h3>
                    <p className="text-xs font-bold text-foreground/40 leading-relaxed uppercase tracking-widest">
                        Camera access was denied. Please update browser permissions to engage scanning.
                    </p>
                </div>
                <Button 
                    onClick={() => window.location.reload()}
                    className="glass border-primary/20 hover:bg-primary/20 text-xs font-black uppercase tracking-[0.2em] px-8"
                >
                    Retry Handshake
                </Button>
            </div>
        );
    }

    return (
        <div className="relative w-full aspect-square max-w-[400px] mx-auto overflow-hidden rounded-[2.5rem] bg-background shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 group">
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-accent/10 pointer-events-none" />

            {hasPermission === null && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-xl text-foreground gap-4">
                    <div className="relative">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    </div>
                    <div className="text-center space-y-1">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">Initializing Engine</p>
                        <p className="text-[10px] font-semibold uppercase text-slate-400 tracking-wider transition-all">{initStatus}</p>
                    </div>
                </div>
            )}

            {/* Quagga Video Container */}
            <div
                ref={scannerContainerRef}
                className="absolute inset-0 cursor-crosshair [&_video]:w-full [&_video]:h-full [&_video]:object-cover [&_canvas]:hidden"
                onClick={(e) => triggerFocus(e)}
                onTouchEnd={(e) => triggerFocus(e)}
            />

            {/* Focus ring */}
            {focusRing.show && (
                <div
                    ref={(el) => {
                        if (el) {
                            el.style.left = `${focusRing.x}px`;
                            el.style.top = `${focusRing.y}px`;
                        }
                    }}
                    className="absolute pointer-events-none z-50 transition-all duration-300 -translate-x-1/2 -translate-y-1/2"
                >
                    <div className="w-16 h-16 border border-primary/50 rounded-full animate-ping opacity-50" />
                    <div className="absolute inset-0 w-16 h-16 border border-primary/20 rounded-full scale-110" />
                </div>
            )}

            {/* High-Tech Reticle & Sweep Line */}
            <div className="absolute inset-0 pointer-events-none p-8">
                <div className="w-full h-full relative">
                    {/* Corners */}
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white/80 rounded-br-lg" />
                    
                    {/* Scanning Laser */}
                    <div className="absolute left-0 right-0 h-[1.5px] bg-indigo-500/80 shadow-[0_0_8px_rgba(79,70,229,0.5)] animate-scan-loop z-10" />
                    
                    {/* Viewfinder dimming */}
                    <div className="absolute -inset-8 border-[60px] border-black/30 backdrop-blur-[1px]" />
                </div>
            </div>

            {/* Controls Overlay */}
            <div className="absolute bottom-6 inset-x-6 flex items-center justify-between z-30">
                {/* Torch Toggle */}
                {torchSupported && (
                    <Button
                        onClick={toggleTorch}
                        className={cn(
                            "p-3 rounded-xl bg-white/10 backdrop-blur-md transition-all active:scale-90 border border-white/10 group hover:bg-white/20",
                            isTorchOn ? "bg-white/30 text-white border-white/40" : "text-white"
                        )}
                    >
                        <Zap className={cn("w-5 h-5", isTorchOn && "fill-current")} />
                    </Button>
                )}

                {/* Zoom Controls */}
                {zoomSupported && (
                    <div className="flex items-center glass px-2 py-1.5 rounded-2xl border border-white/10">
                        <Button 
                            onClick={() => handleZoom(-0.5)} 
                            disabled={currentZoom <= zoomRange.min}
                            className="p-2 text-white hover:text-primary transition-colors disabled:opacity-20"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                            </svg>
                        </Button>
                        <span className="text-primary text-xs font-black min-w-[40px] text-center tracking-tighter">
                            {currentZoom.toFixed(1)}X
                        </span>
                        <Button 
                            onClick={() => handleZoom(0.5)} 
                            disabled={currentZoom >= zoomRange.max}
                            className="p-2 text-white hover:text-primary transition-colors disabled:opacity-20"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                            </svg>
                        </Button>
                    </div>
                )}
            </div>

            {/* Engine Badge */}
            <div className="absolute top-6 right-6 z-30">
                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg flex items-center gap-2 border border-white/10">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase text-white tracking-widest">{scanEngine}</span>
                </div>
            </div>
        </div>
    );
}
