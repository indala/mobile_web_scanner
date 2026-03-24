"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Quagga from "@ericblade/quagga2";
import { BrowserMultiFormatReader, Result, BarcodeFormat, DecodeHintType } from "@zxing/library";
import { AlertCircle, Loader2, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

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
    const [errorMsg, setErrorMsg] = useState<string>("");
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
            const caps = track.getCapabilities() as any;
            const opts: any = {};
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
                try { await track.applyConstraints({ advanced: [opts] } as any); } catch { /* silent */ }
            }

            // Refocus heartbeat
            focusIntervalRef.current = setInterval(async () => {
                if (!videoTrackRef.current) return;
                try {
                    const c = videoTrackRef.current.getCapabilities() as any;
                    if (c.focusMode?.includes("continuous")) {
                        await videoTrackRef.current.applyConstraints({ advanced: [{ focusMode: "manual" }] } as any);
                        setTimeout(() => videoTrackRef.current?.applyConstraints({ advanced: [{ focusMode: "continuous" }] } as any), 100);
                    }
                } catch { /* silent */ }
            }, 5000);
        };

        // ── Native BarcodeDetector loop ───────────────────────────
        const startNativeLoop = async (videoEl: HTMLVideoElement) => {
            let detector: any = null;
            if (!("BarcodeDetector" in window)) {
                try { // @ts-ignore
                    await import("barcode-detector/polyfill"); } catch { /* silent */ }
            }
            if ("BarcodeDetector" in window) {
                try {
                    // @ts-ignore
                    const formats = await window.BarcodeDetector.getSupportedFormats();
                    if (formats.includes("code_128")) {
                        // @ts-ignore
                        detector = new window.BarcodeDetector({ formats: ["code_128","qr_code","ean_13","ean_8","code_39","upc_a"] });
                    }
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
                setErrorMsg("Camera API not supported (requires HTTPS).");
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
                    decoder: { readers: ["code_128_reader", "ean_reader", "ean_8_reader", "code_39_reader"] },
                    locate: true,
                }, (err) => {
                    if (err) {
                        console.error("[PropScanner] Quagga init error:", err);
                        setHasPermission(false);
                        setErrorMsg(`Camera error: ${err.name || "Unknown"} - ${err.message || "No message"}`);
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
                    Quagga.onDetected((result: any) => {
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
            await videoTrackRef.current.applyConstraints({ advanced: [{ torch: next }] } as any);
            setIsTorchOn(next);
        } catch { /* silent */ }
    }, [isTorchOn, torchSupported]);

    const handleZoom = useCallback(async (delta: number) => {
        if (!videoTrackRef.current || !zoomSupported) return;
        const next = Math.min(zoomRange.max, Math.max(zoomRange.min, currentZoom + delta));
        try {
            await videoTrackRef.current.applyConstraints({ advanced: [{ zoom: next }] } as any);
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
            const caps = videoTrackRef.current.getCapabilities() as any;
            if (caps.focusMode?.includes("continuous")) {
                await videoTrackRef.current.applyConstraints({ advanced: [{ focusMode: "manual" }] } as any);
                setTimeout(() => videoTrackRef.current?.applyConstraints({ advanced: [{ focusMode: "continuous" }] } as any), 100);
            }
        } catch { /* silent */ }
    }, []);

    // ── Render ────────────────────────────────────────────────────
    if (hasPermission === false) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-destructive/10 rounded-2xl gap-4 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <div className="space-y-1">
                    <h3 className="font-black uppercase text-sm">Scanner Error</h3>
                    <p className="text-xs text-muted-foreground">{errorMsg}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full aspect-square max-w-[400px] mx-auto overflow-hidden rounded-2xl bg-black shadow-2xl border-2 border-primary/20">
            {hasPermission === null && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900 text-white gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <div className="text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest animate-pulse">Initializing Camera...</p>
                        <p className="text-[8px] font-bold uppercase text-slate-500 tracking-tighter mt-1">{initStatus}</p>
                    </div>
                </div>
            )}

            {/* 
              Quagga owns this container and injects its <video> here.
              We style it to fill the parent and be clickable for focus.
              The canvas (debug overlay) is hidden to avoid extra renders.
            */}
            <div
                ref={scannerContainerRef}
                className="absolute inset-0 cursor-pointer [&_video]:w-full [&_video]:h-full [&_video]:object-cover [&_canvas]:hidden"
                onClick={(e) => triggerFocus(e)}
                onTouchEnd={(e) => triggerFocus(e)}
            />

            {/* Focus ring */}
            {focusRing.show && (
                <div
                    className="absolute pointer-events-none z-30 transition-all duration-300"
                    style={{ 
                        left: `${focusRing.x}px`, 
                        top: `${focusRing.y}px`, 
                        transform: "translate(-50%, -50%)" 
                    }}
                >
                    <div className="w-16 h-16 border-2 border-primary rounded-full animate-ping opacity-50" />
                    <div className="absolute inset-0 w-16 h-16 border border-primary/30 rounded-full scale-110" />
                </div>
            )}

            {/* Scan overlay corners + sweep line */}
            <div className="absolute inset-0 pointer-events-none border border-black/40">
                <div className="w-full h-full border-2 border-primary/50 relative">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary rounded-tl-sm" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary rounded-tr-sm" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary rounded-bl-sm" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary rounded-br-sm" />
                    <div className="absolute left-0 right-0 h-[2px] bg-primary/60 shadow-xl shadow-primary/60 animate-scan-loop" />
                </div>
            </div>

            {/* Torch */}
            <div className="absolute bottom-3 left-2 flex flex-col gap-3 z-20">
                {torchSupported && (
                    <button
                        onClick={toggleTorch}
                        title={isTorchOn ? "Turn off flashlight" : "Turn on flashlight"}
                        aria-label={isTorchOn ? "Turn off flashlight" : "Turn on flashlight"}
                        className={cn(
                            "p-3 rounded-full backdrop-blur-md transition-all shadow-lg active:scale-95",
                            isTorchOn ? "bg-primary text-white" : "bg-black/60 text-white hover:bg-black/80"
                        )}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Zoom */}
            {zoomSupported && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center bg-black/40 backdrop-blur-md px-2 py-1 rounded-full border border-white/10 z-20">
                    <button 
                        onClick={() => handleZoom(-1)} 
                        disabled={currentZoom <= zoomRange.min} 
                        title="Zoom out"
                        aria-label="Zoom out"
                        className="text-white hover:text-primary transition-colors disabled:opacity-30"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                    </button>
                    <span className="text-white text-xs font-bold w-8 text-center">{currentZoom.toFixed(1)}x</span>
                    <button 
                        onClick={() => handleZoom(1)} 
                        disabled={currentZoom >= zoomRange.max} 
                        title="Zoom in"
                        aria-label="Zoom in"
                        className="text-white hover:text-primary transition-colors disabled:opacity-30"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Header + engine badge */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center justify-between z-20">
                <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2">
                    <Camera className="h-3 w-3 text-primary" />
                    <span className="text-[9px] font-black uppercase text-white tracking-widest">Active Scan</span>
                </div>
            </div>
        </div>
    );
}
