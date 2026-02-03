'use client';

import React from 'react';

interface AirFlowLogoProps {
    className?: string;
    showText?: boolean;
    variant?: 'light' | 'dark';
    size?: number;
}

export default function AirFlowLogo({
    className = "",
    showText = true,
    showSlogan = false,
    variant = 'dark',
    size = 40
}: AirFlowLogoProps & { showSlogan?: boolean }) {
    const primaryColor = "#2563EB"; // Modern Blue
    const accentColor = "#14B8A6";  // Teal
    const textColor = variant === 'light' ? "#FFFFFF" : "#1E293B";

    return (
        <div className={`flex flex-col ${className}`}>
            <div className="flex items-center gap-3">
                <svg
                    width={size}
                    height={size}
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-sm"
                >
                    {/* ... (SVG content remains same) ... */}
                    <path d="M50 20L25 80" stroke={primaryColor} strokeWidth="8" strokeLinecap="round" />
                    <path d="M50 20L75 80" stroke={accentColor} strokeWidth="8" strokeLinecap="round" />
                    <path d="M37 55H63" stroke={primaryColor} strokeWidth="8" strokeLinecap="round" opacity="0.8" />
                    <circle cx="50" cy="20" r="6" fill={primaryColor} />
                    <circle cx="25" cy="80" r="6" fill={primaryColor} />
                    <circle cx="75" cy="80" r="6" fill={accentColor} />
                    <circle cx="37" cy="55" r="5" fill={primaryColor} />
                    <circle cx="63" cy="55" r="5" fill={accentColor} />
                    <path d="M15 45C25 35 75 35 85 45" stroke={accentColor} strokeWidth="4" strokeLinecap="round" strokeDasharray="4 8" />
                    <path d="M10 60C25 45 75 45 90 60" stroke={primaryColor} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
                </svg>

                {showText && (
                    <span
                        className="font-outfit font-bold tracking-tight"
                        style={{
                            fontSize: `${size * 0.6}px`,
                            color: textColor
                        }}
                    >
                        Air<span style={{ color: variant === 'light' ? '#FFFFFF' : primaryColor }}>Flow</span>
                    </span>
                )}
            </div>
            {showSlogan && (
                <p
                    className="font-medium mt-1 tracking-tight"
                    style={{
                        fontSize: `${size * 0.25}px`,
                        color: variant === 'light' ? 'rgba(255,255,255,0.7)' : 'rgba(30,41,59,0.7)'
                    }}
                >
                    Flowing Airtime. Real-Time Support.
                </p>
            )}
        </div>
    );
}

