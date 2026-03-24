"use client";

import React from "react";
import { 
    Sheet, 
    SheetContent, 
    SheetDescription, 
    SheetHeader, 
    SheetTitle, 
    SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, QrCode, Database, BookOpen, User, ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
    { name: "Scanner", path: "/scanner", icon: <QrCode className="h-4 w-4" /> },
    { name: "Logic", path: "/principle", icon: <Database className="h-4 w-4" /> },
    { name: "Insights", path: "/blog", icon: <BookOpen className="h-4 w-4" /> },
    { name: "About", path: "/about", icon: <User className="h-4 w-4" /> },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <nav className="fixed top-0 z-[100] w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                {/* Brand & Desktop Links */}
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-100">
                            <QrCode className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">Web Scanner</span>
                    </Link> 

                    <div className="hidden md:flex items-center gap-1">
                        {NAV_LINKS.map((link) => {
                            const isActive = pathname === link.path;
                            return (
                                <Link 
                                    key={link.path} 
                                    href={link.path} 
                                    className={cn(
                                        "px-4 py-2 text-sm font-bold transition-all rounded-xl relative group",
                                        isActive 
                                            ? "text-indigo-600 bg-indigo-50/50" 
                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                    )}
                                >
                                    {link.name}
                                    {isActive && (
                                        <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-indigo-600 rounded-full" />
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Desktop Actions & Mobile Menu */}
                <div className="flex items-center gap-3">
                    {/* Desktop Launch Button */}
                    <Link href="/scanner" className="hidden md:block">
                        <Button className="rounded-xl h-10 px-5 font-bold text-xs gap-2 shadow-lg shadow-indigo-100 bg-indigo-600 hover:bg-indigo-500 transition-all active:scale-95">
                            Launch Hub <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>

                    {/* Mobile Menu Trigger */}
                    <div className="md:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all">
                                    <Menu className="size-6 text-slate-600" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col bg-white z-[150] border-l border-slate-100">
                                <SheetHeader className="p-8 text-left border-b border-slate-100 bg-slate-50/30">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="bg-indigo-600 p-2 rounded-lg">
                                            <QrCode className="h-5 w-5 text-white" />
                                        </div>
                                        <SheetTitle className="text-2xl font-bold text-slate-900">Web Scanner</SheetTitle>
                                    </div>
                                    <SheetDescription className="text-sm font-medium text-slate-500 leading-relaxed">
                                        High-performance browser-native tools for industrial and personal utility.
                                    </SheetDescription>
                                </SheetHeader>

                                <div className="p-6 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
                                    <div className="px-2 pb-4">
                                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Modules</h4>
                                    </div>
                                    {NAV_LINKS.map((link) => {
                                        const isActive = pathname === link.path;
                                        return (
                                            <Link key={link.path} href={link.path}>
                                                <div className={cn(
                                                    "flex items-center gap-4 p-4 rounded-2xl transition-all border group",
                                                    isActive 
                                                        ? "bg-indigo-50 border-indigo-100" 
                                                        : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-100"
                                                )}>
                                                    <div className={cn(
                                                        "p-2.5 rounded-xl transition-colors",
                                                        isActive 
                                                            ? "bg-white text-indigo-600 shadow-sm" 
                                                            : "bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-slate-900 group-hover:shadow-sm"
                                                    )}>
                                                        {React.cloneElement(link.icon as React.ReactElement<any>, { className: "h-5 w-5" })}
                                                    </div>
                                                    <span className={cn(
                                                        "text-sm font-bold transition-colors",
                                                        isActive ? "text-indigo-600" : "text-slate-600 group-hover:text-slate-900"
                                                    )}>
                                                        {link.name}
                                                    </span>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>

                                <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-6">
                                    <Link href="/scanner">
                                        <Button className="w-full rounded-2xl h-14 font-bold text-base bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-100">
                                            Open Scanner Module
                                        </Button>
                                    </Link>
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">© 2026 Web Scanner</p>
                                        <div className="flex gap-4">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">v0.1.0 Stable</span>
                                        </div>
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </nav>
    );
}
