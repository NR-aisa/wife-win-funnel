"use client";

import React from "react";
import { Icon } from "./Icon";
import { bn } from "@/lib/funnel-data";
import { getTopic } from "@/lib/topics-data";
import type { TopicId } from "@/lib/types";

interface ScammerCardProps {
  topicId: TopicId;
  scammerType: number;
  userName?: string;
  licenseNum?: string;
}

export function ScammerCard({
  topicId,
  scammerType,
  userName,
  licenseNum = "৪২০৮",
}: ScammerCardProps) {
  const topic = getTopic(topicId);
  const arch = topic.archetypes[scammerType] ?? topic.archetypes[0];
  const displayName = userName?.trim() || "অজ্ঞাতনামা স্ক্যামার";

  const downloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#0c0c0e";
    ctx.fillRect(0, 0, 960, 560);

    // Subtle border
    ctx.strokeStyle = topic.accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 912, 512);

    // Top badge
    ctx.fillStyle = topic.accentHex;
    ctx.fillRect(56, 56, 330, 42);
    ctx.fillStyle = "#111111";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("CERTIFIED SCAMMER LICENSE", 74, 84);

    // License number
    ctx.fillStyle = "#aaa39a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`LIC #BD-${licenseNum}`, 710, 84);

    // Name
    ctx.fillStyle = "#f6f1e7";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText(displayName, 56, 175);

    // Archetype
    ctx.fillStyle = topic.accentHex;
    ctx.font = "bold 48px sans-serif";
    ctx.fillText(arch.name, 56, 250);

    // License tagline
    ctx.fillStyle = "#d5cfc6";
    ctx.font = "28px sans-serif";
    ctx.fillText(`“${arch.licenseTag}”`, 56, 310);

    // Topic
    ctx.fillStyle = "#1a1a1e";
    ctx.fillRect(56, 365, 848, 74);
    ctx.fillStyle = "#aaa39a";
    ctx.font = "22px sans-serif";
    ctx.fillText(`ট্র্যাক: ${topic.title} • ${topic.badge}`, 78, 410);

    // Footer
    ctx.fillStyle = "#7a756e";
    ctx.font = "20px sans-serif";
    ctx.fillText("wife-winnig-funnel.vercel.app — তুমি কোন ধরনের scammer?", 56, 495);

    const link = document.createElement("a");
    link.download = `scammer-license-${topic.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="license-card" style={{ borderColor: topic.accentHex }}>
      <div className="license-top">
        <span
          className="license-pill"
          style={{ background: topic.accentHex, color: "#111" }}
        >
          CERTIFIED SCAMMER LICENSE
        </span>
        <span className="license-num">LIC #BD-{bn(licenseNum)}</span>
      </div>
      <div className="license-body">
        <div className="license-name">{displayName}</div>
        <div className="license-arch" style={{ color: topic.accentHex }}>
          {arch.name}
        </div>
        <div className="license-tag">“{arch.licenseTag}”</div>
        <div className="license-meta">
          <span>{topic.title}</span>
          <span>•</span>
          <span>{topic.badge}</span>
        </div>
      </div>
      <div className="license-actions">
        <button type="button" className="btn btn-g" onClick={downloadPng}>
          <Icon name="spark" style={{ width: 17, height: 17 }} /> কার্ড ডাউনলোড (PNG)
        </button>
      </div>
    </div>
  );
}
