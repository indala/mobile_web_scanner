import { Metadata } from "next";
import ScannerHub from "@/components/ScannerHub";

export const metadata: Metadata = {
    title: "Scanner Hub | Real-Time Computer Vision",
    description: "Initialize the professional browser-native detection engine. Secure, fast, and local.",
};

export default function ScannerPage() {
    return <ScannerHub />;
}
