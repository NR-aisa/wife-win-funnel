import { FunnelClient } from "@/components/FunnelClient";
import { getConfig, getSeatStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, seatStatus] = await Promise.all([getConfig(), getSeatStatus()]);

  const publicConfig = {
    sessionTitle: config.sessionTitle,
    sessionDate: config.sessionDate,
    sessionTime: config.sessionTime,
    recordingPolicy: config.recordingPolicy,
    chiefArchitectName: config.chiefArchitectName,
    chiefArchitectTitle: config.chiefArchitectTitle,
    bootcampInfo: config.bootcampInfo,
    bkashNumber: config.bkashNumber,
    nagadNumber: config.nagadNumber,
    whatsappGroupLink: config.whatsappGroupLink,
    supportWhatsapp: config.supportWhatsapp,
    refundRule: config.refundRule,
  };

  return <FunnelClient initialConfig={publicConfig} initialSeatStatus={seatStatus} />;
}
